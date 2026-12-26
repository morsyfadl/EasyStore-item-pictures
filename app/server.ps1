# Item Pictures - shows the window and passes its requests to engine.ps1.
# An installed copy first checks for a newer signed version (update.ps1).
#
# The window is a page served only to this computer (localhost). Every request must carry a
# secret made fresh at each start, so no website and no other computer can use it.

param([switch]$NoUpdate, $StartLock)

$ErrorActionPreference = 'Stop'
$App = $PSScriptRoot
$Version = ([IO.File]::ReadAllText((Join-Path $App 'version.txt'))).Trim()
# A second double click while the program is still opening does nothing
if (-not $StartLock) {
    $first = $false
    $StartLock = New-Object Threading.Mutex($true, 'Local\ItemPicturesOpening', [ref]$first)
    if (-not $first) { exit 0 }
}
function Open-Lock { if ($script:StartLock) { try { $script:StartLock.Dispose() } catch { }; $script:StartLock = $null } }

try { $Host.UI.RawUI.WindowTitle = 'Item Pictures (closes by itself)' } catch { }
Write-Host ''
Write-Host '  Item Pictures is running. This small window closes by itself.'
Write-Host ''

if (-not $NoUpdate) {
    $newer = $null
    try { . (Join-Path $App 'update.ps1'); $newer = Install-Update $App $Version } catch { Write-Host ('  No update: ' + $_.Exception.Message) }
    if ($newer) { & (Join-Path $newer (Join-Path 'app' 'server.ps1')) -NoUpdate -StartLock $StartLock; exit }
}

function Show-Box([string]$text) {
    try { [void](New-Object -ComObject WScript.Shell).Popup($text, 0, 'Item Pictures', 48) } catch { Write-Host $text }
}

try { . (Join-Path $App 'engine.ps1'); . (Join-Path $App 'web.ps1') }
catch { Show-Box ('Item Pictures could not start: ' + $_.Exception.Message); exit 1 }

$LogDir = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'ItemPictures'
function Write-Log([string]$msg) {
    try {
        New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
        [IO.File]::AppendAllText((Join-Path $LogDir 'log.txt'), ('{0}  {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg) + "`r`n", (New-Object Text.UTF8Encoding $true))
    } catch { }
}

# --- start listening ---------------------------------------------------------------
$listener = $null; $port = 0
foreach ($p in 47811..47830) {
    $l = New-Object Net.HttpListener
    $l.Prefixes.Add("http://localhost:$p/")
    try { $l.Start(); $listener = $l; $port = $p; break } catch { try { $l.Close() } catch { } }
}
if (-not $listener) { Show-Box 'Item Pictures could not start. Restart the computer and try again.'; exit 1 }

$rnd = New-Object byte[] 24
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($rnd)
$Token = [BitConverter]::ToString($rnd).Replace('-', '')
$Url = "http://localhost:$port/#$Token"

# The window is Edge (or Chrome) without its menus, using a private profile of its own:
# no translate offers, no extensions, and nothing shared with the person's own browsing.
function Get-WindowProfile {
    $dir = Join-Path $LogDir 'window'
    $pref = Join-Path (Join-Path $dir 'Default') 'Preferences'
    if (-not (Test-Path -LiteralPath $pref)) {
        New-Item -ItemType Directory -Path (Split-Path -Parent $pref) -Force | Out-Null
        [IO.File]::WriteAllText($pref, '{"translate":{"enabled":false},"browser":{"has_seen_welcome_page":true},"credentials_enable_service":false}')
    }
    return $dir
}
function Find-Browser {
    foreach ($exe in @('msedge.exe', 'chrome.exe')) {
        foreach ($hive in @('HKLM:', 'HKCU:')) {
            $k = "$hive\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\$exe"
            $path = $null
            try { $path = (Get-ItemProperty -LiteralPath $k -ErrorAction Stop).'(default)' } catch { }
            if ($path) { $path = $path.Trim('"') }
            if ($path -and (Test-Path -LiteralPath $path)) { return $path }
        }
    }
    return ''
}
$Plain = @('--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-background-mode', '--disable-features=Translate,msEdgeTranslate')
function Open-Window {
    $extra = @("--app=$Url", '--window-size=1280,860') + $Plain
    try { $extra += '--user-data-dir="' + (Get-WindowProfile) + '"' } catch { }
    $path = Find-Browser
    if ($path) { Start-Process -FilePath $path -ArgumentList $extra } else { Start-Process $Url }
}
# Google Images in an ordinary browser window with a profile of its own, apart from the program's window.
# The address is fixed here; only the search words come from the page. The next search opens as a tab in the same window.
function Get-GoogleUrl([string]$words) { return 'https://www.google.com/search?udm=2&q=' + [Uri]::EscapeDataString((Limit $words.Trim() 200)) }
function Open-Google([string]$words) {
    $u = Get-GoogleUrl $words
    $path = Find-Browser
    if ($path) { Start-Process -FilePath $path -ArgumentList (@('--window-size=1000,860') + $Plain + @(('--user-data-dir="' + (Join-Path $LogDir 'google') + '"'), $u)) } else { Start-Process $u }
}

# --- small helpers --------------------------------------------------------------------
$Static = @{
    '/'                      = @('page.html', 'text/html; charset=utf-8')
    '/icon.ico'              = @('icon.ico', 'image/x-icon')
    '/app.js'                = @('app.js', 'text/javascript; charset=utf-8')
    '/fonts/arabic-400.woff2' = @('fonts\arabic-400.woff2', 'font/woff2')
    '/fonts/arabic-700.woff2' = @('fonts\arabic-700.woff2', 'font/woff2')
    '/fonts/latin-400.woff2'  = @('fonts\latin-400.woff2', 'font/woff2')
    '/fonts/latin-700.woff2'  = @('fonts\latin-700.woff2', 'font/woff2')
}
function Send($res, [int]$status, [string]$type, [byte[]]$body) {
    $res.StatusCode = $status
    $res.ContentType = $type
    $res.Headers['Cache-Control'] = 'no-store'
    $res.Headers['X-Content-Type-Options'] = 'nosniff'
    $res.Headers['Referrer-Policy'] = 'no-referrer'
    $res.Headers['Content-Security-Policy'] = "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self' blob: data: https://*.gstatic.com; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
    $res.ContentLength64 = $body.Length
    if ($body.Length) { $res.OutputStream.Write($body, 0, $body.Length) }
    $res.Close()
}
function Send-Json($res, [string]$json) { Send $res 200 'application/json; charset=utf-8' ([Text.Encoding]::UTF8.GetBytes($json)) }

function ConvertTo-JsonText([string]$s) {
    if ($s -notmatch '["\\\x00-\x1f\u2028\u2029\ud800-\udfff]') { return '"' + $s + '"' }
    $b = New-Object Text.StringBuilder
    [void]$b.Append('"')
    foreach ($c in $s.ToCharArray()) {
        $n = [int]$c
        if ($n -eq 34 -or $n -eq 92) { [void]$b.Append('\').Append($c) }
        elseif ($n -lt 32 -or $n -eq 0x2028 -or $n -eq 0x2029 -or ($n -ge 0xD800 -and $n -le 0xDFFF)) { [void]$b.Append('\u').Append($n.ToString('x4')) }
        else { [void]$b.Append($c) }
    }
    [void]$b.Append('"')
    return $b.ToString()
}

# reads ?a=b from the raw address, always as UTF-8 (Arabic names and file names)
function Read-Query([string]$raw) {
    $q = @{}
    $i = $raw.IndexOf('?')
    if ($i -ge 0) {
        foreach ($pair in $raw.Substring($i + 1).Split('&')) {
            $kv = $pair.Split([char[]]'=', 2)
            if ($kv.Count -eq 2) { $q[$kv[0]] = [Uri]::UnescapeDataString($kv[1].Replace('+', ' ')) }
        }
    }
    return $q
}

function Read-Body($req, [int]$max) {
    if ($req.ContentLength64 -lt 1 -or $req.ContentLength64 -gt $max) { Stop-With 'bad_picture' }
    $buf = New-Object byte[] ([int]$req.ContentLength64)
    $at = 0
    while ($at -lt $buf.Length) {
        $n = $req.InputStream.Read($buf, $at, $buf.Length - $at)
        if ($n -le 0) { Stop-With 'bad_picture' }
        $at += $n
    }
    return ,$buf
}

# --- what the window can ask for ----------------------------------------------------------
function Invoke-Api([string]$name, $req, $res) {
    $q = Read-Query $req.RawUrl
    switch ($name) {
        'items' {
            $cn = Get-Db
            $full = [int](Read-Value $cn 'can_stock' $null $null) -eq 1
            $search = 'false'; if (Get-Setting 'image_search_key') { $search = 'true' }
            $shop = 'false'; if (Get-Setting 'shop_url') { $shop = 'true' }
            $t = Read-Table $cn $(if ($full) { 'items_full' } else { 'items' }) $null
            $inv = [Globalization.CultureInfo]::InvariantCulture
            $b = New-Object Text.StringBuilder
            [void]$b.Append('{"version":').Append((ConvertTo-JsonText $Version)).Append(',"stock":').Append($(if ($full) { 'true' } else { 'false' })).Append(',"search":').Append($search).Append(',"shop":').Append($shop).Append(',"items":[')
            $sep = ''
            foreach ($r in $t.Rows) {
                [void]$b.Append($sep).Append('[').Append([int]$r['ID']).Append(',').Append((ConvertTo-JsonText ([string]$r['Code']))).Append(',').Append((ConvertTo-JsonText ([string]$r['Name']))).Append(',').Append([int]$r['Active']).Append(',').Append([int]$r['HasPic'])
                if ($full) { [void]$b.Append(',').Append(([double]$r['Stock']).ToString($inv)).Append(',').Append(([double]$r['Price']).ToString($inv)) }
                [void]$b.Append(']')
                $sep = ','
            }
            [void]$b.Append(']}')
            Send-Json $res $b.ToString()
        }
        'recent' {
            $t = Read-Table (Get-Db) 'recent' $null
            $rows = @(foreach ($r in $t.Rows) { '[{0},{1},{2}]' -f [int]$r['ItemID'], [int]$r['Age'], (ConvertTo-JsonText ([string]$r['PcUser'])) })
            Send-Json $res ('{"recent":[' + ($rows -join ',') + ']}')
        }
        'picture' {
            $v = Read-Value (Get-Db) 'picture' @{ '@id' = [int]$q['item'] } $null
            if ($v -is [byte[]]) { Send $res 200 'image/jpeg' $v } else { Stop-With 'not_ours' }
        }
        'add' {
            if (-not ([string]$q['who']).Trim()) { Stop-With 'no_name' }
            [byte[]]$pic = Read-Body $req 1500000
            Add-Picture ([int]$q['item']) ([string]$q['code']) ([string]$q['file']) ([string]$q['who']) $pic
            Write-Log ('ADD   item {0}  {1}  {2}  {3} bytes  by {4}' -f $q['item'], $q['code'], $q['file'], $pic.Length, $q['who'])
            Send-Json $res '{"ok":true}'
        }
        'remove' {
            if (-not ([string]$q['who']).Trim()) { Stop-With 'no_name' }
            $code = Remove-Picture ([int]$q['item']) ([string]$q['who'])
            Write-Log ('UNDO  item {0}  {1}  by {2}' -f $q['item'], $code, $q['who'])
            Send-Json $res '{"ok":true}'
        }
        'people' {
            $t = Read-Table (Get-Db) 'people' $null
            $rows = @(foreach ($r in $t.Rows) { '[{0},{1},{2}]' -f (ConvertTo-JsonText ([string]$r['PcUser'])), [int]$r['Total'], [int]$r['Week'] })
            Send-Json $res ('{"people":[' + ($rows -join ',') + ']}')
        }
        'shop'   { Send $res 200 'application/json; charset=utf-8' (Get-ShopPage ([int]$q['page'])) }
        'search' { Send $res 200 'application/json; charset=utf-8' (Find-WebPictures ([string]$q['q'])) }
        'google' { Open-Google ([string]$q['q']); Send-Json $res '{"ok":true}' }
        'fetch'  { $w = Get-WebPicture ([string]$q['url']); Send $res 200 $w.type $w.bytes }
        'repo' { Start-Process 'https://github.com/morsyfadl/EasyStore-item-pictures'; Send-Json $res '{"ok":true}' }   # this one address only
        'ping' { Send-Json $res '{"ok":true}' }
        'bye'  { $script:Bye = Get-Date; Send-Json $res '{"ok":true}' }
        default { Send $res 404 'text/plain' (New-Object byte[] 0) }
    }
}

function Invoke-Request($ctx) {
    $req = $ctx.Request; $res = $ctx.Response
    try {
        $path = $req.RawUrl.Split('?')[0]
        if ($req.Headers['Host'] -ne "localhost:$port") { Send $res 403 'text/plain' (New-Object byte[] 0); return }
        if ($path.StartsWith('/api/')) {
            if ($req.HttpMethod -ne 'POST' -or $req.Headers['X-Token'] -cne $Token) { Send $res 403 'text/plain' (New-Object byte[] 0); return }
            $script:LastSeen = Get-Date; $script:Bye = $null; $script:Opened = $true; Open-Lock
            Invoke-Api $path.Substring(5) $req $res
            return
        }
        if ($req.HttpMethod -eq 'GET' -and $Static.ContainsKey($path)) {
            $s = $Static[$path]
            Send $res 200 $s[1] ([IO.File]::ReadAllBytes((Join-Path $App $s[0].Replace('\', [string][IO.Path]::DirectorySeparatorChar))))
            return
        }
        Send $res 404 'text/plain' (New-Object byte[] 0)
    } catch {
        $e = Get-RootError $_.Exception
        $code = 'other'; $detail = $e.Message
        if ($e.Message.StartsWith('code:')) { $code = $e.Message.Substring(5); $detail = '' }
        else { Close-Db }   # start the next request on a fresh, rechecked connection
        Write-Log ('ERROR {0}  {1}  {2}' -f $req.RawUrl.Split('?')[0], $code, $detail)
        try { Send-Json $res ('{"error":' + (ConvertTo-JsonText $code) + ',"detail":' + (ConvertTo-JsonText $detail) + '}') } catch { try { $res.Abort() } catch { } }
    }
}

# --- run until the window is closed ---------------------------------------------------------
$LastSeen = Get-Date; $Bye = $null; $Opened = $false; $tick = Get-Date
Write-Log "START $Version on port $port"
Open-Window
try {
    while ($true) {
        $wait = $listener.BeginGetContext($null, $null)
        while (-not $wait.AsyncWaitHandle.WaitOne(1000)) {
            $now = Get-Date
            if (($now - $tick).TotalSeconds -gt 30) { $LastSeen = $now }   # the computer was asleep
            $tick = $now
            if ($Bye -and ($now - $Bye).TotalSeconds -gt 6) { return }
            $limit = 600; if (-not $Opened) { $limit = 180 }
            if (($now - $LastSeen).TotalSeconds -gt $limit) { return }
        }
        $tick = Get-Date
        Invoke-Request $listener.EndGetContext($wait)
    }
} finally {
    Close-Db
    try { $listener.Close() } catch { }
    Write-Log 'STOP'
}
