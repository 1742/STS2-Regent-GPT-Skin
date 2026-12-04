param(
    [string]$Godot = 'F:\Godot_v4.5.1-stable_mono_win64\Godot_v4.5.1-stable_mono_win64_console.exe',
    [string]$Game = 'F:\Steam\steamapps\common\Slay the Spire 2'
)
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$test="$root/.godot/v006-native"
$pack="$root/.godot/game-build/skin/GPTRegent/GPTRegent.pck"
New-Item -ItemType Directory -Force "$test/.godot" | Out-Null
Copy-Item -LiteralPath "$Game/libspine_godot.windows.template_release.x86_64.dll" -Destination "$test/spine.dll"
Copy-Item -LiteralPath "$PSScriptRoot/idle.gd" -Destination "$test/test.gd"
'res://spine.gdextension' | Set-Content "$test/.godot/extension_list.cfg" -Encoding ascii
@"
[configuration]
entry_symbol="spine_godot_library_init"
compatibility_minimum="4.1"
[libraries]
windows.x86_64="res://spine.dll"
"@ | Set-Content "$test/spine.gdextension" -Encoding ascii
'config_version=5' | Set-Content "$test/project.godot" -Encoding ascii
$output=& $Godot --headless --path $test --quit-after 8 --script test.gd -- $pack
$output
if($LASTEXITCODE -or !($output -match '750 idle frames passed')){throw 'Native idle check failed'}
