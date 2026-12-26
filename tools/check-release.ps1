# Used by the "Publish release" action: stops unless release/ holds exactly what the owner signed
$ErrorActionPreference = 'Stop'
$Repo = Split-Path -Parent $PSScriptRoot
. (Join-Path $Repo 'app/update.ps1')
$rel = Join-Path $Repo 'release'
$i = [IO.File]::ReadAllText((Join-Path $rel 'latest.json')) | ConvertFrom-Json
$v = [string]$i.version
if ($v -notmatch '^\d{1,4}\.\d{1,4}\.\d{1,4}$' -or $i.file -cne "ItemPictures-$v.zip") { throw 'latest.json is not valid' }
$zip = [IO.File]::ReadAllBytes((Join-Path $rel $i.file))
if ((Get-FileSha $zip) -cne $i.sha256) { throw 'the zip is not the signed one' }
if (-not (Test-Signature ([IO.File]::ReadAllText((Join-Path $Repo 'app/update-key.xml'))) (Get-SignedText $v $i.file $i.sha256) $i.signature)) { throw 'the signature is not the owner''s' }

# the installer must be the known small program with that same zip at its end
$exe = [IO.File]::ReadAllBytes((Join-Path $rel "EasyStore Item Pictures Setup $v.exe"))
$tail = $exe.Length - 24
$size = [BitConverter]::ToInt64($exe, $tail)
if ([Text.Encoding]::ASCII.GetString($exe, $tail + 8, 16) -cne 'ITEMPICTURES-ZIP' -or $size -ne $zip.Length) { throw 'the installer is not valid' }
if ((Get-FileSha ([byte[]]$exe[($tail - $size)..($tail - 1)])) -cne $i.sha256) { throw 'the installer holds a different zip' }
Add-Type -AssemblyName System.IO.Compression
$za = New-Object IO.Compression.ZipArchive((New-Object IO.MemoryStream(,$zip)), [IO.Compression.ZipArchiveMode]::Read)
$s = $za.GetEntry('setup/Item Pictures.exe').Open(); $m = New-Object IO.MemoryStream; $s.CopyTo($m); $stub = $m.ToArray(); $za.Dispose()
if ((Get-FileSha ([byte[]]$exe[0..($tail - $size - 1)])) -cne (Get-FileSha $stub)) { throw 'the installer is not the signed program' }

Write-Host "Version $v is signed and complete."
if ($env:GITHUB_OUTPUT) { Add-Content -LiteralPath $env:GITHUB_OUTPUT -Value "version=$v" }
