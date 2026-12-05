param(
    [int]$Port = 8080,
    [string]$PrinterName = "POSPrinter POS80"
)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
if ([string]::IsNullOrWhiteSpace($root)) {
    $root = "c:\Users\e\Documents\sikki"
}

$csharpSource = @'
using System;
using System.Collections;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Printing;
using System.Drawing.Text;
using System.IO;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

public class SikkiServer
{
    private readonly string _rootPath;
    private readonly string _dbFilePath;
    private readonly string _defaultPrinter;
    private readonly int _port;

    private readonly object _dbLock = new object();
    private readonly object _printLock = new object();
    private readonly object _sseLock = new object();

    private long _version = 0;
    private string _updatedAt = "";
    private Dictionary<string, object> _keys = new Dictionary<string, object>();
    private readonly List<StreamWriter> _sseClients = new List<StreamWriter>();

    private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        { ".html", "text/html; charset=utf-8" },
        { ".css",  "text/css; charset=utf-8" },
        { ".js",   "application/javascript; charset=utf-8" },
        { ".json", "application/json; charset=utf-8" },
        { ".png",  "image/png" },
        { ".jpg",  "image/jpeg" },
        { ".jpeg", "image/jpeg" },
        { ".svg",  "image/svg+xml" },
        { ".ico",  "image/x-icon" },
        { ".webp", "image/webp" }
    };

    public SikkiServer(string rootPath, int port, string defaultPrinter)
    {
        _rootPath = Path.GetFullPath(rootPath);
        string dataDir = Path.Combine(_rootPath, "data");
        Directory.CreateDirectory(dataDir);
        _dbFilePath = Path.Combine(dataDir, "sikki-db.json");
        _port = port;
        _defaultPrinter = defaultPrinter;
        LoadDbFromDisk();
    }

    private static JavaScriptSerializer CreateSerializer()
    {
        var js = new JavaScriptSerializer();
        js.MaxJsonLength = int.MaxValue;
        js.RecursionLimit = 200;
        return js;
    }

    private void LoadDbFromDisk()
    {
        lock (_dbLock)
        {
            if (!File.Exists(_dbFilePath)) return;
            try
            {
                string raw = File.ReadAllText(_dbFilePath, Encoding.UTF8);
                if (string.IsNullOrWhiteSpace(raw)) return;
                var obj = CreateSerializer().DeserializeObject(raw) as Dictionary<string, object>;
                if (obj == null) return;
                if (obj.ContainsKey("version") && obj["version"] != null)
                {
                    _version = Convert.ToInt64(obj["version"]);
                }
                if (obj.ContainsKey("updatedAt") && obj["updatedAt"] != null)
                {
                    _updatedAt = Convert.ToString(obj["updatedAt"]);
                }
                if (obj.ContainsKey("keys") && obj["keys"] is Dictionary<string, object>)
                {
                    _keys = (Dictionary<string, object>)obj["keys"];
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine("[DB LOAD WARN] " + ex.Message);
            }
        }
    }

    private void SaveDbToDiskLocked()
    {
        try
        {
            var snapshot = new Dictionary<string, object>
            {
                { "version", _version },
                { "updatedAt", _updatedAt },
                { "keys", _keys }
            };
            string json = CreateSerializer().Serialize(snapshot);
            string tmp = _dbFilePath + ".tmp";
            File.WriteAllText(tmp, json, Encoding.UTF8);
            if (File.Exists(_dbFilePath))
            {
                File.Copy(tmp, _dbFilePath, true);
                File.Delete(tmp);
            }
            else
            {
                File.Move(tmp, _dbFilePath);
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine("[DB SAVE ERR] " + ex.Message);
        }
    }

    private void BroadcastSse(long version, string[] changedKeys, string clientId)
    {
        var payload = new Dictionary<string, object>
        {
            { "version", version },
            { "keys", changedKeys },
            { "clientId", clientId ?? "" }
        };
        string msg = "event: sync\ndata: " + CreateSerializer().Serialize(payload) + "\n\n";

        lock (_sseLock)
        {
            for (int i = _sseClients.Count - 1; i >= 0; i--)
            {
                var sw = _sseClients[i];
                try
                {
                    sw.Write(msg);
                    sw.Flush();
                }
                catch
                {
                    try { sw.Dispose(); } catch { }
                    _sseClients.RemoveAt(i);
                }
            }
        }
    }

    public void Start()
    {
        var listener = new TcpListener(IPAddress.Any, _port);
        listener.Start();

        // Keep-alive thread for SSE clients
        var pingThread = new Thread(() =>
        {
            while (true)
            {
                Thread.Sleep(15000);
                lock (_sseLock)
                {
                    for (int i = _sseClients.Count - 1; i >= 0; i--)
                    {
                        try
                        {
                            _sseClients[i].Write(": ping\n\n");
                            _sseClients[i].Flush();
                        }
                        catch
                        {
                            try { _sseClients[i].Dispose(); } catch { }
                            _sseClients.RemoveAt(i);
                        }
                    }
                }
            }
        });
        pingThread.IsBackground = true;
        pingThread.Start();

        string activePrinter = ResolveTargetPrinter(_defaultPrinter);
        var ips = GetLocalLanIps();
        string primaryUrl = ips.Count > 0 ? ("http://" + ips[0] + ":" + _port) : ("http://localhost:" + _port);
        Console.WriteLine("SERVER_READY: " + primaryUrl + " | PRINTER: " + activePrinter + " | DB_VERSION: " + _version);

        try
        {
            while (true)
            {
                TcpClient client = listener.AcceptTcpClient();
                ThreadPool.QueueUserWorkItem(HandleClient, client);
            }
        }
        finally
        {
            listener.Stop();
        }
    }

    private void HandleClient(object state)
    {
        TcpClient client = (TcpClient)state;
        bool keepAliveSocket = false;
        try
        {
            NetworkStream stream = client.GetStream();
            stream.ReadTimeout = 5000;

            MemoryStream ms = new MemoryStream();
            byte[] buf = new byte[8192];
            int headerEnd = -1;

            while (true)
            {
                int read;
                try
                {
                    read = stream.Read(buf, 0, buf.Length);
                }
                catch
                {
                    return;
                }
                if (read <= 0) return;

                ms.Write(buf, 0, read);
                byte[] arr = ms.ToArray();
                for (int i = 0; i <= arr.Length - 4; i++)
                {
                    if (arr[i] == 13 && arr[i + 1] == 10 && arr[i + 2] == 13 && arr[i + 3] == 10)
                    {
                        headerEnd = i;
                        break;
                    }
                }
                if (headerEnd >= 0) break;
                if (ms.Length > 131072) return;
            }

            byte[] allBytes = ms.ToArray();
            string headerText = Encoding.ASCII.GetString(allBytes, 0, headerEnd);
            string[] lines = headerText.Split(new[] { "\r\n" }, StringSplitOptions.None);
            if (lines.Length == 0) return;

            string[] reqParts = lines[0].Split(' ');
            if (reqParts.Length < 2) return;

            string method = reqParts[0].ToUpperInvariant();
            string rawUrl = reqParts[1];

            int contentLength = 0;
            bool sendContinue = false;
            for (int i = 1; i < lines.Length; i++)
            {
                string line = lines[i];
                if (line.StartsWith("Content-Length:", StringComparison.OrdinalIgnoreCase))
                {
                    int.TryParse(line.Substring(15).Trim(), out contentLength);
                }
                else if (line.StartsWith("Expect:", StringComparison.OrdinalIgnoreCase) && line.IndexOf("100-continue", StringComparison.OrdinalIgnoreCase) >= 0)
                {
                    sendContinue = true;
                }
            }
            if (sendContinue)
            {
                byte[] cont = Encoding.ASCII.GetBytes("HTTP/1.1 100 Continue\r\n\r\n");
                stream.Write(cont, 0, cont.Length);
                stream.Flush();
            }

            MemoryStream bodyMs = new MemoryStream();
            int bodyStart = headerEnd + 4;
            if (allBytes.Length > bodyStart)
            {
                bodyMs.Write(allBytes, bodyStart, allBytes.Length - bodyStart);
            }

            while (bodyMs.Length < contentLength)
            {
                int remaining = contentLength - (int)bodyMs.Length;
                int toRead = Math.Min(buf.Length, remaining);
                int r = stream.Read(buf, 0, toRead);
                if (r <= 0) break;
                bodyMs.Write(buf, 0, r);
            }

            string body = "";
            if (contentLength > 0 && bodyMs.Length > 0)
            {
                byte[] bArr = bodyMs.ToArray();
                int take = Math.Min(contentLength, bArr.Length);
                body = Encoding.UTF8.GetString(bArr, 0, take);
            }

            string[] urlParts = rawUrl.Split(new[] { '?' }, 2);
            string path = urlParts[0];
            string query = urlParts.Length > 1 ? urlParts[1] : "";

            if (method == "OPTIONS")
            {
                SendResponse(stream, 204, "No Content", "text/plain", null);
                return;
            }

            if (path == "/api/events" && method == "GET")
            {
                keepAliveSocket = true;
                string sseHead = "HTTP/1.1 200 OK\r\n" +
                                 "Content-Type: text/event-stream; charset=utf-8\r\n" +
                                 "Cache-Control: no-cache\r\n" +
                                 "Access-Control-Allow-Origin: *\r\n" +
                                 "Access-Control-Allow-Private-Network: true\r\n" +
                                 "Connection: keep-alive\r\n\r\n";
                byte[] headBytes = Encoding.ASCII.GetBytes(sseHead);
                stream.Write(headBytes, 0, headBytes.Length);
                stream.Flush();

                var sw = new StreamWriter(stream, new UTF8Encoding(false));
                sw.Write(": connected\n\n");
                sw.Flush();

                lock (_sseLock)
                {
                    _sseClients.Add(sw);
                }
                return;
            }

            if (path == "/api/network-info" && method == "GET")
            {
                var ips = GetLocalLanIps();
                string primaryUrl = ips.Count > 0 ? ("http://" + ips[0] + ":" + _port) : ("http://localhost:" + _port);
                SendJson(stream, 200, "OK", new Dictionary<string, object>
                {
                    { "ok", true },
                    { "port", _port },
                    { "ips", ips },
                    { "primaryUrl", primaryUrl }
                });
                return;
            }

            if (path == "/api/printer-status" && method == "GET")
            {
                var installed = new List<string>();
                foreach (string p in PrinterSettings.InstalledPrinters) installed.Add(p);
                SendJson(stream, 200, "OK", new Dictionary<string, object>
                {
                    { "ok", true },
                    { "activePrinter", ResolveTargetPrinter(_defaultPrinter) },
                    { "installedPrinters", installed }
                });
                return;
            }

            if (path == "/api/print" && method == "POST")
            {
                try
                {
                    var payload = CreateSerializer().DeserializeObject(body) as Dictionary<string, object>;
                    bool dryRun = query.IndexOf("dryRun=true", StringComparison.OrdinalIgnoreCase) >= 0;
                    var printRes = HandlePrint(payload, dryRun);
                    bool ok = printRes.ContainsKey("ok") && Convert.ToBoolean(printRes["ok"]);
                    SendJson(stream, ok ? 200 : 500, ok ? "OK" : "Internal Server Error", printRes);
                }
                catch (Exception ex)
                {
                    SendJson(stream, 500, "Internal Server Error", new Dictionary<string, object>
                    {
                        { "ok", false },
                        { "error", ex.Message }
                    });
                }
                return;
            }

            if (path == "/api/state" && method == "GET")
            {
                Dictionary<string, object> res;
                lock (_dbLock)
                {
                    res = new Dictionary<string, object>
                    {
                        { "ok", true },
                        { "version", _version },
                        { "updatedAt", _updatedAt },
                        { "keys", new Dictionary<string, object>(_keys) }
                    };
                }
                SendJson(stream, 200, "OK", res);
                return;
            }

            if (path == "/api/state/key" && method == "POST")
            {
                var payload = CreateSerializer().DeserializeObject(body) as Dictionary<string, object>;
                string key = GetStr(payload, "key");
                if (string.IsNullOrEmpty(key))
                {
                    SendJson(stream, 400, "Bad Request", new Dictionary<string, object> { { "ok", false }, { "error", "Missing key" } });
                    return;
                }
                object val = payload.ContainsKey("value") ? payload["value"] : null;
                string clientId = GetStr(payload, "clientId");

                long ver;
                lock (_dbLock)
                {
                    _keys[key] = val;
                    _version++;
                    _updatedAt = DateTime.UtcNow.ToString("o");
                    ver = _version;
                    SaveDbToDiskLocked();
                }
                BroadcastSse(ver, new[] { key }, clientId);
                SendJson(stream, 200, "OK", new Dictionary<string, object> { { "ok", true }, { "version", ver } });
                return;
            }

            if (path == "/api/state/bulk" && method == "POST")
            {
                var payload = CreateSerializer().DeserializeObject(body) as Dictionary<string, object>;
                bool onlyIfEmpty = GetBool(payload, "onlyIfEmpty", false);
                string clientId = GetStr(payload, "clientId");
                var incoming = payload != null && payload.ContainsKey("keys") ? payload["keys"] as Dictionary<string, object> : null;

                long ver;
                bool seeded = false;
                Dictionary<string, object> copyKeys;
                lock (_dbLock)
                {
                    if (onlyIfEmpty && _version > 0 && _keys.Count > 0)
                    {
                        ver = _version;
                        copyKeys = new Dictionary<string, object>(_keys);
                    }
                    else
                    {
                        if (incoming != null)
                        {
                            foreach (var kv in incoming)
                            {
                                _keys[kv.Key] = kv.Value;
                            }
                        }
                        _version++;
                        _updatedAt = DateTime.UtcNow.ToString("o");
                        ver = _version;
                        seeded = true;
                        SaveDbToDiskLocked();
                        copyKeys = new Dictionary<string, object>(_keys);
                    }
                }
                if (seeded && incoming != null)
                {
                    var keyArr = new string[incoming.Count];
                    incoming.Keys.CopyTo(keyArr, 0);
                    BroadcastSse(ver, keyArr, clientId);
                }
                SendJson(stream, 200, "OK", new Dictionary<string, object>
                {
                    { "ok", true },
                    { "seeded", seeded },
                    { "version", ver },
                    { "keys", copyKeys }
                });
                return;
            }

            if (path == "/api/state/tab" && method == "POST")
            {
                var payload = CreateSerializer().DeserializeObject(body) as Dictionary<string, object>;
                string op = GetStr(payload, "op");
                string tableName = GetStr(payload, "tableName");
                string status = GetStr(payload, "status");
                string clientId = GetStr(payload, "clientId");
                object tabData = payload != null && payload.ContainsKey("tabData") ? payload["tabData"] : null;

                if (string.IsNullOrEmpty(tableName))
                {
                    SendJson(stream, 400, "Bad Request", new Dictionary<string, object> { { "ok", false }, { "error", "Missing tableName" } });
                    return;
                }

                long ver;
                lock (_dbLock)
                {
                    Dictionary<string, object> tabs = null;
                    if (_keys.ContainsKey("siki_open_tabs") && _keys["siki_open_tabs"] is Dictionary<string, object>)
                    {
                        tabs = (Dictionary<string, object>)_keys["siki_open_tabs"];
                    }
                    else
                    {
                        tabs = new Dictionary<string, object>();
                        _keys["siki_open_tabs"] = tabs;
                    }

                    if (op == "delete")
                    {
                        if (tabs.ContainsKey(tableName)) tabs.Remove(tableName);
                    }
                    else if (op == "save" && tabData != null)
                    {
                        tabs[tableName] = tabData;
                    }

                    if (!string.IsNullOrEmpty(status) && _keys.ContainsKey("siki_tables") && _keys["siki_tables"] is IList)
                    {
                        var tablesList = (IList)_keys["siki_tables"];
                        foreach (var item in tablesList)
                        {
                            var tbl = item as Dictionary<string, object>;
                            if (tbl != null && GetStr(tbl, "name") == tableName)
                            {
                                tbl["status"] = status;
                                break;
                            }
                        }
                    }

                    _version++;
                    _updatedAt = DateTime.UtcNow.ToString("o");
                    ver = _version;
                    SaveDbToDiskLocked();
                }

                BroadcastSse(ver, new[] { "siki_open_tabs", "siki_tables" }, clientId);
                SendJson(stream, 200, "OK", new Dictionary<string, object> { { "ok", true }, { "version", ver } });
                return;
            }

            if (path == "/" || string.IsNullOrEmpty(path)) path = "/index.html";
            string relPath = Uri.UnescapeDataString(path).TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
            string fullPath = Path.GetFullPath(Path.Combine(_rootPath, relPath));

            if (fullPath.StartsWith(_rootPath, StringComparison.OrdinalIgnoreCase) && File.Exists(fullPath))
            {
                string ext = Path.GetExtension(fullPath);
                string ct = MimeTypes.ContainsKey(ext) ? MimeTypes[ext] : "application/octet-stream";
                byte[] content = File.ReadAllBytes(fullPath);
                SendResponse(stream, 200, "OK", ct, content);
            }
            else
            {
                SendResponse(stream, 404, "Not Found", "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("Not Found"));
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine("[HTTP ERR] " + ex.Message);
        }
        finally
        {
            if (!keepAliveSocket)
            {
                try { client.Close(); } catch { }
            }
        }
    }

    private static void SendResponse(Stream stream, int code, string statusText, string contentType, byte[] body)
    {
        int len = body != null ? body.Length : 0;
        string headers = "HTTP/1.1 " + code + " " + statusText + "\r\n" +
                         "Content-Type: " + contentType + "\r\n" +
                         "Content-Length: " + len + "\r\n" +
                         "Access-Control-Allow-Origin: *\r\n" +
                         "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n" +
                         "Access-Control-Allow-Headers: Content-Type\r\n" +
                         "Access-Control-Allow-Private-Network: true\r\n" +
                         "Cache-Control: no-store, no-cache, must-revalidate\r\n" +
                         "Pragma: no-cache\r\n" +
                         "Connection: close\r\n\r\n";
        byte[] headBytes = Encoding.ASCII.GetBytes(headers);
        stream.Write(headBytes, 0, headBytes.Length);
        if (body != null && len > 0) stream.Write(body, 0, len);
        stream.Flush();
    }

    private static void SendJson(Stream stream, int code, string statusText, object data)
    {
        string json = CreateSerializer().Serialize(data);
        SendResponse(stream, code, statusText, "application/json; charset=utf-8", Encoding.UTF8.GetBytes(json));
    }

    private static string ResolveTargetPrinter(string preferred)
    {
        if (!string.IsNullOrWhiteSpace(preferred))
        {
            foreach (string p in PrinterSettings.InstalledPrinters)
            {
                if (string.Equals(p, preferred, StringComparison.OrdinalIgnoreCase)) return p;
            }
        }
        foreach (string p in PrinterSettings.InstalledPrinters)
        {
            string up = p.ToUpperInvariant();
            if (up.Contains("POS") || up.Contains("80") || up.Contains("58") || up.Contains("THERMAL") || up.Contains("XPRINTER") || up.Contains("EPSON"))
                return p;
        }
        return new PrinterSettings().PrinterName;
    }

    private Dictionary<string, object> HandlePrint(Dictionary<string, object> payload, bool dryRun)
    {
        if (payload == null || !payload.ContainsKey("tickets") || !(payload["tickets"] is IList))
        {
            return new Dictionary<string, object> { { "ok", false }, { "error", "No tickets provided" } };
        }
        var tickets = (IList)payload["tickets"];
        if (tickets.Count == 0)
        {
            return new Dictionary<string, object> { { "ok", false }, { "error", "Empty tickets list" } };
        }

        string preferred = GetStr(payload, "printerName");
        string targetPrinter = ResolveTargetPrinter(string.IsNullOrWhiteSpace(preferred) ? _defaultPrinter : preferred);
        var results = new List<object>();

        lock (_printLock)
        {
            foreach (var rawT in tickets)
            {
                var ticket = rawT as Dictionary<string, object>;
                if (ticket == null) continue;

                float heightMm;
                using (var bmp = new Bitmap(1, 1))
                using (var gMeasure = Graphics.FromImage(bmp))
                {
                    heightMm = RenderTicket(gMeasure, ticket, true);
                }

                int paperHeightHundredths = Math.Max(150, (int)Math.Ceiling((heightMm + 3.5f) / 25.4f * 100.0f));
                string title = GetStr(ticket, "title");

                if (dryRun)
                {
                    results.Add(new Dictionary<string, object>
                    {
                        { "title", title },
                        { "heightMm", Math.Round(heightMm, 2) },
                        { "paperHeightHundredths", paperHeightHundredths }
                    });
                    continue;
                }

                using (var pd = new PrintDocument())
                {
                    pd.PrinterSettings.PrinterName = targetPrinter;
                    if (!pd.PrinterSettings.IsValid)
                    {
                        return new Dictionary<string, object> { { "ok", false }, { "error", "Impresora invalida: " + targetPrinter } };
                    }
                    pd.DocumentName = string.IsNullOrWhiteSpace(title) ? "Sikki Ticket" : "Sikki - " + title;
                    pd.PrintController = new StandardPrintController();
                    pd.DefaultPageSettings.Margins = new Margins(0, 0, 0, 0);
                    pd.DefaultPageSettings.PaperSize = new PaperSize("SikkiTicket", 283, paperHeightHundredths);
                    pd.PrintPage += (s, e) =>
                    {
                        RenderTicket(e.Graphics, ticket, false);
                        e.HasMorePages = false;
                    };
                    pd.Print();
                    Console.WriteLine("[PRINT OK] " + targetPrinter + " -> " + pd.DocumentName + " (" + Math.Round(heightMm, 1) + "mm)");
                    results.Add(new Dictionary<string, object>
                    {
                        { "title", title },
                        { "printed", true },
                        { "heightMm", Math.Round(heightMm, 2) }
                    });
                }
            }
        }

        return new Dictionary<string, object>
        {
            { "ok", true },
            { "printer", targetPrinter },
            { "count", results.Count },
            { "dryRun", dryRun },
            { "results", results }
        };
    }

    private float RenderTicket(Graphics g, Dictionary<string, object> ticket, bool measureOnly)
    {
        g.PageUnit = GraphicsUnit.Millimeter;
        g.TextRenderingHint = TextRenderingHint.SingleBitPerPixelGridFit;

        float leftX = 1.0f;
        float rightX = 69.5f;
        float usableW = rightX - leftX;
        float y = 1.5f;

        using (var fontTitle     = new Font("Arial", 11.0f, FontStyle.Bold))
        using (var fontSubtitle  = new Font("Arial", 8.5f,  FontStyle.Bold))
        using (var fontMeta      = new Font("Arial", 8.5f,  FontStyle.Bold))
        using (var fontBadgeSub  = new Font("Arial", 8.0f,  FontStyle.Bold))
        using (var fontBadge     = new Font("Arial", 12.5f, FontStyle.Bold))
        using (var fontColHead   = new Font("Arial", 8.5f,  FontStyle.Bold))
        using (var fontProdName  = new Font("Arial", 11.5f, FontStyle.Bold))
        using (var fontProdQty   = new Font("Arial", 11.5f, FontStyle.Bold))
        using (var fontProdPrice = new Font("Arial", 9.5f,  FontStyle.Bold))
        using (var fontNote      = new Font("Arial", 9.0f,  FontStyle.Bold))
        using (var fontTotal     = new Font("Arial", 9.0f,  FontStyle.Bold))
        using (var fontGrand     = new Font("Arial", 11.0f, FontStyle.Bold))
        using (var fontFooter    = new Font("Arial", 8.0f,  FontStyle.Bold))
        using (var penSolid      = new Pen(Color.Black, 0.4f))
        using (var penThick      = new Pen(Color.Black, 0.6f))
        using (var penDash       = new Pen(Color.Black, 0.35f) { DashStyle = DashStyle.Dash })
        using (var sfCenter      = new StringFormat { Alignment = StringAlignment.Center })
        using (var sfLeft        = new StringFormat { Alignment = StringAlignment.Near })
        using (var sfRight       = new StringFormat { Alignment = StringAlignment.Far })
        {
            Brush brush = Brushes.Black;

            // 1. Optional Logo
            if (GetBool(ticket, "showLogo", false))
            {
                string logoRel = GetStr(ticket, "logoPath").TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                if (!string.IsNullOrEmpty(logoRel))
                {
                    string logoFile = Path.Combine(_rootPath, logoRel);
                    if (File.Exists(logoFile))
                    {
                        try
                        {
                            using (Image img = Image.FromFile(logoFile))
                            {
                                float maxW = 18.0f, maxH = 16.0f;
                                float ratio = Math.Min(maxW / img.Width, maxH / img.Height);
                                float drawW = img.Width * ratio;
                                float drawH = img.Height * ratio;
                                float drawX = leftX + (usableW - drawW) / 2.0f;
                                if (!measureOnly) g.DrawImage(img, drawX, y, drawW, drawH);
                                y += drawH + 1.5f;
                            }
                        }
                        catch { }
                    }
                }
            }

            // 2. Title & Header Lines
            string title = GetStr(ticket, "title");
            if (!string.IsNullOrWhiteSpace(title))
            {
                SizeF sz = g.MeasureString(title, fontTitle, new SizeF(usableW, 1000f), sfCenter);
                if (!measureOnly) g.DrawString(title, fontTitle, brush, new RectangleF(leftX, y, usableW, sz.Height + 1f), sfCenter);
                y += sz.Height + 0.8f;
            }

            var headerLines = GetList(ticket, "headerLines");
            if (headerLines != null)
            {
                foreach (var hlObj in headerLines)
                {
                    string hl = Convert.ToString(hlObj);
                    if (string.IsNullOrWhiteSpace(hl)) continue;
                    SizeF sz = g.MeasureString(hl, fontSubtitle, new SizeF(usableW, 1000f), sfCenter);
                    if (!measureOnly) g.DrawString(hl, fontSubtitle, brush, new RectangleF(leftX, y, usableW, sz.Height + 1f), sfCenter);
                    y += sz.Height + 0.5f;
                }
            }

            y += 1.0f;
            if (!measureOnly) g.DrawLine(penThick, leftX, y, rightX, y);
            y += 1.8f;

            // 3. Badge Box
            string badgeBox = GetStr(ticket, "badgeBox");
            if (!string.IsNullOrWhiteSpace(badgeBox))
            {
                float boxStartY = y;
                float innerY = y + 1.2f;
                string badgeSub = GetStr(ticket, "badgeSubtitle");
                if (!string.IsNullOrWhiteSpace(badgeSub))
                {
                    SizeF szSub = g.MeasureString(badgeSub, fontBadgeSub, new SizeF(usableW - 4f, 1000f), sfCenter);
                    if (!measureOnly) g.DrawString(badgeSub, fontBadgeSub, brush, new RectangleF(leftX + 2f, innerY, usableW - 4f, szSub.Height + 1f), sfCenter);
                    innerY += szSub.Height + 0.4f;
                }
                SizeF szB = g.MeasureString(badgeBox, fontBadge, new SizeF(usableW - 4f, 1000f), sfCenter);
                if (!measureOnly) g.DrawString(badgeBox, fontBadge, brush, new RectangleF(leftX + 2f, innerY, usableW - 4f, szB.Height + 1f), sfCenter);
                innerY += szB.Height + 1.2f;
                if (!measureOnly) g.DrawRectangle(penThick, leftX, boxStartY, usableW, innerY - boxStartY);
                y = innerY + 2.0f;
            }

            // 4. Metadata Lines
            var metaLines = GetList(ticket, "metaLines");
            if (metaLines != null)
            {
                foreach (var mlObj in metaLines)
                {
                    var ml = mlObj as Dictionary<string, object>;
                    if (ml == null) continue;
                    string banner = GetStr(ml, "banner");
                    if (!string.IsNullOrWhiteSpace(banner))
                    {
                        SizeF szBan = g.MeasureString(banner, fontMeta, new SizeF(usableW, 1000f), sfCenter);
                        if (!measureOnly)
                        {
                            g.DrawRectangle(penSolid, leftX, y, usableW, szBan.Height + 2f);
                            g.DrawString(banner, fontMeta, brush, new RectangleF(leftX, y + 1f, usableW, szBan.Height + 1f), sfCenter);
                        }
                        y += szBan.Height + 3.0f;
                    }
                    else
                    {
                        y = DrawPairLine(g, brush, fontMeta, sfLeft, sfRight, leftX, usableW, y, GetStr(ml, "left"), GetStr(ml, "right"), measureOnly);
                    }
                }
                y += 1.0f;
                if (!measureOnly) g.DrawLine(penDash, leftX, y, rightX, y);
                y += 1.8f;
            }

            // 5. Section Header
            string sectionHeader = GetStr(ticket, "sectionHeader");
            if (!string.IsNullOrWhiteSpace(sectionHeader))
            {
                SizeF szSec = g.MeasureString(sectionHeader, fontColHead, new SizeF(usableW, 1000f), sfLeft);
                if (!measureOnly) g.DrawString(sectionHeader, fontColHead, brush, new RectangleF(leftX, y, usableW, szSec.Height + 1f), sfLeft);
                y += szSec.Height + 1.0f;
            }

            // 6. Columns Header
            var columns = GetList(ticket, "columns");
            bool hasPriceCol = false;
            if (columns != null && columns.Count >= 3)
            {
                hasPriceCol = true;
                float qtyW = 11.0f, priceW = 20.5f, descW = usableW - qtyW - priceW - 2.0f;
                SizeF szC = g.MeasureString("CANT", fontColHead);
                if (!measureOnly)
                {
                    g.DrawString(Convert.ToString(columns[0]), fontColHead, brush, new RectangleF(leftX, y, qtyW, szC.Height + 1f), sfLeft);
                    g.DrawString(Convert.ToString(columns[1]), fontColHead, brush, new RectangleF(leftX + qtyW + 1f, y, descW, szC.Height + 1f), sfLeft);
                    g.DrawString(Convert.ToString(columns[2]), fontColHead, brush, new RectangleF(rightX - priceW, y, priceW, szC.Height + 1f), sfRight);
                }
                y += szC.Height + 0.8f;
                if (!measureOnly) g.DrawLine(penSolid, leftX, y, rightX, y);
                y += 1.5f;
            }
            else if (columns != null && columns.Count == 2)
            {
                float qtyW = 13.0f, descW = usableW - qtyW - 1.5f;
                SizeF szC = g.MeasureString("CANT", fontColHead);
                if (!measureOnly)
                {
                    g.DrawString(Convert.ToString(columns[0]), fontColHead, brush, new RectangleF(leftX, y, qtyW, szC.Height + 1f), sfLeft);
                    g.DrawString(Convert.ToString(columns[1]), fontColHead, brush, new RectangleF(leftX + qtyW + 1.5f, y, descW, szC.Height + 1f), sfLeft);
                }
                y += szC.Height + 0.8f;
                if (!measureOnly) g.DrawLine(penSolid, leftX, y, rightX, y);
                y += 1.5f;
            }

            // 7. Items (Larger Bold Font for Products!)
            var items = GetList(ticket, "items");
            if (items != null)
            {
                foreach (var itObj in items)
                {
                    var it = itObj as Dictionary<string, object>;
                    if (it == null) continue;
                    string qtyStr = GetStr(it, "qty");
                    string nameStr = GetStr(it, "name").ToUpperInvariant();
                    string priceStr = GetStr(it, "price");
                    string notesStr = GetStr(it, "notes");

                    if (hasPriceCol || !string.IsNullOrWhiteSpace(priceStr))
                    {
                        float qtyW = 11.0f, priceW = 20.5f, descW = usableW - qtyW - priceW - 2.0f;
                        SizeF szQ = g.MeasureString(qtyStr, fontProdQty, new SizeF(qtyW, 1000f), sfLeft);
                        SizeF szN = g.MeasureString(nameStr, fontProdName, new SizeF(descW, 1000f), sfLeft);
                        SizeF szP = g.MeasureString(priceStr, fontProdPrice, new SizeF(priceW, 1000f), sfRight);
                        float rowH = Math.Max(szQ.Height, Math.Max(szN.Height, szP.Height));

                        if (!measureOnly)
                        {
                            g.DrawString(qtyStr, fontProdQty, brush, new RectangleF(leftX, y, qtyW, rowH + 1f), sfLeft);
                            g.DrawString(nameStr, fontProdName, brush, new RectangleF(leftX + qtyW + 1f, y, descW, rowH + 1f), sfLeft);
                            g.DrawString(priceStr, fontProdPrice, brush, new RectangleF(rightX - priceW, y, priceW, rowH + 1f), sfRight);
                        }
                        y += rowH + 1.1f;
                    }
                    else
                    {
                        float qtyW = 13.0f, descW = usableW - qtyW - 1.5f;
                        SizeF szQ = g.MeasureString(qtyStr, fontProdQty, new SizeF(qtyW, 1000f), sfLeft);
                        SizeF szN = g.MeasureString(nameStr, fontProdName, new SizeF(descW, 1000f), sfLeft);
                        float rowH = Math.Max(szQ.Height, szN.Height);

                        if (!measureOnly)
                        {
                            g.DrawString(qtyStr, fontProdQty, brush, new RectangleF(leftX, y, qtyW, rowH + 1f), sfLeft);
                            g.DrawString(nameStr, fontProdName, brush, new RectangleF(leftX + qtyW + 1.5f, y, descW, rowH + 1f), sfLeft);
                        }
                        y += rowH + 1.1f;
                    }

                    if (!string.IsNullOrWhiteSpace(notesStr))
                    {
                        string fullNote = ">>> NOTA: " + notesStr;
                        float noteX = leftX + 5.0f, noteW = usableW - 5.0f;
                        SizeF szNote = g.MeasureString(fullNote, fontNote, new SizeF(noteW, 1000f), sfLeft);
                        if (!measureOnly) g.DrawString(fullNote, fontNote, brush, new RectangleF(noteX, y, noteW, szNote.Height + 1f), sfLeft);
                        y += szNote.Height + 0.8f;
                    }
                }
                y += 0.8f;
                if (!measureOnly) g.DrawLine(penDash, leftX, y, rightX, y);
                y += 1.8f;
            }

            // 8. Totals
            var totals = GetList(ticket, "totals");
            if (totals != null)
            {
                foreach (var totObj in totals)
                {
                    var tot = totObj as Dictionary<string, object>;
                    if (tot == null) continue;
                    bool isGrand = GetBool(tot, "highlight", false);
                    Font f = isGrand ? fontGrand : fontTotal;
                    if (isGrand)
                    {
                        y += 0.6f;
                        if (!measureOnly) g.DrawLine(penThick, leftX, y, rightX, y);
                        y += 1.2f;
                    }
                    y = DrawPairLine(g, brush, f, sfLeft, sfRight, leftX, usableW, y, GetStr(tot, "label"), GetStr(tot, "value"), measureOnly) + 0.2f;
                }
                y += 1.0f;
            }

            // 9. Extra Lines
            var extraLines = GetList(ticket, "extraLines");
            if (extraLines != null && extraLines.Count > 0)
            {
                if (!measureOnly) g.DrawLine(penDash, leftX, y, rightX, y);
                y += 1.8f;
                foreach (var elObj in extraLines)
                {
                    var el = elObj as Dictionary<string, object>;
                    if (el == null) continue;
                    string centerText = GetStr(el, "center");
                    if (!string.IsNullOrWhiteSpace(centerText))
                    {
                        SizeF sz = g.MeasureString(centerText, fontMeta, new SizeF(usableW, 1000f), sfCenter);
                        if (!measureOnly) g.DrawString(centerText, fontMeta, brush, new RectangleF(leftX, y, usableW, sz.Height + 1f), sfCenter);
                        y += sz.Height + 0.6f;
                    }
                    else
                    {
                        y = DrawPairLine(g, brush, fontMeta, sfLeft, sfRight, leftX, usableW, y, GetStr(el, "left"), GetStr(el, "right"), measureOnly);
                    }
                }
                y += 1.0f;
            }

            // 10. Footer Lines
            var footerLines = GetList(ticket, "footerLines");
            if (footerLines != null && footerLines.Count > 0)
            {
                if (!measureOnly) g.DrawLine(penDash, leftX, y, rightX, y);
                y += 1.8f;
                foreach (var flObj in footerLines)
                {
                    string fl = Convert.ToString(flObj);
                    if (string.IsNullOrWhiteSpace(fl)) continue;
                    SizeF sz = g.MeasureString(fl, fontFooter, new SizeF(usableW, 1000f), sfCenter);
                    if (!measureOnly) g.DrawString(fl, fontFooter, brush, new RectangleF(leftX, y, usableW, sz.Height + 1f), sfCenter);
                    y += sz.Height + 0.6f;
                }
            }

            y += 3.0f;
            return y;
        }
    }

    private static float DrawPairLine(Graphics g, Brush brush, Font font, StringFormat sfLeft, StringFormat sfRight, float leftX, float usableW, float y, string leftText, string rightText, bool measureOnly)
    {
        if (string.IsNullOrWhiteSpace(leftText) && string.IsNullOrWhiteSpace(rightText)) return y;
        if (string.IsNullOrWhiteSpace(rightText))
        {
            SizeF sz = g.MeasureString(leftText, font, new SizeF(usableW, 1000f), sfLeft);
            if (!measureOnly) g.DrawString(leftText, font, brush, new RectangleF(leftX, y, usableW, sz.Height + 1f), sfLeft);
            return y + sz.Height + 0.6f;
        }
        SizeF szR = g.MeasureString(rightText, font, new SizeF(usableW, 1000f), sfRight);
        float leftMaxW = Math.Max(20.0f, usableW - szR.Width - 2.0f);
        SizeF szL = g.MeasureString(leftText, font, new SizeF(leftMaxW, 1000f), sfLeft);
        float rowH = Math.Max(szL.Height, szR.Height);
        if (!measureOnly)
        {
            g.DrawString(leftText, font, brush, new RectangleF(leftX, y, leftMaxW, rowH + 1f), sfLeft);
            g.DrawString(rightText, font, brush, new RectangleF(leftX, y, usableW, rowH + 1f), sfRight);
        }
        return y + rowH + 0.6f;
    }

    private static string GetStr(Dictionary<string, object> dict, string key)
    {
        if (dict == null || !dict.ContainsKey(key) || dict[key] == null) return "";
        return Convert.ToString(dict[key]);
    }

    private static bool GetBool(Dictionary<string, object> dict, string key, bool defVal)
    {
        if (dict == null || !dict.ContainsKey(key) || dict[key] == null) return defVal;
        try { return Convert.ToBoolean(dict[key]); } catch { return defVal; }
    }

    private static IList GetList(Dictionary<string, object> dict, string key)
    {
        if (dict == null || !dict.ContainsKey(key)) return null;
        return dict[key] as IList;
    }

    private static List<string> GetLocalLanIps()
    {
        var wifiIps = new List<string>();
        var otherIps = new List<string>();
        try
        {
            foreach (NetworkInterface ni in NetworkInterface.GetAllNetworkInterfaces())
            {
                if (ni.OperationalStatus != OperationalStatus.Up) continue;
                if (ni.NetworkInterfaceType == NetworkInterfaceType.Loopback || ni.NetworkInterfaceType == NetworkInterfaceType.Tunnel) continue;
                string desc = (ni.Description + " " + ni.Name).ToLowerInvariant();
                if (desc.Contains("virtual") || desc.Contains("vethernet") || desc.Contains("hyper-v") || desc.Contains("vmware")) continue;

                foreach (UnicastIPAddressInformation ip in ni.GetIPProperties().UnicastAddresses)
                {
                    if (ip.Address.AddressFamily != AddressFamily.InterNetwork) continue;
                    string s = ip.Address.ToString();
                    if (s.StartsWith("127.") || s.StartsWith("169.254.")) continue;
                    if (ni.NetworkInterfaceType == NetworkInterfaceType.Wireless80211 || desc.Contains("wi-fi") || desc.Contains("wifi"))
                        wifiIps.Add(s);
                    else
                        otherIps.Add(s);
                }
            }
        }
        catch { }
        var combined = new List<string>();
        combined.AddRange(wifiIps);
        combined.AddRange(otherIps);
        return combined;
    }
}
'@

Add-Type -ReferencedAssemblies @("System.Drawing", "System.Web.Extensions") -TypeDefinition $csharpSource

$server = New-Object SikkiServer($root, $Port, $PrinterName)
$server.Start()
