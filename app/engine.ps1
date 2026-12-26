# Item Pictures - everything that talks to EasyStore (staff version)
#
# This tool can do two things to EasyStore: put a picture on an item that has none, and take
# off a picture that it added itself. It works as the database user "ItemPictures", which the
# server allows to change only the item picture. If that user is missing, or could change
# anything else, the tool refuses to work. It cannot create or delete that user.
#
# Every SQL statement is fixed text in this file; values always travel as parameters.
# Every change is written to the table ItemPictureLog, which that user cannot edit or delete from.

$Sql = @{
    who = "SELECT USER_NAME()"

    items = "SELECT ID, UPPER(LTRIM(RTRIM(Barcode))) AS Code, LTRIM(RTRIM(ISNULL(Name, ''))) AS Name, ISNULL(Active, 1) AS Active, " +
            "CASE WHEN ISNULL(DATALENGTH(Picture), 0) > 0 THEN 1 ELSE 0 END AS HasPic " +
            "FROM dbo.Items WHERE LTRIM(RTRIM(ISNULL(Barcode, ''))) <> '' ORDER BY Barcode"

    # the same list with stock in all warehouses and the selling price, when this user may read them
    items_full = "SELECT i.ID, UPPER(LTRIM(RTRIM(i.Barcode))) AS Code, LTRIM(RTRIM(ISNULL(i.Name, ''))) AS Name, ISNULL(i.Active, 1) AS Active, " +
            "CASE WHEN ISNULL(DATALENGTH(i.Picture), 0) > 0 THEN 1 ELSE 0 END AS HasPic, ISNULL(q.Qty, 0) AS Stock, ISNULL(i.Price, 0) AS Price " +
            "FROM dbo.Items i LEFT JOIN (SELECT ItemID, SUM(Quantity) AS Qty FROM dbo.Store GROUP BY ItemID) q ON q.ItemID = i.ID " +
            "WHERE LTRIM(RTRIM(ISNULL(i.Barcode, ''))) <> '' ORDER BY i.Barcode"
    can_stock  = "SELECT CASE WHEN HAS_PERMS_BY_NAME('dbo.Store', 'OBJECT', 'SELECT', 'Quantity', 'COLUMN') = 1 AND HAS_PERMS_BY_NAME('dbo.Items', 'OBJECT', 'SELECT', 'Price', 'COLUMN') = 1 THEN 1 ELSE 0 END"
    can_settings = "SELECT CASE WHEN HAS_PERMS_BY_NAME('dbo.ItemPictureSettings', 'OBJECT', 'SELECT') = 1 THEN 1 ELSE 0 END"
    setting = "SELECT Value FROM dbo.ItemPictureSettings WHERE Name = @name"

    # who added how many of the pictures that are there now
    people = "SELECT l.PcUser, COUNT(*) AS Total, SUM(CASE WHEN l.ServerTime > DATEADD(day, -7, GETDATE()) THEN 1 ELSE 0 END) AS Week FROM dbo.ItemPictureLog l " +
             "WHERE l.Action = 'add' AND NOT EXISTS (SELECT 1 FROM dbo.ItemPictureLog u WHERE u.Action = 'undo' AND u.ItemID = l.ItemID AND u.ID > l.ID) GROUP BY l.PcUser"

    picture = "SELECT Picture FROM dbo.Items WHERE ID = @id"

    # what this user could change apart from the picture and the log: must be 0
    excess = "SELECT COUNT(*) FROM sys.tables t JOIN sys.schemas s ON s.schema_id = t.schema_id JOIN sys.columns c ON c.object_id = t.object_id " +
             "WHERE (HAS_PERMS_BY_NAME(QUOTENAME(s.name) + '.' + QUOTENAME(t.name), 'OBJECT', 'UPDATE', c.name, 'COLUMN') = 1 AND NOT (t.name = 'Items' AND c.name = 'Picture')) " +
             "OR (HAS_PERMS_BY_NAME(QUOTENAME(s.name) + '.' + QUOTENAME(t.name), 'OBJECT', 'INSERT') = 1 AND t.name <> 'ItemPictureLog') " +
             "OR HAS_PERMS_BY_NAME(QUOTENAME(s.name) + '.' + QUOTENAME(t.name), 'OBJECT', 'DELETE') = 1 " +
             "OR HAS_PERMS_BY_NAME(QUOTENAME(s.name) + '.' + QUOTENAME(t.name), 'OBJECT', 'ALTER') = 1"

    # pictures this tool added that are still there, newest first
    recent = "SELECT TOP 5000 l.ItemID, l.PcUser, DATEDIFF(second, l.ServerTime, GETDATE()) AS Age FROM dbo.ItemPictureLog l WHERE l.Action = 'add' " +
             "AND NOT EXISTS (SELECT 1 FROM dbo.ItemPictureLog u WHERE u.Action = 'undo' AND u.ItemID = l.ItemID AND u.ID > l.ID) ORDER BY l.ID DESC"

    added = "SELECT TOP 1 l.Code, l.Sha256 FROM dbo.ItemPictureLog l WHERE l.Action = 'add' AND l.ItemID = @id " +
            "AND NOT EXISTS (SELECT 1 FROM dbo.ItemPictureLog u WHERE u.Action = 'undo' AND u.ItemID = l.ItemID AND u.ID > l.ID) ORDER BY l.ID DESC"
}
$SqlWrite = @{
    set_picture   = "UPDATE dbo.Items SET Picture = @pic WHERE ID = @id AND UPPER(LTRIM(RTRIM(Barcode))) = @code AND ISNULL(DATALENGTH(Picture), 0) = 0"
    clear_picture = "UPDATE dbo.Items SET Picture = NULL WHERE ID = @id"
    add_log       = "INSERT INTO dbo.ItemPictureLog (Action, ItemID, Code, FileName, Bytes, Sha256, PcUser) VALUES (@action, @id, @code, @file, @bytes, @sha, @pc)"
    # must be refused by the server; it could not change a row even if it were allowed
    price_test    = "UPDATE dbo.Items SET Price = Price WHERE 1 = 0"
}

# A problem the page knows how to explain. Anything else is shown as a general error.
function Stop-With([string]$code) { throw (New-Object InvalidOperationException ('code:' + $code)) }

function Get-RootError($e) { while ($e.InnerException) { $e = $e.InnerException }; return $e }

# --- database helpers -------------------------------------------------------------
function New-Command($cn, [string]$text, [hashtable]$params, $tx) {
    $cmd = $cn.CreateCommand()
    $cmd.CommandText = $text
    $cmd.CommandTimeout = 60
    if ($tx) { $cmd.Transaction = $tx }
    if ($params) {
        foreach ($p in $params.GetEnumerator()) {
            $v = $p.Value.PSObject.BaseObject   # the plain .NET value, SqlClient refuses PowerShell's wrapper
            if ($v -is [byte[]]) { $x = $cmd.Parameters.Add($p.Key, [Data.SqlDbType]::Image); $x.Value = $v }
            else { [void]$cmd.Parameters.AddWithValue($p.Key, $v) }
        }
    }
    return $cmd
}
function Read-Table($cn, [string]$name, [hashtable]$params) {
    $da = New-Object System.Data.SqlClient.SqlDataAdapter (New-Command $cn $Sql[$name] $params $null)
    $t  = New-Object System.Data.DataTable
    [void]$da.Fill($t)
    return ,$t
}
function Read-Value($cn, [string]$name, [hashtable]$params, $tx) {
    $v = (New-Command $cn $Sql[$name] $params $tx).ExecuteScalar()
    return ,$v
}
function Invoke-Write($cn, [string]$name, [hashtable]$params, $tx) {
    return (New-Command $cn $SqlWrite[$name] $params $tx).ExecuteNonQuery()
}

function Find-ConnectionString {
    $found = @()
    foreach ($base in @(${env:ProgramFiles(x86)}, $env:ProgramFiles)) {
        if (-not $base) { continue }
        $found += @(Get-ChildItem -Path (Join-Path $base 'Pioneers\Easy Store*\Easy Store*.exe.config') -ErrorAction SilentlyContinue)
    }
    foreach ($f in ($found | Sort-Object LastWriteTime -Descending)) {
        $cfg = [xml](Get-Content -LiteralPath $f.FullName -Raw)
        $raw = ($cfg.configuration.appSettings.add | Where-Object { $_.key -eq 'BarcodeApp_ConnectionString' }).value
        if ($raw) { return $raw.Trim().TrimEnd(';') }
    }
    Stop-With 'no_easystore'
}

function Open-EasyStore {
    $cn = New-Object System.Data.SqlClient.SqlConnection ((Find-ConnectionString) + ';Pooling=false;Application Name=ItemPictures;Connect Timeout=20')
    try { $cn.Open() } catch { $cn.Dispose(); Stop-With 'no_server' }
    try {
        # become the picture-only user for good, before anything else happens on this connection
        try { [void](New-Command $cn "EXECUTE AS USER = 'ItemPictures' WITH NO REVERT" $null $null).ExecuteNonQuery() }
        catch { if ((Get-RootError $_.Exception).Number -eq 15517) { Stop-With 'no_setup' } else { throw } }
        if ([string](Read-Value $cn 'who' $null $null) -ne 'ItemPictures') { Stop-With 'no_setup' }
        [void](New-Command $cn 'SET LOCK_TIMEOUT 5000; SET XACT_ABORT ON' $null $null).ExecuteNonQuery()
        return $cn
    } catch { $cn.Dispose(); throw }
}

# Checked every time the tool connects: pictures and nothing else
function Assert-PictureOnly($cn) {
    if ([int](Read-Value $cn 'excess' $null $null) -ne 0) { Stop-With 'too_many_rights' }
    $refused = $false
    try { [void](Invoke-Write $cn 'price_test' $null $null) }
    catch { $n = (Get-RootError $_.Exception).Number; if ($n -eq 229 -or $n -eq 230) { $refused = $true } else { throw } }
    if (-not $refused) { Stop-With 'too_many_rights' }
}

$Db = $null
function Get-Db {
    if ($script:Db -and [string]$script:Db.State -eq 'Open') { return $script:Db }
    $cn = Open-EasyStore
    try { Assert-PictureOnly $cn } catch { $cn.Dispose(); throw }
    $script:Db = $cn
    return $cn
}
function Close-Db { if ($script:Db) { try { $script:Db.Dispose() } catch { } }; $script:Db = $null }

# image_search_key and shop_url: kept in the database, never in these files
function Get-Setting([string]$name) {
    $cn = Get-Db
    if ([int](Read-Value $cn 'can_settings' $null $null) -ne 1) { return '' }
    $v = Read-Value $cn 'setting' @{ '@name' = $name } $null
    if ($v -is [string]) { return $v.Trim() }
    return ''
}

# --- pictures ------------------------------------------------------------------------
function Get-Sha([byte[]]$b) {
    $h = [Security.Cryptography.SHA256]::Create()
    return [BitConverter]::ToString($h.ComputeHash($b)).Replace('-', '')
}

# Only a normal JPEG of a sensible size may go into EasyStore, whatever the page sends
function Test-Jpeg([byte[]]$b) {
    if ($b.Length -lt 200 -or $b.Length -gt 1500000) { return $false }
    if ($b[0] -ne 0xFF -or $b[1] -ne 0xD8 -or $b[2] -ne 0xFF) { return $false }
    $i = 2
    while ($i + 9 -lt $b.Length) {
        if ($b[$i] -ne 0xFF) { return $false }
        $m = $b[$i + 1]
        if ($m -eq 0xFF) { $i++; continue }
        if ($m -ge 0xC0 -and $m -le 0xCF -and $m -ne 0xC4 -and $m -ne 0xC8 -and $m -ne 0xCC) {
            $h = $b[$i + 5] * 256 + $b[$i + 6]; $w = $b[$i + 7] * 256 + $b[$i + 8]; $parts = $b[$i + 9]
            return ($w -ge 1 -and $w -le 800 -and $h -ge 1 -and $h -le 800 -and ($parts -eq 1 -or $parts -eq 3))
        }
        $i += 2 + $b[$i + 2] * 256 + $b[$i + 3]
    }
    return $false
}

function Limit([string]$s, [int]$n) { if ($s.Length -gt $n) { return $s.Substring(0, $n) }; return $s }
function Get-Who([string]$name) { return Limit ('{0} ({1}\{2})' -f (Limit $name.Trim() 60), $env:COMPUTERNAME, $env:USERNAME) 200 }

# The picture and its log line are saved together or not at all
function Add-Picture([int]$id, [string]$code, [string]$file, [string]$who, [byte[]]$pic) {
    if (-not (Test-Jpeg $pic)) { Stop-With 'bad_picture' }
    $sha = Get-Sha $pic
    $cn = Get-Db
    $tx = $cn.BeginTransaction()
    try {
        $rows = Invoke-Write $cn 'set_picture' @{ '@pic' = $pic; '@id' = $id; '@code' = $code } $tx
        if ($rows -ne 1) { Stop-With 'has_picture' }
        [byte[]]$back = Read-Value $cn 'picture' @{ '@id' = $id } $tx
        if ((Get-Sha $back) -ne $sha) { Stop-With 'not_saved' }
        [void](Invoke-Write $cn 'add_log' @{ '@action' = 'add'; '@id' = $id; '@code' = (Limit $code 100); '@file' = (Limit $file 260); '@bytes' = $pic.Length; '@sha' = $sha; '@pc' = (Get-Who $who) } $tx)
        $tx.Commit()
    } catch { $err = $_; try { $tx.Rollback() } catch { }; throw $err }
}

# Takes off a picture only if this tool added it and nobody has changed it since
function Remove-Picture([int]$id, [string]$who) {
    $cn = Get-Db
    $t = Read-Table $cn 'added' @{ '@id' = $id }
    if ($t.Rows.Count -ne 1) { Stop-With 'not_ours' }
    $code = [string]$t.Rows[0]['Code']; $sha = [string]$t.Rows[0]['Sha256']
    $tx = $cn.BeginTransaction()
    try {
        $v = Read-Value $cn 'picture' @{ '@id' = $id } $tx
        if ($v -isnot [byte[]] -or (Get-Sha $v) -ne $sha) { Stop-With 'not_ours' }
        if ((Invoke-Write $cn 'clear_picture' @{ '@id' = $id } $tx) -ne 1) { Stop-With 'not_saved' }
        [void](Invoke-Write $cn 'add_log' @{ '@action' = 'undo'; '@id' = $id; '@code' = $code; '@file' = ''; '@bytes' = 0; '@sha' = $sha; '@pc' = (Get-Who $who) } $tx)
        $tx.Commit()
    } catch { $err = $_; try { $tx.Rollback() } catch { }; throw $err }
    return $code
}
