# Item Pictures - removes the program from this computer. Pictures in EasyStore stay.
$Root = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'Programs\ItemPictures'
if ((Read-Host 'Remove Item Pictures from this computer? Pictures already added stay in EasyStore. (Y/N)') -notmatch '^[Yy]') { exit }
foreach ($place in @('Desktop', 'Programs')) {
    $l = Join-Path ([Environment]::GetFolderPath($place)) 'Item Pictures.lnk'
    if (Test-Path -LiteralPath $l) { Remove-Item -LiteralPath $l -Force }
}
Remove-Item -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\ItemPictures' -Force -ErrorAction SilentlyContinue
if ((Split-Path -Leaf $Root) -eq 'ItemPictures' -and (Test-Path -LiteralPath (Join-Path $Root 'current.txt'))) { Remove-Item -LiteralPath $Root -Recurse -Force }
Write-Host 'Removed.'
Start-Sleep -Seconds 3
