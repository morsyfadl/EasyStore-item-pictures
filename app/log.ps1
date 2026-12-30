# Item Pictures - the log of who added or took off which picture. It is kept outside EasyStore.
#
# There is no password here. The program proves that it runs on a computer with EasyStore: it makes
# a key out of the EasyStore login on this computer (one way: the login cannot be found from it) and
# the log service knows that key's fingerprint. The key opens this log and nothing else.
# The address and the key below are public ones: every visitor's browser gets the same two.

$LogUrl = 'https://rwyglvygcwpowxjktmor.supabase.co/rest/v1/rpc/item_pictures_'
$LogApp = 'sb_publishable_TIqCWT0VtRcqZov1UN_oPw__r0uV0fn'
$LogKey = ''
$LogOpen = $null

function Get-LogKey {
    if (-not $script:LogKey) {
        $b = New-Object Data.SqlClient.SqlConnectionStringBuilder (Find-ConnectionString)
        $text = ([string]$b['User ID']).ToLowerInvariant() + "`n" + [string]$b['Password']
        $k = New-Object Security.Cryptography.Rfc2898DeriveBytes($text, [Text.Encoding]::UTF8.GetBytes('ItemPictures log 1'), 200000)
        try { $script:LogKey = [BitConverter]::ToString($k.GetBytes(20)).Replace('-', '') } finally { $k.Dispose() }
    }
    return $script:LogKey
}

# Returns the answer as JSON text
function Invoke-Log([string]$name, [hashtable]$body) {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    [Net.ServicePointManager]::Expect100Continue = $false
    $all = @{ p_key = (Get-LogKey) }
    if ($body) { foreach ($k in $body.Keys) { $all[$k] = $body[$k] } }
    $bytes = [Text.Encoding]::UTF8.GetBytes((ConvertTo-Json $all -Compress -Depth 4))
    $a = $null
    try {
        $q = [Net.WebRequest]::Create($LogUrl + $name)
        $q.Method = 'POST'; $q.Timeout = 10000; $q.ReadWriteTimeout = 10000; $q.AllowAutoRedirect = $false
        $q.ContentType = 'application/json; charset=utf-8'; $q.Headers['apikey'] = $LogApp
        $q.ContentLength = $bytes.Length
        $s = $q.GetRequestStream(); try { $s.Write($bytes, 0, $bytes.Length) } finally { $s.Close() }
        $a = $q.GetResponse()
        $r = New-Object IO.StreamReader($a.GetResponseStream(), [Text.Encoding]::UTF8)
        return $r.ReadToEnd()
    } catch {
        $e = $_.Exception; $status = 0
        while ($e) { if ($e -is [Net.WebException] -and $e.Response) { $status = [int]$e.Response.StatusCode; $e.Response.Close(); break }; $e = $e.InnerException }
        if ($status -ge 400 -and $status -lt 500) { Stop-With 'log_refused' }
        Stop-With 'no_log'
    } finally { if ($a) { $a.Close() } }
}

# The company website's address, or nothing. Without the log the items can still be looked at.
function Get-ShopUrl {
    if (-not $script:LogOpen) { try { $script:LogOpen = (Invoke-Log 'open' $null) | ConvertFrom-Json } catch { return '' } }
    return ([string]$script:LogOpen.shop_url).Trim()
}

# A line is written before EasyStore is changed and closed after it
function Start-LogLine([string]$action, [int]$id, [string]$code, [string]$file, [int]$bytes, [string]$sha, [string]$who) {
    $line = [Guid]::NewGuid().ToString()
    [void](Invoke-Log 'start' @{ p_id = $line; p_action = $action; p_item = $id; p_code = $code; p_file = $file; p_bytes = $bytes; p_sha = $sha; p_who = $who })
    return $line
}
# If this cannot be sent, the line stays open and Close-OldLines finds out later what happened
function Stop-LogLine([string]$line, [bool]$ok) {
    foreach ($try in 1..2) { try { [void](Invoke-Log 'finish' @{ p_id = $line; p_ok = $ok }); return } catch { } }
}

# Lines that were never closed: EasyStore itself tells whether that picture is there
function Close-OldLines {
    if (-not $script:LogOpen) { return }
    $open = @($script:LogOpen.unsettled); $script:LogOpen.unsettled = @()
    foreach ($l in $open) {
        if (-not $l) { continue }
        $v = Read-Value (Get-Db) 'picture' @{ '@id' = [int]$l.item } $null
        $there = ($v -is [byte[]]) -and ((Get-Sha $v) -ceq [string]$l.sha)
        Stop-LogLine ([string]$l.id) $(if ($l.action -eq 'add') { $there } else { -not $there })
    }
}
