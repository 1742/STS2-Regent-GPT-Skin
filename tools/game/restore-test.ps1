# Rehydrate missing files from verified local sources. No binary data in the indexes.
param([string]$Name, [string]$Build, [string]$Job, [switch]$CheckOnly)
$ErrorActionPreference='Stop'
$root=(Resolve-Path -LiteralPath "$PSScriptRoot/../..").Path
$index="$root/build/test-dedup"
$choices=@($Name,$Build,$Job | Where-Object {$_})
if($choices.Count -gt 1 -or (!$CheckOnly -and !$choices.Count)){throw 'Choose one of -Name, -Build, -Job, or use -CheckOnly to verify all sources.'}
if($choices.Count -and $choices[0] -notmatch '^[a-zA-Z0-9][\w.-]*$'){throw 'Expected one folder name.'}
if(!$CheckOnly -and (Get-Process SlayTheSpire2 -ErrorAction SilentlyContinue)){throw 'Exit the game before restoring.'}

function Resolve-TestFile([string]$Relative){
    if($Relative -notmatch '^(\.godot|build|assets|backups|design|src|发布展示)/[^:\\]+$'){
        throw "Unexpected test file $Relative"
    }
    $path=$root
    foreach($part in $Relative.Split('/')){
        if(!$part -or $part -in '.', '..'){throw $Relative}
        $path=Join-Path $path $part
        if((Test-Path -LiteralPath $path) -and (Get-Item -Force -LiteralPath $path).LinkType){throw "Unexpected link $path"}
    }
    return $path
}

$rows=@(
    if(!$Build -and !$Job){
        Import-Csv -LiteralPath "$index/duplicates.csv" | Where-Object {
            !$Name -or $_.Path.StartsWith("build/$Name/game/") -or $_.Path.StartsWith(".godot/game-build/$Name/test/")
        }
    }
    if(!$Name){
        Import-Csv -LiteralPath "$index/build.csv" | Where-Object {
            !$choices.Count -or ($Build -and $_.Path.StartsWith("build/$Build/")) -or ($Job -and $_.Path.StartsWith(".godot/fl2va/$Job/input/"))
        }
    }
)
if(!$rows.Count){throw "No deduplicated files for $choices"}
$hashes=@{}
$pending=foreach($row in $rows){
    if($row.Path -notmatch '^(build/[^/]+/|\.godot/game-build/run-\d{8}-\d{6}/test/|\.godot/fl2va/[a-f0-9-]{36}/input/)' -or
       $row.Path -match '^build/(test-dedup/|(?:grip-live|compat086)/game/)' -or $row.SHA256 -notmatch '^[a-f0-9]{64}$'){throw $row.Path}
    $dest=Resolve-TestFile $row.Path
    if(Test-Path -LiteralPath $dest){
        if((Get-FileHash -LiteralPath $dest).Hash -ne $row.SHA256){throw "Changed file $dest"}
        continue
    }
    $source=Resolve-TestFile $row.Source
    if(!$hashes.ContainsKey($source)){$hashes[$source]=(Get-FileHash -LiteralPath $source).Hash}
    if($hashes[$source] -ne $row.SHA256){throw "Changed source $source"}
    [pscustomobject]@{Source=$source;Destination=$dest;Row=$row}
}
if(!$CheckOnly){
    foreach($item in $pending){
        [IO.File]::Copy($item.Source,$item.Destination,$false)
        if((Get-FileHash -LiteralPath $item.Destination).Hash -ne $item.Row.SHA256){throw $item.Destination}
        [IO.File]::SetLastWriteTimeUtc($item.Destination,[datetime]::new([long]$item.Row.Modified,[DateTimeKind]::Utc))
    }
}
"Verified $($rows.Count) files. Missing before restore: $(@($pending).Count). Check only: $CheckOnly"
