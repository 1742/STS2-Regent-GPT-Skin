param([switch]$Compile)
$ErrorActionPreference='Stop'
Set-Location (Resolve-Path "$PSScriptRoot/../..")
if($Compile){./tools/rig/lord-study/local.ps1 -Smoke}
$godot='F:/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
$python='F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
$folder='meteor-preview'
$work=(New-Item -ItemType Directory -Force ".godot/game-build/$folder").FullName
$project="$work/project"
$source="$project/gpt_regent"
$storage="$work/storage"
$dest="$work/GPTRegent"
New-Item -ItemType Directory -Force $source,$storage,$dest | Out-Null
Copy-Item .godot/game-build/lord-081/GPTRegent/* $dest
Copy-Item tools/game/bake.gd,tools/game/verify-storage.gd $project
Set-Content "$project/project.godot" 'config_version=5'
node tools/game/meteor.mjs $source
if($LASTEXITCODE){throw 'Meteor export failed'}
node tools/game/meteor.mjs $source --comet
if($LASTEXITCODE){throw 'Comet export failed'}
node tools/vfx/bombard/v006/export.mjs $source
if($LASTEXITCODE){throw 'Bombardment export failed'}
$flags=@('--comet','--meteor','--bombard')
$count=107+68+92
$log=& $godot --headless --path $project --log-file "$work/bake.log" --quit-after 3 --script bake.gd -- "$storage/sources.txt" @flags
if($LASTEXITCODE -or !($log -match 'GPTRegent BC7 ready')){throw 'Meteor bake failed'}
node tools/game/storage.cjs $source $storage
if($LASTEXITCODE){throw 'Meteor compression failed'}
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
    assert name in ('meteor.tsv','comet.tsv','bombard.tsv') or name.startswith(('fx071/meteor-','fx071/comet-','fx071/bombard-'))
    files['gpt_regent/'+name]=(storage/name).read_bytes()
write_pack(pack,header,files)
'@
& $python -B -c $overlay $work
if($LASTEXITCODE){throw 'Meteor PCK failed'}
$log=& $godot --headless --path $project --log-file "$work/verify.log" --quit-after 3 --script verify-storage.gd -- "$dest/GPTRegent.pck" "$storage/checks.tsv"
if($LASTEXITCODE -or !($log -match "GPTRegent BC7 verified $count")){throw 'FX validation failed'}
Write-Output $log
