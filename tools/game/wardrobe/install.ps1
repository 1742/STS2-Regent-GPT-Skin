param([switch]$Rollback, [string]$Game='F:/Steam/steamapps/common/Slay the Spire 2')
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$mods="$Game/mods"
$backup="$root/backups/installations/before-086-wardrobe"
$content="$root/build/compat086/content"

function Read-RegentHashes($version){
    $hashes=@{}
    foreach($line in Get-Content -LiteralPath "$root/build/compat$version/SHA256SUMS.txt"){
        if($line -notmatch '^([a-f0-9]{64})  (GPTRegent(?:UI|Cards|Text)?/[\w-][\w.-]*)$'){
            throw "Bad checksum entry $line"
        }
        $hashes.Add($Matches[2],$Matches[1])
    }
    if($hashes.Count -ne 20){throw "Bad file count for $version"}
    return $hashes
}

function Assert-RegentFiles($folder,$hashes){
    foreach($name in $hashes.Keys){
        if((Get-FileHash -Algorithm SHA256 -LiteralPath "$folder/$name").Hash -ne $hashes[$name]){
            throw "Mismatch $folder/$name"
        }
    }
}

if(Get-Process SlayTheSpire2 -ErrorAction SilentlyContinue){throw 'Game running'}
$old=Read-RegentHashes '085'
$new=Read-RegentHashes '086'
$changed=@($new.Keys | Where-Object {$old[$_] -ne $new[$_]})
$expected=@('GPTRegent/GPTRegent.dll')
foreach($id in 'GPTRegent','GPTRegentCards','GPTRegentUI','GPTRegentText'){$expected+="$id/$id.json"}
if((Compare-Object @($new.Keys) @($old.Keys)) -or (Compare-Object $changed $expected)){
    throw 'Unexpected package layout'
}
Assert-RegentFiles $content $new
if($Rollback){
    Assert-RegentFiles $mods $new
}else{
    Assert-RegentFiles $mods $old
    if(!(Test-Path -LiteralPath $backup)){
        New-Item -ItemType Directory $backup | Out-Null
        foreach($id in 'GPTRegent','GPTRegentCards','GPTRegentUI','GPTRegentText'){
            Copy-Item -LiteralPath "$mods/$id" -Destination $backup -Recurse
        }
    }
}
Assert-RegentFiles $backup $old
$src,$undo,$target,$prior=$content,$backup,$new,$old
if($Rollback){$src,$undo,$target,$prior=$backup,$content,$old,$new}
if(Get-Process SlayTheSpire2 -ErrorAction SilentlyContinue){throw 'Game started during verification'}
try{
    foreach($name in $changed){
        Copy-Item -LiteralPath "$src/$name" -Destination "$mods/$name" -Force
    }
    Assert-RegentFiles $mods $target
}catch{
    foreach($name in $changed){
        Copy-Item -LiteralPath "$undo/$name" -Destination "$mods/$name" -Force
    }
    Assert-RegentFiles $mods $prior
    throw
}
Write-Output "Backup 20/20 verified. Updated 5 files, verified installation 20/20. Rollback=$Rollback"
