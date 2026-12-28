param([switch]$ReusePack,[switch]$Bulwark,[switch]$Reflect,[switch]$Invincible,[switch]$Cosmic,[switch]$ReuseWriting)
$ErrorActionPreference='Stop'
Set-Location (Resolve-Path "$PSScriptRoot/../../..")

$godot='F:/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
$python='F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
$folder=if($Cosmic){'cosmic-writing'}elseif($Invincible){'invincible-cup'}elseif($Reflect){'reflect-star'}elseif($Bulwark){'bulwark-warm'}else{'particle-b'}
$work=(New-Item -ItemType Directory -Force ".godot/game-build/$folder").FullName
$project="$work/project"
$source="$project/gpt_regent"
$storage="$work/storage"
$dest="$work/GPTRegent"
New-Item -ItemType Directory -Force $source,$storage,$dest | Out-Null
if(!$ReusePack){
    Copy-Item build/workshop-082-vfx/content/GPTRegent/*.ogv,build/workshop-082-vfx/content/GPTRegent/*.pck,build/workshop-082-vfx/content/GPTRegent/GPTRegent.json $dest
    Copy-Item tools/game/bake.gd,tools/game/verify-storage.gd $project
    Set-Content "$project/project.godot" 'config_version=5'
    node tools/vfx/particle-wall/export.mjs $source
    if($LASTEXITCODE){throw 'Wall export failed'}
    $flags=@('--particlewall')
    $count=89
    if($Bulwark -or $Reflect -or $Invincible -or $Cosmic){
        node tools/vfx/bulwark/export.mjs $source
        if($LASTEXITCODE){throw 'Bulwark export failed'}
        $flags+='--bulwark'
        $count+=61
    }
    if($Invincible -or $Cosmic){
        node tools/vfx/invincible/export.mjs $source
        if($LASTEXITCODE){throw 'Invincible export failed'}
        $flags+='--invincible'
        $count+=(Get-Content "$source/invincible.tsv").Count
    }
    if($Cosmic){
        $reuse=if($ReuseWriting){'--reuse'}
        node tools/vfx/cosmic/export.mjs $source $reuse
        if($LASTEXITCODE){throw 'Cosmic export failed'}
        $flags+=@('--cosmic','--dome')
        $count+=(Get-Content "$source/cosmic.tsv").Count
        $count+=(Get-Content "$source/dome.tsv").Count
    }
    $log=& $godot --headless --path $project --log-file "$work/bake.log" --quit-after 3 --script bake.gd -- "$storage/sources.txt" @flags
    if($LASTEXITCODE -or !($log -match 'GPTRegent BC7 ready')){throw 'Particle Wall bake failed'}
    node tools/game/storage.cjs $source $storage
    if($LASTEXITCODE){throw 'Particle Wall compression failed'}
    # Add only the listed banks and index to a copy of the smoke PCK.
    $overlay=@'
import sys
from pathlib import Path
sys.path.insert(0,'tools/game')
from workshop_fx import read_pack,write_pack
base=Path(sys.argv[1])
pack=base/'GPTRegent/GPTRegent.pck'
storage=base/'storage'
header,files=read_pack(pack)
for name in (storage/'files.txt').read_text().splitlines():
    assert name in ('particlewall.tsv','bulwark.tsv','invincible.tsv','cosmic.tsv','dome.tsv') or name.startswith(('fx071/particlewall-','fx071/bulwark-','fx071/invincible-','fx071/cosmic-','fx071/dome-'))
    files['gpt_regent/'+name]=(storage/name).read_bytes()
write_pack(pack,header,files)
'@
    & $python -B -c $overlay $work
    if($LASTEXITCODE){throw 'Particle Wall PCK failed'}
    $log=& $godot --headless --path $project --log-file "$work/verify.log" --quit-after 3 --script verify-storage.gd -- "$dest/GPTRegent.pck" "$storage/checks.tsv"
    if($LASTEXITCODE -or !($log -match "GPTRegent BC7 verified $count")){throw 'FX validation failed'}
    Write-Output $log
}


$lord=(Resolve-Path build/lord-081).Path
$base=(Resolve-Path build/c1-local).Path
$game=(Resolve-Path build/grip-live/game).Path
$lib='F:/Steam/steamapps/workshop/content/2868840/3747602295'

$art="$work/art"
dotnet build src/GPTRegent/GPTRegent.csproj -c Release --artifacts-path $art "-p:Smoke=true" -p:Workshop=true -p:LordMarquee=true -p:GpuActors=true -p:GpuFxCache=true "-p:GameData=$game/data_sts2_windows_x86_64" "-p:RitsuLibRoot=$lib" "-p:C1Bundle=$base/c1.bin" "-p:C1Rig=$base/rig.json.gz" "-p:LordBundle=$lord/lord.bin" "-p:LordRig=$lord/rig.json.gz" --source "$env:USERPROFILE/.nuget/packages"
if($LASTEXITCODE){throw 'Particle Wall build failed'}
Copy-Item "$art/bin/GPTRegent/release/GPTRegent.dll" $dest
