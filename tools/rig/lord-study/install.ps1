# Upgrade the verified 0.2.80 local installation using the 0.2.81 four-pack.
$ErrorActionPreference='Stop'
Set-Location (Resolve-Path "$PSScriptRoot/../../..")
$mods=(Resolve-Path 'F:/Steam/steamapps/common/Slay the Spire 2/mods').Path
$base=(Resolve-Path backups/installations/before-lord-081).Path
$work=(Resolve-Path build/lord-081).Path
$source="$work/content"
$dest="$mods/GPTRegent"
function Confirm-RegentFiles($root,$manifest){
    $rows=Get-Content -LiteralPath $manifest
    $seen=@{}
    if($rows.Count -ne 20){throw 'Unexpected manifest'}
    foreach($row in $rows){
        if($row -notmatch '^([a-f0-9]{64})  (GPTRegent(?:UI|Cards|Text)?/[a-z0-9_][a-z0-9_.-]*)$'){throw "Invalid row $row"}
        $hash=$Matches[1]
        $file=$Matches[2]
        if($seen.ContainsKey($file)){throw "Duplicate $file"}
        $seen[$file]=$hash
        if((Get-FileHash -LiteralPath "$root/$file").Hash -ne $hash){throw "Unexpected file $root/$file"}
    }
    return $seen
}
$files='GPTRegent.pck','GPTRegent.dll','GPTRegent.json'
$changed=$files | ForEach-Object {"GPTRegent/$_"}
foreach($path in $mods,$dest,"$dest/GPTRegent.pck","$dest/GPTRegent.dll","$dest/GPTRegent.json"){
    if((Get-Item -LiteralPath $path).Attributes -band [IO.FileAttributes]::ReparsePoint){throw "Unexpected link $path"}
}
$old=Confirm-RegentFiles $base "$base/SHA256SUMS.txt"
$null=Confirm-RegentFiles $mods "$base/SHA256SUMS.txt"
$new=Confirm-RegentFiles $source "$work/SHA256SUMS.txt"
foreach($file in $old.Keys){
    if(($old[$file] -ne $new[$file]) -ne ($file -in $changed)){throw "Unexpected change $file"}
}
if((Get-Content -LiteralPath "$source/GPTRegent/GPTRegent.json" -Raw|ConvertFrom-Json).version -ne '0.2.81'){throw 'Unexpected version'}
if(Get-Process SlayTheSpire2 -ErrorAction SilentlyContinue){throw 'Game is running'}
$done=@()
try{
    foreach($file in $files){
        $tmp="$dest/$file.lord-$([guid]::NewGuid()).tmp"
        [IO.File]::Copy("$source/GPTRegent/$file",$tmp)
        [IO.File]::Move($tmp,"$dest/$file",$true)
        $done+=$file
    }
    $null=Confirm-RegentFiles $mods "$work/SHA256SUMS.txt"
    Write-Output "Verified 20 files. Installed $((Get-Content -LiteralPath "$dest/GPTRegent.json" -Raw|ConvertFrom-Json).version)"
}catch{
    foreach($file in $done){
        [IO.File]::Copy("$base/GPTRegent/$file","$dest/$file",$true)
    }
    throw
}
