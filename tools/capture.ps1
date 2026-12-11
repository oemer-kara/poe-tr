<#
Screenshot helper for docs: Ctrl+Space, drag a region, PNG lands in photos/ (gitignored).
Esc or right-click cancels. Tray icon: open the folder, quit.

Usage: powershell -STA -WindowStyle Hidden -File tools\capture.ps1 [-Out <folder>]
The game must run windowed or windowed fullscreen; exclusive fullscreen hides the overlay.
#>
param([string]$Out = (Join-Path $PSScriptRoot '..\photos'))
$ErrorActionPreference = 'Stop'

$Out = [IO.Path]::GetFullPath($Out)
New-Item -ItemType Directory -Force $Out | Out-Null
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type -ReferencedAssemblies System.Windows.Forms, System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows.Forms;

public class Hotkey : NativeWindow, IDisposable
{
    [DllImport("user32.dll")] static extern bool RegisterHotKey(IntPtr h, int id, uint mod, uint vk);
    [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr h, int id);
    public event EventHandler Pressed;
    public Hotkey()
    {
        CreateHandle(new CreateParams());
        // MOD_CONTROL | MOD_NOREPEAT, VK_SPACE
        if (!RegisterHotKey(Handle, 1, 0x2 | 0x4000, 0x20)) throw new InvalidOperationException("Ctrl+Space is already taken by another program.");
    }
    protected override void WndProc(ref Message m)
    {
        if (m.Msg == 0x312 && Pressed != null) Pressed(this, EventArgs.Empty); // WM_HOTKEY
        base.WndProc(ref m);
    }
    public void Dispose() { UnregisterHotKey(Handle, 1); DestroyHandle(); }
}

public class RegionPicker : Form
{
    [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();

    readonly Bitmap shot;
    Point start;
    Rectangle sel;
    bool dragging;
    public Rectangle Result { get; private set; }

    RegionPicker(Bitmap shot, Rectangle bounds)
    {
        this.shot = shot;
        DoubleBuffered = true;
        FormBorderStyle = FormBorderStyle.None;
        StartPosition = FormStartPosition.Manual;
        Bounds = bounds;
        TopMost = true;
        ShowInTaskbar = false;
        Cursor = Cursors.Cross;
        KeyPreview = true;
        Shown += (s, e) => Activate();
        KeyDown += (s, e) => { if (e.KeyCode == Keys.Escape) Close(); };
    }

    protected override void OnMouseDown(MouseEventArgs e)
    {
        if (e.Button == MouseButtons.Right) { Close(); return; }
        dragging = true; start = e.Location; sel = Rectangle.Empty;
    }

    protected override void OnMouseMove(MouseEventArgs e)
    {
        if (!dragging) return;
        sel = Rectangle.FromLTRB(Math.Min(start.X, e.X), Math.Min(start.Y, e.Y), Math.Max(start.X, e.X), Math.Max(start.Y, e.Y));
        Invalidate();
    }

    protected override void OnMouseUp(MouseEventArgs e)
    {
        if (!dragging) return;
        dragging = false;
        if (sel.Width > 4 && sel.Height > 4) { Result = sel; Close(); }
    }

    protected override void OnPaint(PaintEventArgs e)
    {
        var g = e.Graphics;
        g.DrawImageUnscaled(shot, 0, 0);
        using (var dim = new SolidBrush(Color.FromArgb(120, 0, 0, 0))) g.FillRectangle(dim, ClientRectangle);
        if (sel.Width <= 0 || sel.Height <= 0) return;
        g.DrawImage(shot, sel, sel, GraphicsUnit.Pixel);
        using (var pen = new Pen(Color.FromArgb(240, 207, 146), 1)) g.DrawRectangle(pen, sel);
        var label = sel.Width + " x " + sel.Height;
        using (var font = new Font("Segoe UI", 9))
        {
            var size = g.MeasureString(label, font);
            var y = sel.Top > size.Height + 4 ? sel.Top - size.Height - 4 : sel.Bottom + 4;
            g.FillRectangle(Brushes.Black, sel.Left, y, size.Width + 6, size.Height);
            g.DrawString(label, font, Brushes.White, sel.Left + 3, y);
        }
    }

    /// <summary>Freeze the screen, let the user drag a region, save it as PNG. Returns the path, or null if cancelled.</summary>
    public static string Grab(string outDir)
    {
        var bounds = SystemInformation.VirtualScreen;
        using (var shot = new Bitmap(bounds.Width, bounds.Height, PixelFormat.Format32bppArgb))
        {
            using (var g = Graphics.FromImage(shot)) g.CopyFromScreen(bounds.Location, Point.Empty, bounds.Size);
            using (var picker = new RegionPicker(shot, bounds))
            {
                picker.ShowDialog();
                if (picker.Result.IsEmpty) return null;
                var path = Path.Combine(outDir, DateTime.Now.ToString("yyyyMMdd-HHmmss-fff") + ".png");
                using (var crop = shot.Clone(picker.Result, shot.PixelFormat)) crop.Save(path, ImageFormat.Png);
                return path;
            }
        }
    }
}
"@

[RegionPicker]::SetProcessDPIAware() | Out-Null # physical pixels on scaled displays
$hotkey = New-Object Hotkey

$tray = New-Object Windows.Forms.NotifyIcon
$icon = Join-Path $PSScriptRoot '..\installer\assets\icon.ico'
$tray.Icon = if (Test-Path $icon) { New-Object Drawing.Icon $icon } else { [Drawing.SystemIcons]::Application }
$tray.Text = 'Ekran görüntüsü: Ctrl+Space'
$menu = New-Object Windows.Forms.ContextMenuStrip
$menu.Items.Add('Klasörü aç', $null, { Start-Process explorer.exe $Out }) | Out-Null
$menu.Items.Add('Çıkış', $null, { [Windows.Forms.Application]::Exit() }) | Out-Null
$tray.ContextMenuStrip = $menu
$tray.Visible = $true
$tray.ShowBalloonTip(3000, 'Ekran görüntüsü hazır', "Ctrl+Space ile bölge seçin. Kayıt: $Out", 'Info')

$hotkey.add_Pressed({
    $path = [RegionPicker]::Grab($Out)
    if ($path) { $tray.ShowBalloonTip(2000, 'Kaydedildi', [IO.Path]::GetFileName($path), 'Info') }
})

try { [Windows.Forms.Application]::Run() }
finally { $hotkey.Dispose(); $tray.Dispose() }
