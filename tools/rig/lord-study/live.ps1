param([switch]$Rebuild)
$ErrorActionPreference='Stop'
Set-Location (Resolve-Path "$PSScriptRoot/../../..")
if($Rebuild -or !(Test-Path build/lord-live/lord.bin)){
    & node tools/rig/lord-study/live.mjs
    if($LASTEXITCODE){throw 'Lord export failed'}
}
$work=(Resolve-Path build/lord-live).Path
$base=(Resolve-Path build/c1-local).Path
$game=(Resolve-Path build/grip-live/game).Path
$lib='F:/Steam/steamapps/workshop/content/2868840/3747602295'
$dest=(New-Item -Force -ItemType Directory .godot/game-build/lord-live/GPTRegent).FullName
dotnet build src/GPTRegent/GPTRegent.csproj -c Release --artifacts-path "$work/test" -p:Smoke=true -p:Workshop=true -p:LordMarquee=true -p:GpuActors=true -p:GpuFxCache=true "-p:GameData=$game/data_sts2_windows_x86_64" "-p:RitsuLibRoot=$lib" "-p:C1Bundle=$base/c1.bin" "-p:C1Rig=$base/rig.json.gz" "-p:LordBundle=$work/lord.bin" --source "$env:USERPROFILE/.nuget/packages"
if($LASTEXITCODE){throw 'Lord test build failed'}
Copy-Item "$work/test/bin/GPTRegent/release/GPTRegent.dll" $dest
Copy-Item "$base/content/GPTRegent/*.ogv","$base/content/GPTRegent/*.pck","$base/content/GPTRegent/GPTRegent.json" $dest
