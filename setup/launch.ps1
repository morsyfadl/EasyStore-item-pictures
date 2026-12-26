# Item Pictures - what the desktop icon opens: starts the current version
$Root = $PSScriptRoot
$v = ''
try { $v = ([IO.File]::ReadAllText((Join-Path $Root 'current.txt'))).Trim() } catch { }
$versions = Join-Path $Root 'versions'
$run = Join-Path $versions (Join-Path $v (Join-Path 'app' 'server.ps1'))
if ($v -notmatch '^\d+\.\d+\.\d+$' -or -not (Test-Path -LiteralPath $run)) {
    $v = Get-ChildItem -LiteralPath $versions -Directory | Where-Object { $_.Name -match '^\d+\.\d+\.\d+$' } | Sort-Object { [version]$_.Name } | Select-Object -Last 1 -ExpandProperty Name
    $run = Join-Path $versions (Join-Path $v (Join-Path 'app' 'server.ps1'))
}
& $run
