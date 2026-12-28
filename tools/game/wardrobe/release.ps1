param(
    [Parameter(Mandatory)][string]$Game,
    [Parameter(Mandatory)][string]$Godot,
    [Parameter(Mandatory)][string]$Python,
    [string]$RitsuLibRoot='F:/Steam/steamapps/workshop/content/2868840/3747602295'
)
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$out="$root/build/compat086"
$actors="$out/actors"
Push-Location $root
try {
    & $Python -B "$PSScriptRoot/bake.py" $actors $Godot
    if($LASTEXITCODE){throw 'Wardrobe cache build failed'}
    $properties=@(
        '-p:Smoke=false','-p:Workshop=true','-p:LordMarquee=true','-p:GpuActors=true','-p:GpuFxCache=true',
        "-p:GameData=$Game/data_sts2_windows_x86_64","-p:RitsuLibRoot=$RitsuLibRoot",
        "-p:C1Bundle=$actors/A.bin","-p:C1Rig=$root/build/c1-local/rig.json.gz",
        "-p:LordBundle=$actors/L.bin","-p:LordRig=$root/build/lord-081/rig.json.gz",
        "-p:WardrobeBundle=$actors/wardrobe.bin"
    )
    dotnet build src/GPTRegent/GPTRegent.csproj -c Release --artifacts-path "$out/art" @properties --source "$env:USERPROFILE/.nuget/packages"
    if($LASTEXITCODE){throw 'Character release build failed'}
    & $Python -B "$PSScriptRoot/package.py"
    if($LASTEXITCODE){throw 'Local four-pack verification failed'}
} finally { Pop-Location }
