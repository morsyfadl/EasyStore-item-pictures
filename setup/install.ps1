# Item Pictures - installs for the current Windows user. No administrator rights, no EasyStore changes.
param([switch]$Quiet)
$ErrorActionPreference = 'Stop'
$Package = Split-Path -Parent $PSScriptRoot
$Root = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) (Join-Path 'Programs' 'ItemPictures')
try {
    $v = ([IO.File]::ReadAllText((Join-Path $Package (Join-Path 'app' 'version.txt')))).Trim()
    if ($v -notmatch '^\d+\.\d+\.\d+$') { throw 'the version number is missing' }
    $target = Join-Path (Join-Path $Root 'versions') $v
    New-Item -ItemType Directory -Path $target -Force | Out-Null
    foreach ($d in @('app', 'setup')) { Copy-Item -LiteralPath (Join-Path $Package $d) -Destination $target -Recurse -Force }
    foreach ($f in @('launch.ps1', 'uninstall.ps1', 'Item Pictures.exe')) { Copy-Item -LiteralPath (Join-Path $PSScriptRoot $f) -Destination $Root -Force }
    Copy-Item -LiteralPath (Join-Path $Package (Join-Path 'app' 'icon.ico')) -Destination $Root -Force
    if (Get-Command Unblock-File -ErrorAction SilentlyContinue) { try { Get-ChildItem -LiteralPath $Root -Recurse -File | Unblock-File } catch { } }

    # keep a newer version if an update already brought one
    $cur = ''
    try { $cur = ([IO.File]::ReadAllText((Join-Path $Root 'current.txt'))).Trim() } catch { }
    if ($cur -notmatch '^\d+\.\d+\.\d+$' -or [version]$cur -lt [version]$v) { [IO.File]::WriteAllText((Join-Path $Root 'current.txt'), $v) }

    $ps = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
    $exe = Join-Path $Root 'Item Pictures.exe'
    function Set-Shortcuts([string]$target, [string]$arguments, [int]$style) {
        $shell = New-Object -ComObject WScript.Shell
        foreach ($place in @('Desktop', 'Programs')) {
            $s = $shell.CreateShortcut((Join-Path ([Environment]::GetFolderPath($place)) 'Item Pictures.lnk'))
            $s.TargetPath = $target
            $s.Arguments = $arguments
            $s.WorkingDirectory = $Root
            $s.IconLocation = (Join-Path $Root 'icon.ico') + ',0'
            $s.WindowStyle = $style
            $s.Description = 'Item Pictures'
            $s.Save()
        }
    }
    Set-Shortcuts $exe '' 1
    $k = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\ItemPictures'
    New-Item -Path $k -Force | Out-Null
    $un = '"' + $ps + '" -NoProfile -ExecutionPolicy Bypass -File "' + (Join-Path $Root 'uninstall.ps1') + '"'
    foreach ($p in @{ DisplayName = 'Item Pictures'; DisplayIcon = (Join-Path $Root 'icon.ico'); InstallLocation = $Root; UninstallString = $un }.GetEnumerator()) { Set-ItemProperty -Path $k -Name $p.Key -Value $p.Value }
    Set-ItemProperty -Path $k -Name NoModify -Value 1 -Type DWord
    Set-ItemProperty -Path $k -Name NoRepair -Value 1 -Type DWord

    Write-Host ''
    Write-Host '  Item Pictures is installed. From now on, open it from the desktop icon.'
    Write-Host '  Opening it now...'
    try { Start-Process -FilePath $exe -WorkingDirectory $Root }
    catch {
        # Windows refuses the small program on this computer: open the scripts directly, with their window hidden
        $line = 'powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + (Join-Path $Root 'launch.ps1') + '"'
        Set-Shortcuts (Join-Path $env:SystemRoot 'System32\conhost.exe') $line 7
        Start-Process -FilePath (Join-Path ([Environment]::GetFolderPath('Desktop')) 'Item Pictures.lnk')
    }
    if (-not $Quiet) { Start-Sleep -Seconds 4 }
    exit 0
} catch {
    Write-Host ''
    Write-Host ('  Could not install: ' + $_.Exception.Message)
    exit 1
}
