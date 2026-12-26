# Item Pictures - pictures from the internet: the shop website, image search, and one picture by its address
#
# Only addresses on the public internet are opened. Anything on this computer or the shop's own
# network is refused, also when a website redirects there.

$SearchPage = 'https://google.serper.dev/images'

function Test-PublicAddress([Net.IPAddress]$ip) {
    if ($ip.IsIPv4MappedToIPv6) { $ip = $ip.MapToIPv4() }
    if ([Net.IPAddress]::IsLoopback($ip)) { return $false }
    $b = $ip.GetAddressBytes()
    if ($b.Length -eq 4) {
        if ($b[0] -eq 0 -or $b[0] -eq 10 -or $b[0] -eq 127 -or $b[0] -ge 224) { return $false }
        if ($b[0] -eq 172 -and $b[1] -ge 16 -and $b[1] -le 31) { return $false }
        if ($b[0] -eq 192 -and $b[1] -eq 168) { return $false }
        if ($b[0] -eq 169 -and $b[1] -eq 254) { return $false }
        if ($b[0] -eq 100 -and $b[1] -ge 64 -and $b[1] -le 127) { return $false }
        return $true
    }
    if ($ip.IsIPv6LinkLocal -or $ip.IsIPv6SiteLocal -or $ip.IsIPv6Multicast) { return $false }
    if (($b[0] -band 0xFE) -eq 0xFC) { return $false }
    foreach ($x in $b[0..14]) { if ($x -ne 0) { return $true } }
    return $false
}

function Assert-PublicUrl([Uri]$u) {
    if (-not $u.IsAbsoluteUri -or @('http', 'https') -notcontains $u.Scheme -or -not $u.IsDefaultPort -or $u.UserInfo) { Stop-With 'web_refused' }
    $ips = @()
    try { $ips = @([Net.Dns]::GetHostAddresses($u.DnsSafeHost)) } catch { Stop-With 'web_failed' }
    if ($ips.Count -eq 0) { Stop-With 'web_failed' }
    foreach ($ip in $ips) { if (-not (Test-PublicAddress $ip)) { Stop-With 'web_refused' } }
}

# Returns @{ type; bytes }
function Get-Web([string]$url, [int]$max, [string]$post, [hashtable]$headers) {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $u = $null
    if (-not [Uri]::TryCreate($url, [UriKind]::Absolute, [ref]$u)) { Stop-With 'web_refused' }
    for ($hop = 0; $hop -lt 4; $hop++) {
        Assert-PublicUrl $u
        $q = [Net.WebRequest]::Create($u)
        $q.Timeout = 15000; $q.ReadWriteTimeout = 15000
        $q.AllowAutoRedirect = $false
        $q.UserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ItemPictures'
        $q.Accept = '*/*'
        if ($headers) { foreach ($h in $headers.GetEnumerator()) { $q.Headers[$h.Key] = $h.Value } }
        $a = $null
        try {
            if ($post) {
                $q.Method = 'POST'; $q.ContentType = 'application/json'
                $body = [Text.Encoding]::UTF8.GetBytes($post)
                $q.ContentLength = $body.Length
                $s = $q.GetRequestStream(); $s.Write($body, 0, $body.Length); $s.Close()
            }
            $a = $q.GetResponse()
        } catch { Stop-With 'web_failed' }
        try {
            $code = [int]$a.StatusCode
            if ($code -ge 300 -and $code -lt 400) {
                if ($post) { Stop-With 'web_failed' }
                $next = $null
                if (-not [Uri]::TryCreate($u, [string]$a.Headers['Location'], [ref]$next)) { Stop-With 'web_failed' }
                $u = $next
                continue
            }
            $in = $a.GetResponseStream(); $out = New-Object IO.MemoryStream; $buf = New-Object byte[] 65536
            while (($n = $in.Read($buf, 0, $buf.Length)) -gt 0) {
                $out.Write($buf, 0, $n)
                if ($out.Length -gt $max) { Stop-With 'web_failed' }
            }
            return @{ type = [string]$a.ContentType; bytes = $out.ToArray() }
        } finally { $a.Close() }
    }
    Stop-With 'web_failed'
}

function Get-WebPicture([string]$url) {
    $r = Get-Web $url 15000000 '' $null
    $type = $r.type.Split(';')[0].Trim().ToLowerInvariant()
    if ($type -notmatch '^image/(jpeg|jpg|png|webp|gif|bmp|avif)$') { Stop-With 'web_failed' }
    return @{ type = $type; bytes = $r.bytes }
}
function Get-ShopPage([int]$page) {
    if ($page -lt 1 -or $page -gt 40) { Stop-With 'web_refused' }
    $shop = (Get-Setting 'shop_url').TrimEnd('/')
    if (-not $shop) { Stop-With 'no_shop' }
    return (Get-Web ($shop + '/wp-json/wc/store/v1/products?per_page=100&page=' + $page) 6000000 '' $null).bytes   # WooCommerce's public list
}
function Find-WebPictures([string]$words) {
    $key = Get-Setting 'image_search_key'
    if (-not $key) { Stop-With 'no_search' }
    return (Get-Web $SearchPage 3000000 ('{"q":' + (ConvertTo-JsonText (Limit $words 200)) + ',"num":30}') @{ 'X-API-KEY' = $key }).bytes
}
