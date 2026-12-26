# Item Pictures - updates
#
# At every start an installed copy asks GitHub for the newest version number. A new version is
# used only if its signature was made with the owner's private key, which never leaves the
# owner's computer. Being able to change the files on GitHub is not enough to update anyone.
# If anything is wrong, or there is no internet, the installed version simply starts.

$UpdateBase = 'https://raw.githubusercontent.com/morsyfadl/EasyStore-item-pictures/main/release/'
# The same latest.json, asked in the way GitHub refreshes sooner (1 minute, not 5). It answers a limited number
# of times an hour, so the address above is used when it does not.
$UpdateNow = 'https://api.github.com/repos/morsyfadl/EasyStore-item-pictures/contents/release/latest.json'

# exactly this text is signed
function Get-SignedText([string]$version, [string]$file, [string]$sha256) { return "item-pictures`n$version`n$file`n$sha256" }

function Test-Signature([string]$keyXml, [string]$text, [string]$signature) {
    $rsa = New-Object Security.Cryptography.RSACryptoServiceProvider
    try {
        $rsa.PersistKeyInCsp = $false
        $rsa.FromXmlString($keyXml)
        return $rsa.VerifyData([Text.Encoding]::UTF8.GetBytes($text), 'SHA256', [Convert]::FromBase64String($signature))
    } finally { $rsa.Dispose() }
}

function Get-WebBytes([string]$url, [int]$max, [int]$timeout) {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $q = [Net.WebRequest]::Create($url)
    $q.Timeout = $timeout; $q.ReadWriteTimeout = $timeout
    $q.AllowAutoRedirect = $false; $q.UserAgent = 'ItemPictures'
    if ($url -ceq $UpdateNow) { $q.Accept = 'application/vnd.github.raw+json' }
    $a = $q.GetResponse()
    try {
        if ([int]$a.StatusCode -ne 200) { throw 'the update page did not answer' }
        $in = $a.GetResponseStream(); $out = New-Object IO.MemoryStream; $buf = New-Object byte[] 65536
        while (($n = $in.Read($buf, 0, $buf.Length)) -gt 0) {
            $out.Write($buf, 0, $n)
            if ($out.Length -gt $max) { throw 'the update is larger than expected' }
        }
        return ,$out.ToArray()
    } finally { $a.Close() }
}

function Get-FileSha([byte[]]$b) { return [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($b)).Replace('-', '') }

# Returns the folder of a newer version, ready to run, or nothing
function Install-Update([string]$app, [string]$version) {
    $here = Split-Path -Parent $app                       # ...\ItemPictures\versions\1.1.0
    $versions = Split-Path -Parent $here
    $root = Split-Path -Parent $versions
    if ((Split-Path -Leaf $versions) -ne 'versions' -or -not (Test-Path -LiteralPath (Join-Path $root 'current.txt'))) { return }   # not an installed copy
    $keyFile = Join-Path $app 'update-key.xml'
    if (-not (Test-Path -LiteralPath $keyFile)) { return }

    $raw = $null
    try { $raw = Get-WebBytes $UpdateNow 4096 3000 } catch { $raw = Get-WebBytes ($UpdateBase + 'latest.json') 4096 4000 }
    $info = [Text.Encoding]::UTF8.GetString($raw) | ConvertFrom-Json
    $new = [string]$info.version; $file = [string]$info.file; $sha = [string]$info.sha256
    if ($new -notmatch '^\d{1,4}\.\d{1,4}\.\d{1,4}$' -or $file -cne "ItemPictures-$new.zip" -or $sha -notmatch '^[0-9A-F]{64}$') { throw 'the update information is not valid' }
    if ([version]$new -le [version]$version) { return }   # never goes back to an older version
    if (-not (Test-Signature ([IO.File]::ReadAllText($keyFile)) (Get-SignedText $new $file $sha) ([string]$info.signature))) { throw 'the update is not signed by the owner' }

    $target = Join-Path $versions $new
    if (-not (Test-Path -LiteralPath $target)) {
        Write-Host "  Updating to version $new ..."
        $zip = Get-WebBytes ($UpdateBase + $file) 10000000 30000
        if ((Get-FileSha $zip) -cne $sha) { throw 'the update file is damaged' }
        $temp = Join-Path $versions ('new-' + [Guid]::NewGuid().ToString('N'))
        Expand-Package $zip $temp
        if (([IO.File]::ReadAllText((Join-Path $temp (Join-Path 'app' 'version.txt')))).Trim() -cne $new) { throw 'the update is not what it says it is' }
        [IO.Directory]::Move($temp, $target)
    }
    [IO.File]::WriteAllText((Join-Path $root 'current.txt'), $new)
    return $target
}

function Expand-Package([byte[]]$zip, [string]$to) {
    Add-Type -AssemblyName System.IO.Compression
    $za = New-Object IO.Compression.ZipArchive((New-Object IO.MemoryStream(,$zip)), [IO.Compression.ZipArchiveMode]::Read)
    try {
        foreach ($e in $za.Entries) {
            if ($e.FullName -notmatch '^[A-Za-z0-9][A-Za-z0-9 ._-]*(/[A-Za-z0-9][A-Za-z0-9 ._-]*){0,3}$') { throw 'the update contains an unexpected file' }
            $path = $to
            foreach ($part in $e.FullName.Split('/')) { $path = Join-Path $path $part }
            New-Item -ItemType Directory -Path (Split-Path -Parent $path) -Force | Out-Null
            $in = $e.Open(); $out = [IO.File]::Create($path)
            try { $in.CopyTo($out) } finally { $out.Dispose(); $in.Dispose() }
        }
    } finally { $za.Dispose() }
}
