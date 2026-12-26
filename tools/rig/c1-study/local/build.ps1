param([switch]$Smoke)
$ErrorActionPreference='Stop'
Set-Location (Resolve-Path "$PSScriptRoot/../../../..")
$work=(Resolve-Path build/c1-local).Path
$game=(Resolve-Path build/grip-live/game).Path
$lib='F:/Steam/steamapps/workshop/content/2868840/3747602295'
$art=if($Smoke){"$work/test"}else{"$work/release"}
if(!(Test-Path "$work/removed.txt")){throw 'Prepare the C1 PCK with resources.py first'}
$dest="$work/content/GPTRegent"
if($Smoke){
    $dest=(New-Item -Force -ItemType Directory .godot/game-build/c1-local/GPTRegent).FullName
    Copy-Item "$work/content/GPTRegent/*.ogv","$work/content/GPTRegent/*.pck" $dest
}
(Get-Content build/unified/content/GPTRegent/GPTRegent.json -Raw).Replace('0.2.78','0.2.80')|Set-Content "$dest/GPTRegent.json" -NoNewline
dotnet build src/GPTRegent/GPTRegent.csproj -c Release --artifacts-path $art "-p:Smoke=$($Smoke.IsPresent)" -p:Workshop=true -p:LordMarquee=true -p:GpuActors=true -p:GpuFxCache=true "-p:GameData=$game/data_sts2_windows_x86_64" "-p:RitsuLibRoot=$lib" "-p:C1Bundle=$work/c1.bin" "-p:C1Rig=$work/rig.json.gz" --source "$env:USERPROFILE/.nuget/packages"
if($LASTEXITCODE){throw 'C1 build failed'}
Copy-Item "$art/bin/GPTRegent/release/GPTRegent.dll" $dest
