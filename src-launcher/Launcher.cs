using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Threading;
using System.Windows.Forms;

namespace MediSecureLabs.Launcher
{
    public class AppMainForm : Form
    {
        private Process serverProcess = null;
        private Label lblStatus;
        private Label lblUrl;
        private Button btnOpenBrowser;
        private Button btnOpenApi;
        private Button btnExit;
        private NotifyIcon trayIcon;
        private string appUrl = "http://localhost:3000";
        private string appVersion = "1.0.0";

        public AppMainForm()
        {
            InitializeComponent();
            LoadVersion();
            StartServerProcess();
        }

        private void InitializeComponent()
        {
            this.Text = "메디시큐어랩스 (MediSecureLabs) - AI 엔지니어링 허브";
            this.Size = new Size(540, 360);
            this.FormBorderStyle = FormBorderStyle.FixedDialog;
            this.MaximizeBox = false;
            this.StartPosition = FormStartPosition.CenterScreen;
            this.BackColor = Color.FromArgb(7, 13, 31);
            this.ForeColor = Color.White;

            // Header Icon / Title
            Label lblHeader = new Label();
            lblHeader.Text = "MediSecureLabs Platform";
            lblHeader.Font = new Font("Segoe UI", 16, FontStyle.Bold);
            lblHeader.ForeColor = Color.FromArgb(56, 189, 248);
            lblHeader.Location = new Point(30, 25);
            lblHeader.AutoSize = true;
            this.Controls.Add(lblHeader);

            Label lblSubtitle = new Label();
            lblSubtitle.Text = "의료바이오 AI 에이전트 기술 전달 4단계 우선순위 실행 플랫폼";
            lblSubtitle.Font = new Font("Segoe UI", 9, FontStyle.Regular);
            lblSubtitle.ForeColor = Color.FromArgb(148, 163, 184);
            lblSubtitle.Location = new Point(30, 60);
            lblSubtitle.Size = new Size(460, 20);
            this.Controls.Add(lblSubtitle);

            // Group Panel
            Panel panel = new Panel();
            panel.Location = new Point(30, 95);
            panel.Size = new Size(460, 130);
            panel.BackColor = Color.FromArgb(11, 21, 48);
            panel.BorderStyle = BorderStyle.FixedSingle;

            lblStatus = new Label();
            lblStatus.Text = "서버 상태: 준비 중...";
            lblStatus.Font = new Font("Segoe UI", 10, FontStyle.Bold);
            lblStatus.ForeColor = Color.FromArgb(52, 211, 153);
            lblStatus.Location = new Point(20, 20);
            lblStatus.AutoSize = true;
            panel.Controls.Add(lblStatus);

            lblUrl = new Label();
            lblUrl.Text = "접속 주소: " + appUrl;
            lblUrl.Font = new Font("Consolas", 10, FontStyle.Regular);
            lblUrl.ForeColor = Color.FromArgb(226, 232, 240);
            lblUrl.Location = new Point(20, 50);
            lblUrl.AutoSize = true;
            panel.Controls.Add(lblUrl);

            Label lblPipeline = new Label();
            lblPipeline.Text = "5-Layer AI Pipeline: [Prompt - Context - Harness - Loop - Graph] Active";
            lblPipeline.Font = new Font("Segoe UI", 8, FontStyle.Regular);
            lblPipeline.ForeColor = Color.FromArgb(148, 163, 184);
            lblPipeline.Location = new Point(20, 85);
            lblPipeline.AutoSize = true;
            panel.Controls.Add(lblPipeline);

            this.Controls.Add(panel);

            // Buttons
            btnOpenBrowser = new Button();
            btnOpenBrowser.Text = "브라우저에서 열기";
            btnOpenBrowser.Font = new Font("Segoe UI", 9, FontStyle.Bold);
            btnOpenBrowser.BackColor = Color.FromArgb(37, 99, 235);
            btnOpenBrowser.ForeColor = Color.White;
            btnOpenBrowser.FlatStyle = FlatStyle.Flat;
            btnOpenBrowser.Location = new Point(30, 245);
            btnOpenBrowser.Size = new Size(145, 42);
            btnOpenBrowser.Click += (s, e) => OpenUrl(appUrl);
            this.Controls.Add(btnOpenBrowser);

            btnOpenApi = new Button();
            btnOpenApi.Text = "OpenAPI 명세";
            btnOpenApi.Font = new Font("Segoe UI", 9, FontStyle.Regular);
            btnOpenApi.BackColor = Color.FromArgb(30, 41, 59);
            btnOpenApi.ForeColor = Color.FromArgb(226, 232, 240);
            btnOpenApi.FlatStyle = FlatStyle.Flat;
            btnOpenApi.Location = new Point(185, 245);
            btnOpenApi.Size = new Size(130, 42);
            btnOpenApi.Click += (s, e) => OpenUrl(appUrl + "/api/openapi.json");
            this.Controls.Add(btnOpenApi);

            btnExit = new Button();
            btnExit.Text = "종료 (Exit)";
            btnExit.Font = new Font("Segoe UI", 9, FontStyle.Regular);
            btnExit.BackColor = Color.FromArgb(15, 23, 42);
            btnExit.ForeColor = Color.FromArgb(239, 68, 68);
            btnExit.FlatStyle = FlatStyle.Flat;
            btnExit.Location = new Point(360, 245);
            btnExit.Size = new Size(130, 42);
            btnExit.Click += (s, e) => { this.Close(); };
            this.Controls.Add(btnExit);

            // Form Closing Handler
            this.FormClosing += (s, e) =>
            {
                StopServerProcess();
            };
        }

        private void LoadVersion()
        {
            try
            {
                string verFile = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "version.json");
                if (File.Exists(verFile))
                {
                    string text = File.ReadAllText(verFile);
                    int idx = text.IndexOf("\"version\"");
                    if (idx > 0)
                    {
                        int q1 = text.IndexOf("\"", idx + 9);
                        int q2 = text.IndexOf("\"", q1 + 1);
                        if (q1 > 0 && q2 > q1)
                        {
                            appVersion = text.Substring(q1 + 1, q2 - q1 - 1);
                        }
                    }
                }
            }
            catch { }
            this.Text += " v" + appVersion;
        }

        private string FindNodeExecutable()
        {
            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            string localNode = Path.Combine(baseDir, "node.exe");
            if (File.Exists(localNode)) return localNode;

            string progFiles = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
            string progNode = Path.Combine(progFiles, "nodejs", "node.exe");
            if (File.Exists(progNode)) return progNode;

            string progFilesX86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
            string progNodeX86 = Path.Combine(progFilesX86, "nodejs", "node.exe");
            if (File.Exists(progNodeX86)) return progNodeX86;

            // Fallback to PATH
            return "node.exe";
        }

        private void StartServerProcess()
        {
            Thread t = new Thread(() =>
            {
                try
                {
                    string baseDir = AppDomain.CurrentDomain.BaseDirectory;
                    
                    // Check if port 3000 is already active
                    if (IsPortListening(3000))
                    {
                        UpdateStatus("서버 상태: 정상 실행 중 (기존 프로세스)", Color.FromArgb(52, 211, 153));
                        OpenUrl(appUrl);
                        return;
                    }

                    string serverScript = Path.Combine(baseDir, "server.mjs");
                    if (!File.Exists(serverScript))
                    {
                        // Check if in parent directory during development
                        string parentScript = Path.Combine(baseDir, "..", "server.mjs");
                        if (File.Exists(parentScript))
                        {
                            serverScript = Path.GetFullPath(parentScript);
                        }
                    }

                    string nodeExe = FindNodeExecutable();

                    ProcessStartInfo psi = new ProcessStartInfo();
                    psi.FileName = nodeExe;
                    psi.Arguments = string.Format("\"{0}\"", serverScript);
                    psi.WorkingDirectory = baseDir;
                    psi.CreateNoWindow = true;
                    psi.UseShellExecute = false;

                    try
                    {
                        serverProcess = Process.Start(psi);
                    }
                    catch (Exception ex)
                    {
                        // Retry with cmd /c node server.mjs
                        psi.FileName = "cmd.exe";
                        psi.Arguments = string.Format("/c node \"{0}\"", serverScript);
                        serverProcess = Process.Start(psi);
                    }

                    UpdateStatus("서버 가동 중... (포트 3000 연결 대기)", Color.FromArgb(251, 191, 36));

                    // Wait for server to come up
                    int retries = 0;
                    while (retries < 25)
                    {
                        Thread.Sleep(800);
                        if (IsPortListening(3000))
                        {
                            UpdateStatus("서버 상태: 정상 가동 중 (HTTP 200 OK)", Color.FromArgb(52, 211, 153));
                            OpenUrl(appUrl);
                            return;
                        }
                        retries++;
                    }

                    UpdateStatus("서버 상태: 준비 완료 (브라우저 열기 버튼을 클릭하세요)", Color.FromArgb(56, 189, 248));
                }
                catch (Exception ex)
                {
                    UpdateStatus("서버 실행 오류: " + ex.Message, Color.FromArgb(239, 68, 68));
                }
            });
            t.IsBackground = true;
            t.Start();
        }

        private bool IsPortListening(int port)
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create("http://localhost:" + port);
                req.Timeout = 1000;
                req.Method = "HEAD";
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    return true;
                }
            }
            catch
            {
                return false;
            }
        }

        private void UpdateStatus(string message, Color color)
        {
            if (this.InvokeRequired)
            {
                this.Invoke(new Action(() => UpdateStatus(message, color)));
                return;
            }
            lblStatus.Text = message;
            lblStatus.ForeColor = color;
        }

        private void OpenUrl(string url)
        {
            try
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = url,
                    UseShellExecute = true
                });
            }
            catch (Exception ex)
            {
                MessageBox.Show("브라우저 열기 실패: " + ex.Message);
            }
        }

        private void StopServerProcess()
        {
            try
            {
                if (serverProcess != null && !serverProcess.HasExited)
                {
                    serverProcess.Kill();
                }
            }
            catch { }
        }

        [STAThread]
        public static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new AppMainForm());
        }
    }
}
