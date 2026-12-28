$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$out="$root/build/duet-test"
$actors="$root/build/compat086/actors"
$props=@(
  '-p:Smoke=true','-p:Workshop=true','-p:LordMarquee=true','-p:GpuActors=true','-p:GpuFxCache=true',
  "-p:GameData=$out/game/data_sts2_windows_x86_64",'-p:RitsuLibRoot=F:/Steam/steamapps/workshop/content/2868840/3747602295',
  "-p:C1Bundle=$actors/A.bin","-p:C1Rig=$root/build/c1-local/rig.json.gz",
  "-p:LordBundle=$actors/L.bin","-p:LordRig=$root/build/lord-081/rig.json.gz","-p:WardrobeBundle=$actors/wardrobe.bin"
)
dotnet build "$root/src/GPTRegent/GPTRegent.csproj" -c Release --artifacts-path "$out/art" @props --source "$env:USERPROFILE/.nuget/packages" -clp:ErrorsOnly
if($LASTEXITCODE){throw 'Smoke compile failed'}
Copy-Item -LiteralPath "$out/art/bin/GPTRegent/release/GPTRegent.dll" -Destination "$out/game/mods/GPTRegent/GPTRegent.dll"
