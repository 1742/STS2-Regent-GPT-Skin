param([switch]$Smoke,[switch]$Rebuild)
$ErrorActionPreference='Stop'
Set-Location (Resolve-Path "$PSScriptRoot/../../..")
if($Rebuild){
    node tools/rig/lord-study/rooms.mjs
    if($LASTEXITCODE){throw 'Lord room export failed'}
    node tools/rig/lord-study/pack.mjs --prepare
    if($LASTEXITCODE){throw 'Lord import setup failed'}
    & 'F:/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe' --headless --path build/lord-081/import --import --log-file ../import.log
    if($LASTEXITCODE){throw 'Lord import failed'}
    node tools/rig/lord-study/live.mjs --packed
    if($LASTEXITCODE){throw 'Lord bone export failed'}
    node tools/rig/lord-study/pack.mjs
    if($LASTEXITCODE){throw 'Lord PCK check failed'}
}
$work=(Resolve-Path build/lord-081).Path
$base=(Resolve-Path build/c1-local).Path
$game=(Resolve-Path build/grip-live/game).Path
$lib='F:/Steam/steamapps/workshop/content/2868840/3747602295'
$dest="$work/content/GPTRegent"
$art="$work/release"
if($Smoke){
    $art="$work/test"
    $dest=(New-Item -Force -ItemType Directory .godot/game-build/lord-081/GPTRegent).FullName
    Copy-Item "$work/content/GPTRegent/*.ogv","$work/content/GPTRegent/*.pck","$work/content/GPTRegent/GPTRegent.json" $dest
}
dotnet build src/GPTRegent/GPTRegent.csproj -c Release --artifacts-path $art "-p:Smoke=$($Smoke.IsPresent)" -p:Workshop=true -p:LordMarquee=true -p:GpuActors=true -p:GpuFxCache=true "-p:GameData=$game/data_sts2_windows_x86_64" "-p:RitsuLibRoot=$lib" "-p:C1Bundle=$base/c1.bin" "-p:C1Rig=$base/rig.json.gz" "-p:LordBundle=$work/lord.bin" "-p:LordRig=$work/rig.json.gz" --source "$env:USERPROFILE/.nuget/packages"
if($LASTEXITCODE){throw 'Lord 081 build failed'}
Copy-Item "$art/bin/GPTRegent/release/GPTRegent.dll" $dest
