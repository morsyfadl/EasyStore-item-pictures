# Owner only: checks the program for secrets, packs it and signs it.
#
# The private key is made on the first run and stays on this computer, encrypted for this
# Windows user. It is never written into the project folder.
#
# With -Publish (PUBLISH.bat) it also sends the signed files to GitHub. The Releases page and
# every installed copy follow from that by themselves.
param([switch]$Publish)
$ErrorActionPreference = 'Stop'
$Repo = Split-Path -Parent $PSScriptRoot
$App = Join-Path $Repo 'app'
$Release = Join-Path $Repo 'release'
$KeyDir = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'ItemPicturesKey'
$KeyFile = Join-Path $KeyDir 'key.txt'
$PublicFile = Join-Path $App 'update-key.xml'
. (Join-Path $App 'engine.ps1')
. (Join-Path $App 'update.ps1')

function Protect-Text([string]$s) { return ConvertFrom-SecureString (ConvertTo-SecureString $s -AsPlainText -Force) }
function Unprotect-Text([string]$s) { return (New-Object Net.NetworkCredential('', (ConvertTo-SecureString $s))).Password }

# --- 1. nothing secret may be published -------------------------------------------------
# Compares every file with the real EasyStore login on this computer. Values are never shown.
function Assert-NoSecrets {
    $b = New-Object Data.SqlClient.SqlConnectionStringBuilder (Find-ConnectionString)
    $server = [string]$b['Data Source']
    $secrets = [ordered]@{ 'server address' = $server; 'server name without port' = ($server -split '[,\\:]')[0]; 'database name' = [string]$b['Initial Catalog']; 'user name' = [string]$b['User ID']; 'password' = [string]$b['Password'] }
    $files = @(Get-ChildItem -LiteralPath $Repo -Recurse -File -Force | Where-Object { $_.FullName -notmatch '[\\/]\.git[\\/]' -and $_.FullName -notmatch '[\\/]release[\\/]' })
    $texts = @{}
    foreach ($f in $files) {
        $raw = [IO.File]::ReadAllBytes($f.FullName)
        $texts[$f.FullName] = [Text.Encoding]::UTF8.GetString($raw) + "`n" + [Text.Encoding]::Unicode.GetString($raw)
    }
    $bad = 0
    foreach ($k in $secrets.Keys) {
        $v = $secrets[$k]
        if (-not $v) { Write-Host "  $k : not in EasyStore's login"; continue }
        if ($v.Length -lt 4) { Write-Host "  $k : too short to check reliably. Tell Claude."; $bad++; continue }
        $hit = @($texts.Keys | Where-Object { $texts[$_].IndexOf($v, [StringComparison]::OrdinalIgnoreCase) -ge 0 })
        if ($hit.Count) { $bad++; foreach ($h in $hit) { Write-Host ("  {0} : FOUND in {1}" -f $k, $h.Substring($Repo.Length + 1)) } }
        else { Write-Host "  $k : not in any file" }
    }
    foreach ($h in @($texts.Keys | Where-Object { $texts[$_] -match '(?i)<D>[^<]+</D>|BEGIN [A-Z ]*PRIVATE' -and $_ -notlike '*sign.ps1' })) { $bad++; Write-Host ('  private key : FOUND in ' + $h.Substring($Repo.Length + 1)) }
    Write-Host ("  {0} files checked." -f $files.Count)
    if ($bad) { throw 'Something secret, or something that could not be checked, was found. Nothing was signed.' }
}

# --- 2. the key -----------------------------------------------------------------------------
function Get-Key {
    $rsa = New-Object Security.Cryptography.RSACryptoServiceProvider 3072
    $rsa.PersistKeyInCsp = $false
    if (Test-Path -LiteralPath $KeyFile) { $rsa.FromXmlString((Unprotect-Text ([IO.File]::ReadAllText($KeyFile)).Trim())) }
    else {
        if (Test-Path -LiteralPath $PublicFile) { throw 'This computer does not have the signing key. Use the computer that signed the earlier versions.' }
        New-Item -ItemType Directory -Path $KeyDir -Force | Out-Null
        [IO.File]::WriteAllText($KeyFile, (Protect-Text $rsa.ToXmlString($true)))
        Write-Host '  A new signing key was made. It stays on this computer.'
    }
    $public = $rsa.ToXmlString($false)
    if (Test-Path -LiteralPath $PublicFile) {
        if (([IO.File]::ReadAllText($PublicFile)).Trim() -cne $public) { throw 'The signing key on this computer is not the one the program expects.' }
    } else { [IO.File]::WriteAllText($PublicFile, $public) }
    return $rsa
}

# --- 3. pack -----------------------------------------------------------------------------------
function New-Package([string]$zipPath) {
    Add-Type -AssemblyName System.IO.Compression
    $mem = New-Object IO.MemoryStream
    $za = New-Object IO.Compression.ZipArchive($mem, [IO.Compression.ZipArchiveMode]::Create, $true)
    $list = @(Get-Item -LiteralPath (Join-Path $Repo 'Install.bat')) + @(Get-ChildItem -LiteralPath $App -Recurse -File) + @(Get-ChildItem -LiteralPath (Join-Path $Repo 'setup') -Recurse -File)
    foreach ($f in $list) {
        $e = $za.CreateEntry($f.FullName.Substring($Repo.Length + 1).Replace('\', '/'), [IO.Compression.CompressionLevel]::Optimal)
        $s = $e.Open(); $b = [IO.File]::ReadAllBytes($f.FullName); $s.Write($b, 0, $b.Length); $s.Dispose()
    }
    $za.Dispose()
    [IO.File]::WriteAllBytes($zipPath, $mem.ToArray())
}

try {
    $v = ([IO.File]::ReadAllText((Join-Path $App 'version.txt'))).Trim()
    if ($v -notmatch '^\d+\.\d+\.\d+$') { throw 'app\version.txt is not a version number' }
    Write-Host ''
    Write-Host "  Item Pictures $v"
    Write-Host ''
    if ($Publish) {
        $old = ''
        try { $old = [string]([IO.File]::ReadAllText((Join-Path $Release 'latest.json')) | ConvertFrom-Json).version } catch { }
        if ($old -and [version]$v -le [version]$old) { Write-Host "  Version $old is already published. Nothing new to do."; exit 0 }
        if (& git -C $Repo status --porcelain) { throw 'files in this folder were changed by hand' }
        Write-Host "  Published now: $old.  New: $v.  What changed:"
        & git -C $Repo log --no-merges --format='    - %s' '-15' HEAD -- app setup tools | Out-Host
        Write-Host ''
        if ((Read-Host '  Publish this to everyone? Type YES') -ne 'YES') { Write-Host '  Cancelled.'; exit 0 }
        Write-Host ''
    }
    Write-Host '  Looking for EasyStore''s real login in the files:'
    Assert-NoSecrets
    Write-Host ''
    $rsa = Get-Key
    New-Item -ItemType Directory -Path $Release -Force | Out-Null
    $file = "ItemPictures-$v.zip"
    $zip = Join-Path $Release $file
    New-Package $zip
    $sha = Get-FileSha ([IO.File]::ReadAllBytes($zip))
    $text = Get-SignedText $v $file $sha
    $sig = [Convert]::ToBase64String($rsa.SignData([Text.Encoding]::UTF8.GetBytes($text), 'SHA256'))
    if (-not (Test-Signature ([IO.File]::ReadAllText($PublicFile)) $text $sig)) { throw 'the signature did not check out' }
    [IO.File]::WriteAllText((Join-Path $Release 'latest.json'), ('{{"version":"{0}","file":"{1}","sha256":"{2}","signature":"{3}"}}' -f $v, $file, $sha, $sig))
    # the single-file installer: the small program with the signed zip added at its end
    $setup = "EasyStore Item Pictures Setup $v.exe"
    Get-ChildItem -LiteralPath $Release -File | Where-Object { $_.Name -match '^EasyStore Item Pictures Setup.*\.exe$|^ItemPictures-[\d.]+\.zip$' -and $_.Name -ne $setup -and $_.Name -ne $file } | Remove-Item -Force   # older packages
    $stub = [IO.File]::ReadAllBytes((Join-Path (Join-Path $Repo 'setup') 'Item Pictures.exe'))
    $body = [IO.File]::ReadAllBytes($zip)
    $out = [IO.File]::Create((Join-Path $Release $setup))
    try { foreach ($part in @($stub, $body, [BitConverter]::GetBytes([long]$body.Length), [Text.Encoding]::ASCII.GetBytes('ITEMPICTURES-ZIP'))) { $out.Write($part, 0, $part.Length) } } finally { $out.Dispose() }
    Write-Host ''
    if (-not $Publish) {
        Write-Host "  SIGNED OK. Version $v is ready. Nothing was uploaded."
        Write-Host '  Tell Claude it is signed.'
        exit 0
    }
    & git -C $Repo add --all release
    & git -C $Repo -c user.name=morsyfadl -c user.email=35445029+morsyfadl@users.noreply.github.com commit --quiet -m "Release $v"
    if ($LASTEXITCODE -ne 0) { throw 'git could not save the release' }
    & git -C $Repo push --quiet origin main
    if ($LASTEXITCODE -ne 0) { throw 'signed, but GitHub refused the upload. Run this again; if it repeats, tell Claude.' }
    Write-Host "  PUBLISHED $v. Wait 2 minutes, then open the program: it updates itself."
    Write-Host '  The Releases page follows in about a minute.'
} catch {
    Write-Host ''
    Write-Host ('  STOPPED: ' + $_.Exception.Message)
    Write-Host '  Tell Claude it stopped.'
}
