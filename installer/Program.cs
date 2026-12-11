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

record Game(string Root, bool Steam);

static class Program
{
    const string Title = "Path of Exile Türkçe Yama";

    static int Main(string[] args)
    {
        Console.OutputEncoding = Encoding.UTF8;
        if (args.Length == 2 && args[0] == "--verify") return Verify(args[1]);
        int code = 0;
        try
        {
            Console.Title = Title;
            Run(args.FirstOrDefault());
        }
        catch (Exception e)
        {
            code = 1;
            Console.ForegroundColor = ConsoleColor.Red;
            Console.WriteLine($"\nHata: {e.Message}");
            Console.ResetColor();
            if (e is UnauthorizedAccessException)
                Console.WriteLine("Oyun dosyalarına yazılamadı. Programa sağ tıklayıp \"Yönetici olarak çalıştır\" ile dene.");
        }
        Console.WriteLine("\nKapatmak için bir tuşa bas...");
        if (!Console.IsInputRedirected) Console.ReadKey(true);
        return code;
    }

    static void Run(string arg)
    {
        Console.WriteLine($"{Title}\n");
        var plan = LoadPlan();
        var game = PickGame(arg);
        Console.WriteLine($"Oyun: {game.Root} ({(game.Steam ? "Steam" : "Standalone")})\n");

        while (Process.GetProcesses().Any(p => p.ProcessName.StartsWith("PathOfExile", StringComparison.OrdinalIgnoreCase)))
        {
            Console.Write("Path of Exile açık. Oyunu kapatıp Enter'a bas.");
            Console.ReadLine();
        }

        Console.WriteLine("1) Türkçe yamayı kur / güncelle");
        Console.WriteLine("2) Yamayı kaldır (İngilizce dosyalara geri dön)");
        string choice;
        do { Console.Write("Seçim [1]: "); choice = (Console.ReadLine() ?? "").Trim(); } while (choice is not ("" or "1" or "2"));
        Console.WriteLine();

        Console.WriteLine("Oyun dosyaları açılıyor...");
        using var container = game.Steam
            ? new GGPKContainer(Path.Combine(game.Root, "Bundles2", "_.index.bin"), false, true, true)
            : new GGPKContainer(Path.Combine(game.Root, "Content.ggpk"), false, false, true);
        var files = new Files(container, StoreDir(game));

        var targets = plan.Tables.Select(t => ($"data/{t.Name.ToLowerInvariant()}.datc64", (Func<byte[], byte[]>)(orig => DatPatcher.Patch(orig, t).Bytes)))
            .Concat(plan.Fonts.Select(f => (f.Game, (Func<byte[], byte[]>)(orig => Sha(orig).Equals(f.OriginalSha256, StringComparison.OrdinalIgnoreCase)
                ? Resource(f.File)
                : throw new InvalidDataException("oyundaki font sürümü farklı")))));
        foreach (var (path, patch) in targets)
        {
            if (choice == "2") files.Restore(path);
            else files.Patch(path, patch);
        }
        files.Save();
        Console.WriteLine(choice == "2" ? "\nYama kaldırıldı." : "\nYama kuruldu. Oyun güncellendikten sonra programı tekrar çalıştır.");
    }

    /// <summary>Reads and replaces game files; keeps each original so the patch can be redone or undone.</summary>
    sealed class Files(GGPKContainer container, string store)
    {
        readonly List<(IFileRecord Node, string Label, byte[] Bytes, string ShaFile, bool Restoring)> pending = [];

        (IFileRecord, byte[], string OrigFile, string ShaFile) Read(string path)
        {
            var node = container.FindRecord(path, container.FakeBundles2) as IFileRecord;
            if (node == null) return default;
            string key = path.Replace('/', '_');
            return (node, node.ReadFileContent(container.fileStream), Path.Combine(store, key + ".orig"), Path.Combine(store, key + ".sha256"));
        }

        // The game file is ours if its hash is the one we last wrote; then the original is in the store.
        static bool IsOurs(byte[] current, string shaFile) => File.Exists(shaFile) && File.ReadAllText(shaFile) == Sha(current);

        public void Patch(string path, Func<byte[], byte[]> patch)
        {
            var (node, current, origFile, shaFile) = Read(path);
            string label = Path.GetFileName(path);
            if (node == null) { Warn($"  {label}: oyunda bulunamadı, atlandı"); return; }
            bool ours = IsOurs(current, shaFile) && File.Exists(origFile);
            byte[] patched;
            try { patched = patch(ours ? File.ReadAllBytes(origFile) : current); }
            catch (InvalidDataException e) { Warn($"  {label}: atlandı, {e.Message}. Yamanın yeni sürümünü bekle."); return; }
            if (Sha(patched) == Sha(current)) { Console.WriteLine($"  {label}: zaten güncel"); return; }
            if (!ours) File.WriteAllBytes(origFile, current); // game shipped a new original (first run or game update)
            pending.Add((node, label, patched, shaFile, false));
        }

        public void Restore(string path)
        {
            var (node, current, origFile, shaFile) = Read(path);
            string label = Path.GetFileName(path);
            if (node == null || !IsOurs(current, shaFile) || !File.Exists(origFile)) { Console.WriteLine($"  {label}: yamalı değil"); return; }
            pending.Add((node, label, File.ReadAllBytes(origFile), shaFile, true));
        }

        public void Save()
        {
            if (pending.Count == 0) return;
            Console.WriteLine($"{pending.Count} dosya yazılıyor...");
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
                Console.WriteLine($"  {p.Label}: {(p.Restoring ? "geri alındı" : "yamalandı")}");
            }
        }
    }

    static Game PickGame(string arg)
    {
        var found = CandidateFolders(arg).Select(Detect).Where(g => g != null).DistinctBy(g => g.Root.ToLowerInvariant()).ToList();
        if (found.Count == 1) return found[0];
        if (found.Count > 1)
        {
            for (int i = 0; i < found.Count; i++) Console.WriteLine($"{i + 1}) {found[i].Root} ({(found[i].Steam ? "Steam" : "Standalone")})");
            for (; ; )
            {
                Console.Write("Hangi oyun? ");
                if (int.TryParse(Console.ReadLine(), out int n) && n >= 1 && n <= found.Count) { Console.WriteLine(); return found[n - 1]; }
            }
        }
        Console.WriteLine("Path of Exile bulunamadı.");
        for (; ; )
        {
            Console.Write("Oyunun kurulu olduğu klasörü yaz (ör. C:\\Program Files (x86)\\Grinding Gear Games\\Path of Exile): ");
            var game = Detect((Console.ReadLine() ?? "").Trim().Trim('"'));
            if (game != null) { Console.WriteLine(); return game; }
            Console.WriteLine("Bu klasörde Content.ggpk ya da Bundles2\\_.index.bin yok.");
        }
    }

    static Game Detect(string folder)
    {
        if (string.IsNullOrWhiteSpace(folder)) return null;
        if (File.Exists(folder)) folder = Path.GetDirectoryName(folder);
        folder = Path.GetFullPath(folder).TrimEnd('\\', '/'); // registry value ends with '\'; the store key must not depend on it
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

    static string StoreDir(Game game)
    {
        string key = Sha(Encoding.UTF8.GetBytes(Path.GetFullPath(game.Root).ToLowerInvariant()))[..12];
        var dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "PoE-Turkce-Yama", key);
        Directory.CreateDirectory(dir);
        return dir;
    }

    static Plan LoadPlan() => JsonSerializer.Deserialize<Plan>(Resource("plan.json"), new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

    static byte[] Resource(string name)
    {
        using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("payload/" + name)
            ?? throw new FileNotFoundException("payload/" + name);
        using var m = new MemoryStream();
        s.CopyTo(m);
        return m.ToArray();
    }

    static string Sha(byte[] bytes) => Convert.ToHexString(SHA256.HashData(bytes));

    static void Warn(string message)
    {
        Console.ForegroundColor = ConsoleColor.Yellow;
        Console.WriteLine(message);
        Console.ResetColor();
    }

    /// <summary>Dev check: patching tools/&lt;Table&gt;_original.datc64 must give tools/&lt;Table&gt;_patched.datc64 from patch_dat.mjs.</summary>
    static int Verify(string toolsDir)
    {
        int bad = 0;
        foreach (var t in LoadPlan().Tables)
        {
            var (bytes, count) = DatPatcher.Patch(File.ReadAllBytes(Path.Combine(toolsDir, $"{t.Name}_original.datc64")), t);
            bool same = bytes.AsSpan().SequenceEqual(File.ReadAllBytes(Path.Combine(toolsDir, $"{t.Name}_patched.datc64")));
            Console.WriteLine($"{t.Name}: {count} strings, {(same ? "identical" : "DIFFERENT")}");
            if (!same) bad++;
        }
        return bad;
    }
}
