# Stage only the local extension and the test assets, outside the main Godot project.
param(
    [string]$Godot = 'F:\Godot_v4.5.1-stable_mono_win64\Godot_v4.5.1-stable_mono_win64_console.exe',
    [string]$Game = 'F:\Steam\steamapps\common\Slay the Spire 2'
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path "$PSScriptRoot/../../..").Path
$test = Join-Path $root '.godot/v004-native'
$export = Join-Path $root 'assets/character/rig/v004/export'
New-Item -ItemType Directory -Force "$test/.godot" | Out-Null
Copy-Item -LiteralPath "$Game/libspine_godot.windows.template_release.x86_64.dll" -Destination "$test/spine.dll"
foreach ($ext in 'png','atlas','spine-json') {
    Copy-Item -LiteralPath "$export/regent-study.$ext" -Destination $test
}
Copy-Item -LiteralPath "$PSScriptRoot/check.gd" -Destination "$test/test.gd"
'res://spine.gdextension' | Set-Content "$test/.godot/extension_list.cfg" -Encoding ascii
@"
[configuration]
entry_symbol="spine_godot_library_init"
compatibility_minimum="4.1"
[libraries]
windows.x86_64="res://spine.dll"
"@ | Set-Content "$test/spine.gdextension" -Encoding ascii
@"
config_version=5
[application]
config/name="RegentMotionTest"
[rendering]
renderer/rendering_method="gl_compatibility"
"@ | Set-Content "$test/project.godot" -Encoding ascii
& $Godot --headless --path $test --import
if ($LASTEXITCODE) { throw 'Godot import failed' }
$output = & $Godot --headless --path $test --quit-after 8 --script test.gd
$output
if ($LASTEXITCODE -or !($output -match '750 frames, 5 plays')) { throw 'Native playback check failed' }
