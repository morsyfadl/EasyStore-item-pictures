// Item Pictures - the small Windows program around the scripts.
//
//   "EasyStore Item Pictures Setup x.y.z.exe"  this program with the signed zip added at its end:
//                                              unpacks it and runs setup\install.ps1
//   "Item Pictures.exe"                        this program alone: opens the installed version, no console window
//
// It asks for no administrator rights and downloads nothing.
using System;
using System.ComponentModel;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Windows.Forms;

[assembly: AssemblyTitle("Item Pictures")]
[assembly: AssemblyProduct("Item Pictures")]

static class Program
{
    const string Mark = "ITEMPICTURES-ZIP";   // the file ends with: zip, its length (8 bytes), this mark

    static byte[] ReadPackage(string path)
    {
        using (FileStream f = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read))
        {
            int tail = 8 + Mark.Length;
            if (f.Length < tail) return null;
            byte[] end = new byte[tail];
            f.Seek(-tail, SeekOrigin.End); Fill(f, end);
            if (Encoding.ASCII.GetString(end, 8, Mark.Length) != Mark) return null;
            long size = BitConverter.ToInt64(end, 0);
            if (size < 1 || size > 20000000 || size > f.Length - tail) throw new InvalidDataException("damaged file");
            byte[] zip = new byte[size];
            f.Seek(-tail - size, SeekOrigin.End); Fill(f, zip);
            return zip;
        }
    }

    static void Fill(Stream s, byte[] b)
    {
        int at = 0, n;
        while (at < b.Length) { n = s.Read(b, at, b.Length - at); if (n <= 0) throw new EndOfStreamException(); at += n; }
    }

    static Version ReadVersion(byte[] zip)
    {
        using (ZipArchive za = new ZipArchive(new MemoryStream(zip), ZipArchiveMode.Read))
        using (StreamReader r = new StreamReader(za.GetEntry("app/version.txt").Open())) return new Version(r.ReadToEnd().Trim());
    }

    static void Unpack(byte[] zip, string to)
    {
        using (ZipArchive za = new ZipArchive(new MemoryStream(zip), ZipArchiveMode.Read))
            foreach (ZipArchiveEntry e in za.Entries)
            {
                if (!Regex.IsMatch(e.FullName, @"^[A-Za-z0-9][A-Za-z0-9 ._-]*(/[A-Za-z0-9][A-Za-z0-9 ._-]*){0,3}\z")) throw new InvalidDataException("unexpected file name");
                string path = to;
                foreach (string part in e.FullName.Split(new char[] { '/' })) path = Path.Combine(path, part);
                Directory.CreateDirectory(Path.GetDirectoryName(path));
                using (Stream i = e.Open()) using (FileStream o = File.Create(path)) i.CopyTo(o);
            }
    }

    // the version already on this computer, or null
    static Version Installed()
    {
        try
        {
            string root = Path.Combine(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs"), "ItemPictures");
            return new Version(File.ReadAllText(Path.Combine(root, "current.txt")).Trim());
        }
        catch { return null; }
    }

    // Windows PowerShell, with no console window
    static Process RunScript(string script, string more)
    {
        ProcessStartInfo p = new ProcessStartInfo();
        p.FileName = Path.Combine(Environment.SystemDirectory, @"WindowsPowerShell\v1.0\powershell.exe");
        p.Arguments = "-NoProfile -ExecutionPolicy Bypass -File \"" + script + "\"" + more;
        p.WorkingDirectory = Path.GetDirectoryName(script);
        p.UseShellExecute = false;
        p.CreateNoWindow = true;
        return Process.Start(p);
    }

    static void Install(byte[] zip)
    {
        string temp = Path.Combine(Path.GetTempPath(), "ItemPictures-" + Guid.NewGuid().ToString("N"));
        try
        {
            Unpack(zip, temp);
            using (Process p = RunScript(Path.Combine(Path.Combine(temp, "setup"), "install.ps1"), " -Quiet"))
            {
                p.WaitForExit();
                if (p.ExitCode != 0) throw new Exception("install.ps1 stopped (" + p.ExitCode + ")");
            }
        }
        finally { try { if (Directory.Exists(temp)) Directory.Delete(temp, true); } catch { } }
    }

    [STAThread]
    static int Main()
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        string self = Assembly.GetExecutingAssembly().Location;
        try
        {
            byte[] zip = ReadPackage(self);
            if (zip == null)
            {
                string launch = Path.Combine(Path.GetDirectoryName(self), "launch.ps1");
                if (!File.Exists(launch)) throw new FileNotFoundException("launch.ps1 is missing. Install Item Pictures again.");
                RunScript(launch, "");
                return 0;
            }
            Application.Run(new SetupWindow(ReadVersion(zip), Installed(), delegate { Install(zip); }));
            return 0;
        }
        catch (Exception e)
        {
            MessageBox.Show(e.Message, "Item Pictures", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}

// One language at a time: Arabic, with a link to English
class SetupWindow : Form
{
    readonly Version mine, installed;
    readonly Action install;
    readonly Font big = new Font("Segoe UI", 15F, FontStyle.Bold), small = new Font("Segoe UI", 8F);
    readonly Button go = new Button(), close = new Button(), lang = new Button();
    string head, body, detail = "";
    readonly ProgressBar bar = new ProgressBar();
    bool ar = true, working;
    string failed;

    public SetupWindow(Version mine, Version installed, Action install)
    {
        this.mine = mine; this.installed = installed; this.install = install;
        AutoScaleDimensions = new SizeF(96F, 96F); AutoScaleMode = AutoScaleMode.Dpi;
        ClientSize = new Size(460, 214);
        FormBorderStyle = FormBorderStyle.FixedDialog; MaximizeBox = false; MinimizeBox = false;
        StartPosition = FormStartPosition.CenterScreen; BackColor = Color.White;
        Font = new Font("Segoe UI", 10F);
        try { Icon = Icon.ExtractAssociatedIcon(Assembly.GetExecutingAssembly().Location); } catch { }
        DoubleBuffered = true;
        bar.Style = ProgressBarStyle.Marquee;
        go.FlatStyle = FlatStyle.Flat; go.FlatAppearance.BorderSize = 0; go.BackColor = Color.FromArgb(215, 25, 32); go.ForeColor = Color.White;
        go.Font = new Font("Segoe UI", 10F, FontStyle.Bold);
        close.FlatStyle = FlatStyle.Flat; close.FlatAppearance.BorderColor = Color.FromArgb(198, 200, 206);
        lang.FlatStyle = FlatStyle.Flat; lang.FlatAppearance.BorderSize = 0; lang.ForeColor = Color.FromArgb(92, 95, 103);
        lang.Font = new Font("Segoe UI", 10F, FontStyle.Underline);
        go.Click += delegate { Start(); };
        close.Click += delegate { Close(); };
        lang.Click += delegate { ar = !ar; Draw(); };
        FormClosing += delegate(object o, FormClosingEventArgs e) { if (working) e.Cancel = true; };
        Controls.AddRange(new Control[] { go, close, lang, bar });
        AcceptButton = go; CancelButton = close;
        Draw();
    }

    string S(string a, string e) { return ar ? a : e; }

    void Draw()
    {
        Text = S("صور الأصناف", "Item Pictures") + "  " + mine;
        string button = null;
        if (working) { head = S("بيتسطب…", "Installing…"); body = S("ثواني، وهيتفتح لوحده.", "A few seconds, then it opens by itself."); }
        else if (failed != null) { head = S("التسطيب ماكملش", "The installation did not finish"); body = S("جرب تاني. لو اتكررت، ابعت صورة من الشباك ده لفضل.", "Try again. If it repeats, send Fadl a picture of this window."); button = S("جرب تاني", "Try again"); }
        else if (installed == null) { head = S("تسطيب صور الأصناف", "Install Item Pictures"); body = S("هيتسطب نسخة " + mine + " على الجهاز ده، ويتفتح لوحده.", "Version " + mine + " will be installed on this computer, then it opens by itself."); button = S("تسطيب", "Install"); }
        else if (installed < mine) { head = S("تحديث صور الأصناف", "Update Item Pictures"); body = S("عندك نسخة " + installed + "، وهتتحدث لنسخة " + mine + ".", "You have version " + installed + ". It will be updated to version " + mine + "."); button = S("تحديث", "Update"); }
        else if (installed == mine) { head = S("متسطب بالفعل", "Already installed"); body = S("نسخة " + mine + " موجودة على الجهاز ده. لو فيها مشكلة، سطبها تاني.", "Version " + mine + " is on this computer. If something is wrong with it, install it again."); button = S("تسطيب تاني", "Install again"); }
        else { head = S("عندك نسخة أحدث", "You have a newer version"); body = S("على الجهاز نسخة " + installed + "، والملف ده نسخة " + mine + ". مش محتاج تعمل حاجة.", "This computer has version " + installed + " and this file is version " + mine + ". There is nothing to do."); }
        detail = failed == null || working ? "" : failed;
        bar.Visible = working; go.Visible = button != null && !working; close.Visible = !working; lang.Visible = !working;
        go.Text = button; close.Text = S(button == null ? "إغلاق" : "إلغاء", button == null ? "Close" : "Cancel"); lang.Text = S("English", "عربي");
        Place(go, 24, 160, 130, 36);
        Place(close, button == null ? 24 : 164, 160, 100, 36);
        Place(lang, 346, 160, 90, 36);
        Place(bar, 24, 118, 412, 10);
        Invalidate();
    }

    // Positions are counted from the side where reading starts: the right in Arabic, the left in English
    float Scale96 { get { return ClientSize.Width / 460F; } }
    void Place(Control c, int start, int top, int width, int height)
    {
        float k = Scale96;
        c.SetBounds((int)((ar ? 460 - start - width : start) * k), (int)(top * k), (int)(width * k), (int)(height * k));
    }

    protected override void OnPaint(PaintEventArgs e)
    {
        base.OnPaint(e);
        float k = Scale96;
        e.Graphics.TextRenderingHint = System.Drawing.Text.TextRenderingHint.ClearTypeGridFit;
        using (StringFormat f = new StringFormat(ar ? StringFormatFlags.DirectionRightToLeft : 0))
        using (StringFormat left = new StringFormat())
        using (Brush grey = new SolidBrush(Color.FromArgb(92, 95, 103)))
        {
            left.Trimming = StringTrimming.EllipsisCharacter;
            e.Graphics.DrawString(head, big, Brushes.Black, new RectangleF(20 * k, 16 * k, 420 * k, 38 * k), f);
            e.Graphics.DrawString(body, Font, Brushes.Black, new RectangleF(21 * k, 58 * k, 418 * k, 50 * k), f);
            e.Graphics.DrawString(detail, small, grey, new RectangleF(21 * k, 112 * k, 418 * k, 34 * k), left);   // technical, always English
        }
    }

    protected override void OnClientSizeChanged(EventArgs e) { base.OnClientSizeChanged(e); if (head != null) Draw(); }

    void Start()
    {
        working = true; failed = null; Draw();
        BackgroundWorker w = new BackgroundWorker();
        w.DoWork += delegate { install(); };
        w.RunWorkerCompleted += delegate(object o, RunWorkerCompletedEventArgs e)
        {
            working = false;
            if (e.Error == null) { Close(); return; }
            failed = e.Error.Message; Draw();
        };
        w.RunWorkerAsync();
    }
}
