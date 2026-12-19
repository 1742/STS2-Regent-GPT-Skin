param([string]$Game='F:\Steam\steamapps\common\Slay the Spire 2',[switch]$Baseline,[switch]$Smoke,[switch]$OptimizeContacts,
    [string]$ExecutionPython='F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe',
    [ValidateSet('17-5','14-5')][string]$Av1Preset,[ValidateSet('8','10')][string]$Theora)
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$work="$root/.godot/game-build"
if($Baseline -and $Av1Preset){throw 'Choose either baseline or AV1'}
if($Theora -and ($Baseline -or $Av1Preset)){throw 'Choose one decoder'}
$flavor=if($Baseline){'mf'}elseif($Theora){"theora-$Theora"}elseif($Av1Preset){"dav1d-$Av1Preset"}else{'ffmpeg'}
$kind=if($Smoke){'smoke'}else{'local'}
if(!$PSBoundParameters.ContainsKey('OptimizeContacts')){$OptimizeContacts=($flavor -eq 'ffmpeg')}
if($OptimizeContacts){
    if($flavor -ne 'ffmpeg'){throw 'Contact experiment uses decoder A'}
    $kind+='-contacts'
    & $ExecutionPython -B "$PSScriptRoot/contacts.py"
    if($LASTEXITCODE){throw 'Contact frame optimization failed'}
}
$out="$work/$flavor-$kind"
$pack="$work/skin/GPTRegent/GPTRegent.pck"
if((Get-FileHash $pack).Hash -ne 'A0EEEB6A50E0DE9F2D5D2166CD41A72BFFC999034B2AC8CE7440780429B66245'){
    throw 'Expected verified 0.2.73 PCK'
}
$decoder=if($Baseline){'-p:FfmpegA=false'}else{'-p:Av1Preset='+$Av1Preset}
dotnet build "$root/src/GPTRegent/GPTRegent.csproj" -c Release --artifacts-path "$out/artifacts" "-p:Smoke=$($Smoke.IsPresent)" $decoder "-p:OptimizeContacts=$($OptimizeContacts.IsPresent)" "-p:TheoraC=$([bool]$Theora)" "-p:GameData=$Game/data_sts2_windows_x86_64" --ignore-failed-sources
if($LASTEXITCODE){throw 'Mod build failed'}
$dest=New-Item -ItemType Directory -Force "$out/GPTRegent"
Copy-Item "$out/artifacts/bin/GPTRegent/release/GPTRegent.dll","$root/src/GPTRegent/GPTRegent.json",$pack -Destination $dest
if($Theora){
    foreach($part in 'astra.start','astra.loop','lord.start','lord.loop'){
        Copy-Item "$root/build/dav1d-b/v333/theora-$Theora/$part.ogv" -Destination $dest
    }
}elseif($Av1Preset){
    Copy-Item "$root/build/dav1d-b/GPTRegentVideo.dll","$root/build/dav1d-b/libdav1d.dll" -Destination $dest
    Copy-Item "$root/build/dav1d-b/dav1d-1.5.4/COPYING" -Destination "$dest/dav1d-license.txt"
}elseif(!$Baseline){
    & "$PSScriptRoot/package.ps1" -Destination $dest.FullName
}
Write-Output $dest.FullName
