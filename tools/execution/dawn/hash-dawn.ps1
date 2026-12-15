[CmdletBinding()]
param(
    [ValidateRange(1,999)][int] $First = 1,
    [ValidateRange(1,999)][int] $Last = 156,
    [switch] $CheckOnly
)
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../../..')).Path
$Media = Join-Path $Root 'assets/character/execution/dawn'
$Utf8 = [System.Text.UTF8Encoding]::new($false)
if ($First -gt $Last) { throw 'Reversed range' }
foreach ($i in $First..$Last) {
    $Label = 'v{0:d3}' -f $i
    $Folder = Join-Path $Media $Label
    $List = Join-Path $Folder 'SHA256SUMS.txt'
    $Rows = [System.Collections.Generic.List[string]]::new()
    $Files = Get-ChildItem -LiteralPath $Folder -Recurse -File | Sort-Object -Property FullName
    foreach ($Item in $Files) {
        if ($Item.FullName -eq $List) { continue }
        $Relative = $Item.FullName.Substring($Root.Length+1).Replace('\','/')
        $Hash = Get-FileHash -LiteralPath $Item.FullName -Algorithm SHA256
        $Rows.Add($Hash.Hash.ToLowerInvariant() + '  ' + $Relative)
    }
    if ($Rows.Count -eq 0) { throw "No files in $Folder" }
    $Data = [string]::Join([char]10,$Rows) + [char]10
    if (Test-Path -LiteralPath $List) {
        if ([System.IO.File]::ReadAllText($List,$Utf8) -cne $Data) { throw "Content changed in $Folder" }
    } elseif ($CheckOnly) {
        throw "Missing inventory $List"
    } else {
        $Out = [System.IO.File]::Open($List,[System.IO.FileMode]::CreateNew)
        try {
            $Buffer = $Utf8.GetBytes($Data)
            $Out.Write($Buffer,0,$Buffer.Length)
        } finally {
            $Out.Dispose()
        }
    }
    if (($i % 10 -eq 0) -or ($i -eq $Last)) { Write-Output "Checked through $Label" }
}
