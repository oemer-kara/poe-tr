using System.Runtime.InteropServices;
using System.Windows;

namespace PoeTr;

static class Program
{
    [STAThread]
    static int Main(string[] args)
    {
        if (args is ["--verify", var toolsDir]) return Verify(toolsDir);
        var app = new Application { ShutdownMode = ShutdownMode.OnMainWindowClose };
        app.DispatcherUnhandledException += (_, e) =>
        {
            var dir = Path.Combine(Core.AppDir, "logs");
            Directory.CreateDirectory(dir);
            File.AppendAllText(Path.Combine(dir, "crash.log"), $"{DateTime.Now:yyyy-MM-dd HH:mm:ss} v{Core.Version}\n{e.Exception}\n\n");
            MessageBox.Show($"Beklenmeyen bir hata oluştu:\n{e.Exception.Message}\n\nAyrıntılar: {Path.Combine(dir, "crash.log")}",
                "Path of Exile Türkçe Yama", MessageBoxButton.OK, MessageBoxImage.Error);
        };
        return app.Run(new MainWindow(args.FirstOrDefault()));
    }

    [DllImport("kernel32.dll")]
    static extern bool AttachConsole(int processId);

    /// <summary>Dev check: patching tools/&lt;Table&gt;_original.datc64 must give tools/&lt;Table&gt;_patched.datc64 from patch_dat.mjs.</summary>
    static int Verify(string toolsDir)
    {
        AttachConsole(-1); // GUI exe: print to the terminal that started it
        int bad = 0;
        foreach (var t in Core.Plan.Tables)
        {
            var all = Core.Plan.Categories.Select(c => c.Id).ToHashSet();
            var (bytes, count) = DatPatcher.Patch(File.ReadAllBytes(Path.Combine(toolsDir, $"{t.Name}_original.datc64")), t, all);
            bool same = bytes.AsSpan().SequenceEqual(File.ReadAllBytes(Path.Combine(toolsDir, $"{t.Name}_patched.datc64")));
            Console.WriteLine($"{t.Name}: {count} strings, {(same ? "identical" : "DIFFERENT")}");
            if (!same) bad++;
        }
        return bad;
    }
}
