using System.Collections.ObjectModel;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Animation;

namespace PoeTr;

public record LogItem(string Time, string Message, Brush Brush);

/// <summary>A row in "Neler çevrilsin?".</summary>
public class Choice(Category c, bool isChecked)
{
    public string Id => c.Id;
    public string Title => c.Title;
    public string Description => c.Description;
    public string Example => c.Example;
    public string CountText => $"  {c.Count:N0} metin";
    public bool IsChecked { get; set; } = isChecked;
}

public partial class MainWindow : Window
{
    const string Repo = "https://github.com/oemer-kara/poe-tr";
    static readonly Brush Muted = Freeze("#8A7A66"), Text = Freeze("#D9CBB5"), Green = Freeze("#8DC26F"),
        Amber = Freeze("#E3AE57"), Red = Freeze("#E06A4E"), Gold = Freeze("#C8A165");

    readonly ObservableCollection<LogItem> logItems = [];
    readonly Log log = new();
    Game game;
    bool busy;
    List<Choice> choices = [];
    HashSet<string> installedSelection = []; // categories last installed on this game
    Status lastStatus;
    bool lastRetry;

    public MainWindow(string arg)
    {
        InitializeComponent();
        LoadFonts();
        LogList.ItemsSource = logItems;
        VersionText.Text = "v" + Core.Version;
        log.Added += (time, level, message) => Dispatcher.BeginInvoke(() =>
        {
            logItems.Add(new LogItem(time.ToString("HH:mm:ss"), message, level switch
            {
                Level.Ok => Green, Level.Warn => Amber, Level.Error => Red, _ => Text,
            }));
            LogList.ScrollIntoView(logItems[^1]);
        });
        SourceInitialized += (_, _) => DarkTitleBar();
        Loaded += async (_, _) =>
        {
            log.Info($"Türkçe Yama v{Core.Version} | {Environment.OSVersion.VersionString}");
            var games = await Task.Run(() => Core.FindGames(arg));
            foreach (var g in games) log.Info($"Bulunan oyun: {g.Root} ({g.Kind})");
            if (games.Count > 1) log.Info("Birden fazla kurulum var; başka birini seçmek için Klasörü değiştir'e basın.");
            await SetGame(games.FirstOrDefault());
        };
        Closed += (_, _) => log.Dispose();
    }

    async Task SetGame(Game g)
    {
        game = g;
        if (g == null)
        {
            GamePath.Text = "Bulunamadı";
            GameKind.Text = "Klasörü değiştir ile oyunun kurulu olduğu klasörü seçin.";
            ShowStatus(Amber, "Oyun bulunamadı", "Path of Exile klasöründe Content.ggpk (Standalone) ya da Bundles2 (Steam) olmalı.");
            log.Warn("Path of Exile bulunamadı.");
            UpdateButtons(null);
            return;
        }
        GamePath.Text = g.Root;
        GameKind.Text = g.Kind;
        installedSelection = Core.LoadSelection(g);
        choices = Core.Plan.Categories.Select(c => new Choice(c, installedSelection.Contains(c.Id))).ToList();
        ChoiceList.ItemsSource = choices;
        await Work(Mode.Check);
    }

    async Task Work(Mode mode)
    {
        if (game == null || busy) return;
        if (mode != Mode.Check && Core.GameRunning())
        {
            log.Warn("Path of Exile açık. Oyunu kapatıp tekrar deneyin.");
            ShowStatus(Amber, "Oyun açık", "Yamadan önce Path of Exile'ı kapatın.");
            return;
        }
        var categories = mode == Mode.Check ? installedSelection : Selected();
        SetBusy(true);
        ShowStatus(Muted, mode switch { Mode.Install => "Yama kuruluyor...", Mode.Restore => "Yama kaldırılıyor...", _ => "Kontrol ediliyor..." }, "");
        var g = game;
        try
        {
            var status = await Task.Run(() => Core.Run(g, mode, log, categories));
            if (mode == Mode.Install) installedSelection = categories;
            if (mode == Mode.Install) log.Ok("Yama kuruldu. Oyun güncellendikten sonra programı tekrar çalıştırın.");
            if (mode == Mode.Restore) log.Ok("Yama kaldırıldı, oyun dosyaları orijinal haline döndü.");
            SetBusy(false);
            ShowResult(status);
            UpdateButtons(status);
        }
        catch (Exception e)
        {
            SetBusy(false);
            log.Error(e.Message);
            if (e is UnauthorizedAccessException || e.InnerException is UnauthorizedAccessException)
                log.Error("Oyun dosyalarına yazılamadı. Programa sağ tıklayıp \"Yönetici olarak çalıştır\" ile açın.");
            else if (e is IOException)
                log.Error("Dosya kullanımda olabilir. Oyunu ve launcher'ı kapatıp tekrar deneyin.");
            log.Write(Level.Info, "Ayrıntı: " + e); // full stack trace for bug reports
            ShowStatus(Red, "Bir hata oluştu", "Ayrıntılar aşağıdaki günlükte. Sorun sürerse log dosyasını GitHub'da paylaşın.");
            UpdateButtons(null, retry: true);
        }
    }

    void ShowResult(Status s)
    {
        string skipped = s.Skipped > 0 ? $" {s.Skipped} dosya atlandı (oyun güncellemesi); günlüğe bakın." : "";
        string what = installedSelection.Count == choices.Count ? "hepsi"
            : string.Join(", ", choices.Where(c => installedSelection.Contains(c.Id)).Select(c => c.Title));
        if (s.Ours > 0 && s.UpToDate == s.Total - s.Skipped)
            ShowStatus(Green, "Oyun Türkçe", $"Kurulu: {what}.{skipped}");
        else if (s.Ours == 0)
            ShowStatus(Gold, "Oyun İngilizce", "Yama kurulu değil." + skipped);
        else
            ShowStatus(Amber, "Güncelleme var", "Oyun ya da yama güncellenmiş; bazı metinler İngilizce kalmış olabilir." + skipped);
    }

    void ShowStatus(Brush color, string text, string detail)
    {
        StatusDot.Fill = color;
        StatusGlow.Color = ((SolidColorBrush)color).Color;
        StatusText.Text = text;
        StatusDetail.Text = detail;
        StatusDetail.Visibility = string.IsNullOrEmpty(detail) ? Visibility.Collapsed : Visibility.Visible;
    }

    HashSet<string> Selected() => choices.Where(c => c.IsChecked).Select(c => c.Id).ToHashSet();

    void Choice_Changed(object sender, RoutedEventArgs e)
    {
        var box = (System.Windows.Controls.CheckBox)sender;
        ((Choice)box.DataContext).IsChecked = box.IsChecked == true; // set here so it is current before UpdateButtons
        if (!busy) UpdateButtons(lastStatus, lastRetry);
    }

    void UpdateButtons(Status s, bool retry = false)
    {
        lastStatus = s;
        lastRetry = retry;
        var selected = Selected();
        bool installed = s?.Ours > 0;
        bool changed = installed && !selected.SetEquals(installedSelection);
        bool current = installed && !changed && s.UpToDate == s.Total - s.Skipped;
        InstallButton.Content = selected.Count == 0 ? "En az birini seçin"
            : changed ? "Seçimi uygula" : current ? "Yama güncel" : installed ? "Yamayı güncelle" : "Yamayı kur";
        InstallButton.IsEnabled = game != null && selected.Count > 0 && ((s != null && !current) || retry);
        RemoveButton.IsEnabled = game != null && (installed || retry);
    }

    void SetBusy(bool on)
    {
        busy = on;
        InstallButton.IsEnabled = RemoveButton.IsEnabled = ChangeButton.IsEnabled = ChoiceList.IsEnabled = !on; // callers set the real state after
        Progress.Visibility = on ? Visibility.Visible : Visibility.Hidden;
        if (on)
            ProgressMove.BeginAnimation(TranslateTransform.XProperty, new DoubleAnimation(-180, Math.Max(Progress.ActualWidth, 400), TimeSpan.FromSeconds(1.4))
            { RepeatBehavior = RepeatBehavior.Forever, EasingFunction = new SineEase { EasingMode = EasingMode.EaseInOut } });
        else
            ProgressMove.BeginAnimation(TranslateTransform.XProperty, null);
    }

    async void Install_Click(object sender, RoutedEventArgs e) => await Work(Mode.Install);
    async void Remove_Click(object sender, RoutedEventArgs e) => await Work(Mode.Restore);

    async void Change_Click(object sender, RoutedEventArgs e)
    {
        var dialog = new Microsoft.Win32.OpenFolderDialog { Title = "Path of Exile klasörünü seçin", InitialDirectory = game?.Root };
        if (dialog.ShowDialog(this) != true) return;
        var g = Core.Detect(dialog.FolderName);
        if (g == null)
        {
            log.Warn($"{dialog.FolderName}: Path of Exile bulunamadı (Content.ggpk ya da Bundles2\\_.index.bin yok).");
            return;
        }
        log.Info($"Seçilen oyun: {g.Root} ({g.Kind})");
        await SetGame(g);
    }

    void OpenLog_Click(object sender, RoutedEventArgs e) => Open(log.FilePath);
    void GitHub_Click(object sender, RoutedEventArgs e) => Open(Repo);
    static void Open(string target) => Process.Start(new ProcessStartInfo(target) { UseShellExecute = true });

    /// <summary>Use the game's own fonts (the patched ones, with Turkish letters) for the window.</summary>
    void LoadFonts()
    {
        try
        {
            var dir = Path.Combine(Core.AppDir, "ui-fonts");
            Directory.CreateDirectory(dir);
            foreach (var f in new[] { "fontin-regular.ttf", "optimusprincepssemibold.ttf" })
                File.WriteAllBytes(Path.Combine(dir, f), Core.Resource(f));
            var uri = new Uri(dir.Replace('\\', '/') + "/");
            Resources["BodyFont"] = new FontFamily(uri, "./#Fontin");
            Resources["TitleFont"] = new FontFamily(uri, "./#OptimusPrincepsSemiBold");
        }
        catch (IOException) { } // keep the fallback fonts; a second copy of the app may hold the files open
    }

    [DllImport("dwmapi.dll")]
    static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);

    void DarkTitleBar()
    {
        int on = 1;
        DwmSetWindowAttribute(new WindowInteropHelper(this).Handle, 20, ref on, sizeof(int)); // DWMWA_USE_IMMERSIVE_DARK_MODE
    }

    static Brush Freeze(string hex)
    {
        var b = new SolidColorBrush((Color)ColorConverter.ConvertFromString(hex));
        b.Freeze();
        return b;
    }
}
