param([switch]$QuietLord,[switch]$Chains,[switch]$Drafts,[switch]$Live,[switch]$Compact,[switch]$Astra,[switch]$Ink,[switch]$VoidLord,[switch]$Rollback, [string]$Game='F:/Steam/steamapps/common/Slay the Spire 2', [switch]$CheckOnly)
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$mods=$ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath("$Game/mods")
$backup=if($QuietLord){"$root/backups/installations/before-094-hover"}elseif($Chains){"$root/backups/installations/before-093-chains"}elseif($Drafts){"$root/backups/installations/before-092-drafts"}elseif($Live){"$root/backups/installations/before-091-live"}elseif($Compact){"$root/backups/installations/before-090-compact"}elseif($Astra){"$root/backups/installations/before-089-astra"}elseif($Ink){"$root/backups/installations/before-088-ink"}elseif($VoidLord){"$root/backups/installations/before-087-void"}else{"$root/backups/installations/before-086-wardrobe"}
$archive=if($QuietLord){"$root/build/void-094/GPTRegent-0.2.94.zip"}elseif($Chains){"$root/build/void-093/GPTRegent-0.2.93.zip"}elseif($Drafts){"$root/build/void-092/GPTRegent-0.2.92.zip"}elseif($Live){"$root/build/void-091/GPTRegent-0.2.91.zip"}elseif($Compact){"$root/build/void-090/GPTRegent-0.2.90.zip"}elseif($Astra){"$root/build/void-089/GPTRegent-0.2.89.zip"}elseif($Ink){"$root/build/void-088/GPTRegent-0.2.88.zip"}elseif($VoidLord){"$root/build/void-087/GPTRegent-0.2.87.zip"}else{"$root/build/compat086/GPTRegent-0.2.86.zip"}

function Read-RegentHashes($version){
    $hashes=@{}
    $folder=if($version -in '087','088','089','090','091','092','093','094'){"void-$version"}else{"compat$version"}
    foreach($line in Get-Content -LiteralPath "$root/build/$folder/SHA256SUMS.txt"){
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
if($QuietLord){
    $old=Read-RegentHashes '093'
    $new=Read-RegentHashes '094'
}elseif($Chains){
    $old=Read-RegentHashes '092'
    $new=Read-RegentHashes '093'
}elseif($Drafts){
    $old=Read-RegentHashes '091'
    $new=Read-RegentHashes '092'
}elseif($Live){
    $old=Read-RegentHashes '087'
    $new=Read-RegentHashes '091'
}elseif($Compact){
    $old=Read-RegentHashes '087'
    $new=Read-RegentHashes '090'
}elseif($Astra){
    $old=Read-RegentHashes '087'
    $new=Read-RegentHashes '089'
}elseif($Ink){
    $old=Read-RegentHashes '087'
    $new=Read-RegentHashes '088'
}elseif($VoidLord){
    $old=Read-RegentHashes '086'
    $new=Read-RegentHashes '087'
}else{
    $old=Read-RegentHashes '085'
    $new=Read-RegentHashes '086'
}
$changed=@($new.Keys | Where-Object {$old[$_] -ne $new[$_]})
$expected=@('GPTRegent/GPTRegent.dll')
if($Live -or $Compact -or $Astra){$expected+="GPTRegent/GPTRegent.pck"}
foreach($id in 'GPTRegent','GPTRegentCards','GPTRegentUI','GPTRegentText'){$expected+="$id/$id.json"}
if((Compare-Object @($new.Keys) @($old.Keys)) -or (Compare-Object $changed $expected)){
    throw 'Unexpected package layout'
}
# The expanded content directory is a disposable build output. Verify all ZIP
# members and keep only the replacement files for install or recovery.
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
if($CheckOnly){Write-Output "$archive verified 20/20. Replacement files: $($payload.Count)";return}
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
Write-Output "Backup 20/20 verified. Updated $($changed.Count) files, verified installation 20/20. Rollback=$Rollback"
