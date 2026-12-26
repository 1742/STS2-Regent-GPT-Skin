$ErrorActionPreference='Stop'
Set-Location (Resolve-Path "$PSScriptRoot/../../../..")
$mods='F:/Steam/steamapps/common/Slay the Spire 2/mods'
$base=(Resolve-Path backups/installations/before-c1-080).Path
$work=(Resolve-Path build/c1-local).Path
$dest="$mods/GPTRegent"
$source="$work/content"
function Confirm-RegentFiles($root,$manifest){
    $rows=Get-Content -LiteralPath $manifest
    if($rows.Count -ne 20){throw 'Unexpected manifest'}
    foreach($row in $rows){
        $hash,$file=$row -split '  '
        if((Get-FileHash -LiteralPath "$root/$file").Hash -ne $hash){throw "Unexpected file $root/$file"}
    }
}
foreach($path in $mods,$dest,"$dest/GPTRegent.pck","$dest/GPTRegent.dll","$dest/GPTRegent.json"){
    if((Get-Item -LiteralPath $path).LinkType){throw "Unexpected link $path"}
}
Confirm-RegentFiles $base "$base/SHA256SUMS.txt"
Confirm-RegentFiles $mods "$base/SHA256SUMS.txt"
Confirm-RegentFiles $source "$work/SHA256SUMS.txt"
if(Get-Process SlayTheSpire2 -ErrorAction SilentlyContinue){throw 'Game is running'}
$done=@()
try{
    foreach($file in 'GPTRegent.pck','GPTRegent.dll','GPTRegent.json'){
        $tmp="$dest/$file.c1-$([guid]::NewGuid()).tmp"
        [IO.File]::Copy("$source/GPTRegent/$file",$tmp)
        [IO.File]::Replace($tmp,"$dest/$file","$base/$file.original")
        $done+=$file
    }
    Confirm-RegentFiles $mods "$work/SHA256SUMS.txt"
    Write-Output "Verified 20 files. Installed $((Get-Content -LiteralPath "$dest/GPTRegent.json" -Raw|ConvertFrom-Json).version)"
}catch{
    foreach($file in $done){
        [IO.File]::Copy("$base/GPTRegent/$file","$dest/$file",$true)
    }
    throw
}
