using System.Diagnostics;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using LibGGPK2;
using LibGGPK2.Records;
using Microsoft.Win32;

namespace PoeTr;

public record Game(string Root, bool Steam)
{
    public string Kind => Steam ? "Steam" : "Standalone";
}

public enum Level { Info, Ok, Warn, Error }

/// <summary>Run log: shown in the window and written to %LOCALAPPDATA%\PoE-Turkce-Yama\logs.</summary>
public sealed class Log : IDisposable
{
    readonly StreamWriter file;
    public string FilePath { get; }
    public event Action<DateTime, Level, string> Added;

    public Log()
    {
        var dir = Path.Combine(Core.AppDir, "logs");
        Directory.CreateDirectory(dir);
        FilePath = Path.Combine(dir, $"yama-{DateTime.Now:yyyyMMdd-HHmmss}.log");
        file = new StreamWriter(FilePath, false, new UTF8Encoding(false)) { AutoFlush = true };
    }

    public void Write(Level level, string message)
    {
        var now = DateTime.Now;
        lock (file) file.WriteLine($"{now:HH:mm:ss} [{level.ToString().ToUpperInvariant(),-5}] {message}");
        Added?.Invoke(now, level, message);
    }

    public void Info(string m) => Write(Level.Info, m);
    public void Ok(string m) => Write(Level.Ok, m);
    public void Warn(string m) => Write(Level.Warn, m);
    public void Error(string m) => Write(Level.Error, m);
    public void Dispose() => file.Dispose();
}

public enum Mode { Check, Install, Restore }

/// <summary>Result of a check: how many patchable files are installed and up to date.</summary>
public record Status(int Total, int Ours, int UpToDate, int Skipped);

public static class Core
{
    public static string Version => Assembly.GetExecutingAssembly().GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion.Split('+')[0];
    public static string AppDir => Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "PoE-Turkce-Yama");

    static Plan plan;
    public static Plan Plan => plan ??= JsonSerializer.Deserialize<Plan>(Resource("plan.json"), new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

    public static bool GameRunning() =>
        Process.GetProcesses().Any(p => p.ProcessName.StartsWith("PathOfExile", StringComparison.OrdinalIgnoreCase));

    /// <summary>Check, install or remove the patch. Returns the status after the run.</summary>
    public static Status Run(Game game, Mode mode, Log log, ISet<string> categories)
    {
        try { return RunOnce(game, mode, log, categories); }
        finally
        {
            // LibGGPK2 keeps up to 500 MB of decompressed bundles in a static cache
            foreach (var (_, stream) in BundleFileNode.CachedBundleData) stream.Dispose();
            BundleFileNode.CachedBundleData.Clear();
            BundleFileNode.CachedSize = 0;
            BundleFileNode.LastFileToUpdate = null;
            System.Runtime.GCSettings.LargeObjectHeapCompactionMode = System.Runtime.GCLargeObjectHeapCompactionMode.CompactOnce;
            GC.Collect();
        }
    }

    static Status RunOnce(Game game, Mode mode, Log log, ISet<string> categories)
    {
        if (mode == Mode.Install)
            log.Info("Seçilenler: " + string.Join(", ", Plan.Categories.Where(c => categories.Contains(c.Id)).Select(c => c.Title)));
        log.Info($"Oyun dosyaları açılıyor: {game.Root} ({game.Kind})");
        using var container = game.Steam
            ? new GGPKContainer(Path.Combine(game.Root, "Bundles2", "_.index.bin"), false, true, false)
            : new GGPKContainer(Path.Combine(game.Root, "Content.ggpk"), false, false, false); // no file tree: building it takes ~40 s and GBs of RAM
        var files = new Files(container, StoreDir(game), log);

        var targets = Plan.Tables.Select(t => ($"data/{t.Name.ToLowerInvariant()}.datc64", (Func<byte[], byte[]>)(orig => DatPatcher.Patch(orig, t, categories).Bytes)))
            .Concat(Plan.Fonts.Select(f => (f.Game, (Func<byte[], byte[]>)(orig => Sha(orig).Equals(f.OriginalSha256, StringComparison.OrdinalIgnoreCase)
                ? Resource(f.File)
                : throw new InvalidDataException("oyundaki font sürümü farklı")))));
        int total = 0, ours = 0, upToDate = 0, skipped = 0;
        foreach (var (path, patch) in targets)
        {
            total++;
            var r = mode == Mode.Restore ? files.Restore(path) : files.Patch(path, patch, write: mode == Mode.Install);
            if (r.Ours) ours++;
            if (r.UpToDate) upToDate++;
            if (r.Skipped) skipped++;
        }
        files.Save();
        if (mode == Mode.Install) SaveSelection(game, categories);
        return mode switch
        {
            Mode.Install => new Status(total, total - skipped, total - skipped, skipped),
            Mode.Restore => new Status(total, 0, 0, 0),
            _ => new Status(total, ours, upToDate, skipped),
        };
    }

    record FileResult(bool Ours, bool UpToDate, bool Skipped);

    /// <summary>Reads and replaces game files; keeps each original so the patch can be redone or undone.</summary>
    sealed class Files(GGPKContainer container, string store, Log log)
    {
        readonly List<(IFileRecord Node, string Label, byte[] Bytes, string ShaFile, bool Restoring)> pending = [];

        (IFileRecord, byte[], string OrigFile, string ShaFile) Read(string path)
        {
            // look the file up in the bundle index by its path hash
            if (!container.Index.FindFiles.TryGetValue(container.Index.NameHash(path), out var record)) return default;
            IFileRecord node = new BundleFileNode(Path.GetFileName(path), record, container);
            string key = path.Replace('/', '_');
            return (node, node.ReadFileContent(container.fileStream), Path.Combine(store, key + ".orig"), Path.Combine(store, key + ".sha256"));
        }

        // The game file is ours if its hash is the one we last wrote; then the original is in the store.
        static bool IsOurs(byte[] current, string shaFile, string origFile) =>
            File.Exists(shaFile) && File.Exists(origFile) && File.ReadAllText(shaFile) == Sha(current);

        public FileResult Patch(string path, Func<byte[], byte[]> patch, bool write)
        {
            var (node, current, origFile, shaFile) = Read(path);
            string label = Path.GetFileName(path);
            if (node == null) { log.Warn($"{label}: oyunda bulunamadı, atlandı"); return new(false, false, true); }
            bool ours = IsOurs(current, shaFile, origFile);
            byte[] patched;
            try { patched = patch(ours ? File.ReadAllBytes(origFile) : current); }
            catch (InvalidDataException e) { log.Warn($"{label}: atlandı, {e.Message}. Yamanın yeni sürümünü bekleyin."); return new(ours, false, true); }
            bool upToDate = Sha(patched) == Sha(current);
            if (!write)
            {
                log.Info($"{label}: {(upToDate ? "yamalı, güncel" : ours ? "yamalı, güncelleme var" : "yamalı değil")}");
                return new(ours, upToDate, false);
            }
            if (upToDate) { log.Info($"{label}: zaten güncel"); return new(true, true, false); }
            if (!ours) File.WriteAllBytes(origFile, current); // game shipped a new original (first run or game update)
            pending.Add((node, label, patched, shaFile, false));
            return new(true, true, false);
        }

        public FileResult Restore(string path)
        {
            var (node, current, origFile, shaFile) = Read(path);
            string label = Path.GetFileName(path);
            if (node == null || !IsOurs(current, shaFile, origFile)) { log.Info($"{label}: yamalı değil"); return new(false, false, false); }
            pending.Add((node, label, File.ReadAllBytes(origFile), shaFile, true));
            return new(false, false, false);
        }

        public void Save()
        {
            if (pending.Count == 0) return;
            log.Info($"{pending.Count} dosya yazılıyor...");
            var tmp = Directory.CreateTempSubdirectory("poe-tr-");
            try
            {
                var list = pending.Select((p, i) =>
                {
                    string file = Path.Combine(tmp.FullName, i.ToString());
                    File.WriteAllBytes(file, p.Bytes);
                    return new KeyValuePair<IFileRecord, string>(p.Node, file);
                }).ToList();
                container.Replace(list, () => { });
            }
            finally { tmp.Delete(true); }
            foreach (var p in pending)
            {
                if (p.Restoring) File.Delete(p.ShaFile);
                else File.WriteAllText(p.ShaFile, Sha(p.Bytes));
                log.Ok($"{p.Label}: {(p.Restoring ? "geri alındı" : "yamalandı")}");
            }
        }
    }

    public static List<Game> FindGames(string arg) =>
        CandidateFolders(arg).Select(Detect).Where(g => g != null).DistinctBy(g => g.Root.ToLowerInvariant()).ToList();

    public static Game Detect(string folder)
    {
        if (string.IsNullOrWhiteSpace(folder)) return null;
        try
        {
            if (File.Exists(folder)) folder = Path.GetDirectoryName(folder);
            folder = Path.GetFullPath(folder).TrimEnd('\\', '/'); // registry value ends with '\'; the store key must not depend on it
        }
        catch (Exception) { return null; }
        if (File.Exists(Path.Combine(folder, "Content.ggpk"))) return new Game(folder, false);
        if (File.Exists(Path.Combine(folder, "Bundles2", "_.index.bin"))) return new Game(folder, true);
        return null;
    }

    static IEnumerable<string> CandidateFolders(string arg)
    {
        yield return arg; // folder or file dropped onto the exe
        yield return AppContext.BaseDirectory;
        yield return Environment.CurrentDirectory;
        yield return Registry.GetValue(@"HKEY_CURRENT_USER\Software\GrindingGearGames\Path of Exile", "InstallLocation", null) as string;
        yield return @"C:\Program Files (x86)\Grinding Gear Games\Path of Exile";
        yield return @"C:\Program Files\Grinding Gear Games\Path of Exile";
        yield return @"C:\Program Files\Epic Games\PathOfExile";
        if (Registry.GetValue(@"HKEY_CURRENT_USER\Software\Valve\Steam", "SteamPath", null) is string steam)
        {
            var libraries = new List<string> { steam };
            string vdf = Path.Combine(steam, "steamapps", "libraryfolders.vdf");
            if (File.Exists(vdf))
                libraries.AddRange(Regex.Matches(File.ReadAllText(vdf), "\"path\"\\s+\"(.+?)\"").Select(m => m.Groups[1].Value.Replace(@"\\", @"\")));
            foreach (var lib in libraries) yield return Path.Combine(lib, "steamapps", "common", "Path of Exile");
        }
    }

    /// <summary>The categories last installed on this game; all of them the first time.</summary>
    public static HashSet<string> LoadSelection(Game game)
    {
        var file = Path.Combine(StoreDir(game), "selection.json");
        var all = Plan.Categories.Select(c => c.Id).ToHashSet();
        if (!File.Exists(file)) return all;
        try { return JsonSerializer.Deserialize<string[]>(File.ReadAllText(file)).Where(all.Contains).ToHashSet(); }
        catch (JsonException) { return all; }
    }

    static void SaveSelection(Game game, ISet<string> categories) =>
        File.WriteAllText(Path.Combine(StoreDir(game), "selection.json"), JsonSerializer.Serialize(categories.Order()));

    static string StoreDir(Game game)
    {
        string key = Sha(Encoding.UTF8.GetBytes(game.Root.ToLowerInvariant()))[..12];
        var dir = Path.Combine(AppDir, key);
        Directory.CreateDirectory(dir);
        return dir;
    }

    public static byte[] Resource(string name)
    {
        using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("payload/" + name)
            ?? throw new FileNotFoundException("payload/" + name);
        using var m = new MemoryStream();
        s.CopyTo(m);
        return m.ToArray();
    }

    static string Sha(byte[] bytes) => Convert.ToHexString(SHA256.HashData(bytes));
}
