# Build only the changed character files against the verified local four-pack.
param([string]$Python='F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe',
      [string]$Godot='F:/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe')
$ErrorActionPreference='Stop'
Set-Location (Resolve-Path "$PSScriptRoot/../../..")
$work=(New-Item -ItemType Directory -Force '.godot/game-build/defense-083').FullName
$project="$work/project"
$source="$project/gpt_regent"
$storage="$work/storage"
New-Item -ItemType Directory -Force $source,$storage | Out-Null
Copy-Item tools/game/bake.gd,tools/game/verify-storage.gd $project
Set-Content "$project/project.godot" 'config_version=5'
& $Python -B tools/vfx/defense/selected.py $source
if($LASTEXITCODE){throw 'Selected defense material failed'}
$log=& $Godot --headless --path $project --log-file "$work/bake.log" --quit-after 3 --script bake.gd -- "$storage/sources.txt" --particlewall --bulwark --invincible --cosmic --dome
if($LASTEXITCODE -or !($log -match 'GPTRegent BC7 ready')){throw 'Defense bake failed'}
node tools/game/storage.cjs $source $storage
if($LASTEXITCODE){throw 'Defense compression failed'}
$lord=(Resolve-Path build/lord-081).Path
$base=(Resolve-Path build/c1-local).Path
$game=(Resolve-Path build/grip-live/game).Path
$lib='F:/Steam/steamapps/workshop/content/2868840/3747602295'
dotnet build src/GPTRegent/GPTRegent.csproj -c Release --artifacts-path "$work/art" -p:Smoke=false -p:Workshop=true -p:LordMarquee=true -p:GpuActors=true -p:GpuFxCache=true "-p:GameData=$game/data_sts2_windows_x86_64" "-p:RitsuLibRoot=$lib" "-p:C1Bundle=$base/c1.bin" "-p:C1Rig=$base/rig.json.gz" "-p:LordBundle=$lord/lord.bin" "-p:LordRig=$lord/rig.json.gz" --source "$env:USERPROFILE/.nuget/packages"
if($LASTEXITCODE){throw 'Character compile failed'}
& $Python -B tools/vfx/defense/package.py $Godot
if($LASTEXITCODE){throw 'Candidate verification failed'}
