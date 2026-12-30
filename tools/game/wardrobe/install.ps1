param([switch]$Rollback, [string]$Game='F:/Steam/steamapps/common/Slay the Spire 2', [switch]$CheckOnly)
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$mods=$ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath("$Game/mods")
$backup="$root/backups/installations/before-086-wardrobe"
$archive="$root/build/compat086/GPTRegent-0.2.86.zip"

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

if(!$CheckOnly -and (Get-Process SlayTheSpire2 -ErrorAction SilentlyContinue)){throw 'Game running'}
$old=Read-RegentHashes '085'
$new=Read-RegentHashes '086'
$changed=@($new.Keys | Where-Object {$old[$_] -ne $new[$_]})
$expected=@('GPTRegent/GPTRegent.dll')
foreach($id in 'GPTRegent','GPTRegentCards','GPTRegentUI','GPTRegentText'){$expected+="$id/$id.json"}
if((Compare-Object @($new.Keys) @($old.Keys)) -or (Compare-Object $changed $expected)){
    throw 'Unexpected package layout'
}
# The expanded content directory is a disposable build output. Verify all ZIP
# members and keep only the five replacement files for install or recovery.
$payload=@{}
$zip=[IO.Compression.ZipFile]::OpenRead($archive)
try{
    if($zip.Entries.Count -ne $new.Count){throw 'Unexpected ZIP entry count'}
    foreach($name in $new.Keys){
        $entry=$zip.GetEntry($name)
        if(!$entry){throw "Missing ZIP entry $name"}
        $stream=$entry.Open()
        try{
            if($name -in $changed){
                $buffer=[IO.MemoryStream]::new()
                try{
                    $stream.CopyTo($buffer)
                    $payload[$name]=$buffer.ToArray()
                    $buffer.Position=0
                    $hash=(Get-FileHash -InputStream $buffer -Algorithm SHA256).Hash
                }finally{$buffer.Dispose()}
            }else{
                $hash=(Get-FileHash -InputStream $stream -Algorithm SHA256).Hash
            }
            if($hash -ne $new[$name]){throw "ZIP mismatch $name"}
        }finally{$stream.Dispose()}
    }
}finally{$zip.Dispose()}
if($CheckOnly){Write-Output "0.2.86 ZIP verified 20/20. Replacement files: $($payload.Count)";return}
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
$target,$prior=$new,$old
if($Rollback){$target,$prior=$old,$new}
function Copy-RegentVersion([string]$Relative,[bool]$UseBackup){
    if($UseBackup){Copy-Item -LiteralPath "$backup/$Relative" -Destination "$mods/$Relative" -Force}
    else{[IO.File]::WriteAllBytes("$mods/$Relative",$payload[$Relative])}
}
if(Get-Process SlayTheSpire2 -ErrorAction SilentlyContinue){throw 'Game started during verification'}
try{
    foreach($name in $changed){
        Copy-RegentVersion $name $Rollback.IsPresent
    }
    Assert-RegentFiles $mods $target
}catch{
    foreach($name in $changed){
        Copy-RegentVersion $name (!$Rollback)
    }
    Assert-RegentFiles $mods $prior
    throw
}
Write-Output "Backup 20/20 verified. Updated 5 files, verified installation 20/20. Rollback=$Rollback"
