param([switch]$Smoke,[switch]$VoidLord,[switch]$LocalWardrobe,[switch]$ReuseSheets,[switch]$OptimizeContacts=$true,
    [string]$ExecutionPython='F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe',
    [string]$Game='F:\Steam\steamapps\common\Slay the Spire 2',
    [string]$Godot='F:\Godot_v4.5.1-stable_mono_win64\Godot_v4.5.1-stable_mono_win64_console.exe')
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../..").Path
if($VoidLord -or $LocalWardrobe){
    # The local branch now requires the pinned .86 archive as an input.
    # Never rebuild it in place with newer manifests.
    & "$PSScriptRoot/void/build.ps1" -Game $Game -Python $ExecutionPython -Smoke:$Smoke -ReuseSheets:$ReuseSheets
    return
}
$work="$root/.godot/game-build"
$flavor=if($Smoke){'test'}else{'skin'}
if(!$OptimizeContacts){$flavor+='-original'}
$out="$work/$flavor/GPTRegent"
$project="$work/modern"
New-Item -ItemType Directory -Force $out,"$project/gpt_regent" | Out-Null
& "$PSScriptRoot/ffmpeg/package.ps1" -CheckOnly
Push-Location $root
try {
    node tools/game/storage.cjs --check
    if($LASTEXITCODE){throw 'Node.js with Zstd support is required'}
    node tools/game/quota.cjs
    if($LASTEXITCODE){throw 'Quota art export failed'}
    & $ExecutionPython -B tools/cards/export.py
    if($LASTEXITCODE){throw 'Card art export failed'}
    node tools/game/execution.mjs --hd
    if($LASTEXITCODE){throw 'Execution export failed'}
    & $ExecutionPython -B tools/game/lord.py
    if($LASTEXITCODE){throw 'Lord execution export failed'}
    & $ExecutionPython -B tools/game/h264.py "$work/execution-media" "$work/execution-h264"
    if($LASTEXITCODE){throw 'H.264 execution encoding failed'}
    if($OptimizeContacts){
        & $ExecutionPython -B tools/game/ffmpeg/contacts.py
        if($LASTEXITCODE){throw 'Contact frame optimization failed'}
    }
} finally { Pop-Location }
dotnet build "$root/src/GPTRegent/GPTRegent.csproj" -c Release --artifacts-path "$work/$flavor/artifacts" -p:Smoke=$($Smoke.IsPresent) "-p:OptimizeContacts=$($OptimizeContacts.IsPresent)" "-p:GameData=$Game/data_sts2_windows_x86_64" --ignore-failed-sources
if($LASTEXITCODE){throw 'Build failed'}
dotnet build "$root/src/GPTRegentUI/GPTRegentUI.csproj" -c Release --artifacts-path "$work/$flavor/artifacts" -p:Smoke=$($Smoke.IsPresent) "-p:GameData=$Game/data_sts2_windows_x86_64" --ignore-failed-sources
if($LASTEXITCODE){throw 'UI build failed'}
dotnet build "$root/src/GPTRegentText/GPTRegentText.csproj" -c Release --artifacts-path "$work/$flavor/artifacts" "-p:GameData=$Game/data_sts2_windows_x86_64" --ignore-failed-sources
if($LASTEXITCODE){throw 'Text build failed'}
foreach($id in 'GPTRegent','GPTRegentUI','GPTRegentText'){
    New-Item -ItemType Directory -Force "$project/$id" | Out-Null
    Copy-Item "$root/assets/ui/mod-icons/$id.png" "$project/$id/mod_image.png"
}
'config_version=5' | Set-Content "$project/project.godot" -Encoding ascii
New-Item -ItemType Directory -Force "$project/scenes/creature_visuals" | Out-Null
Copy-Item "$root/src/GPTRegent/regent.tscn" "$project/scenes/creature_visuals/regent.tscn"
Copy-Item "$PSScriptRoot/pack.gd","$PSScriptRoot/bake.gd","$PSScriptRoot/verify-storage.gd" $project
foreach($locale in 'eng','zhs'){
    New-Item -ItemType Directory -Force "$project/GPTRegentText/dialogue/$locale" | Out-Null
    Copy-Item "$root/src/GPTRegentText/localization/$locale/characters.json","$root/src/GPTRegentText/localization/$locale/ancients.json" "$project/GPTRegentText/dialogue/$locale"
}
Copy-Item "$root/assets/character/lord/rig/current/export/regent-study.*" "$project/gpt_regent"
node "$PSScriptRoot/effects.mjs" "$project/gpt_regent"
if($LASTEXITCODE){throw 'Effect sheets failed'}
& $ExecutionPython -B "$PSScriptRoot/../vfx/defense/selected.py" "$project/gpt_regent"
if($LASTEXITCODE){throw 'Defense sheets failed'}
node "$PSScriptRoot/meteor.mjs" "$project/gpt_regent"
if($LASTEXITCODE){throw 'Meteor export failed'}
node "$PSScriptRoot/meteor.mjs" "$project/gpt_regent" --comet
if($LASTEXITCODE){throw 'Comet export failed'}
node "$PSScriptRoot/../vfx/bombard/v006/export.mjs" "$project/gpt_regent"
if($LASTEXITCODE){throw 'Bombardment export failed'}
Push-Location $root
try {
    node tools/game/void.mjs "$project/gpt_regent"
    if($LASTEXITCODE){throw "Void Form export failed"}
    node tools/game/mass.mjs "$project/gpt_regent"
    if($LASTEXITCODE){throw "Supermassive export failed"}
    node tools/game/lunar.mjs "$project/gpt_regent"
    if($LASTEXITCODE){throw 'Lunar Blast export failed'}
    node tools/vfx/seven-stars/v006/export.mjs --game "$project/gpt_regent"
    if($LASTEXITCODE){throw "Seven Stars export failed"}
    node tools/vfx/minion-v001.mjs --game "$project/gpt_regent"
    if($LASTEXITCODE){throw "Dot export failed"}
    node tools/vfx/blade-forge.mjs --game "$project/gpt_regent"
    if($LASTEXITCODE){throw 'Blade forge export failed'}
    node tools/vfx/blade-attack.mjs --game "$project/gpt_regent"
    if($LASTEXITCODE){throw 'Blade attack export failed'}
    node "$PSScriptRoot/breath.mjs" "$project/gpt_regent"
    if($LASTEXITCODE){throw 'Breath export failed'}
    node "$PSScriptRoot/lance.mjs" "$project/gpt_regent"
    if($LASTEXITCODE){throw 'Lance export failed'}
    node "$PSScriptRoot/hammer.mjs" "$project/gpt_regent"
    if($LASTEXITCODE){throw 'Hammer export failed'}
    node "$PSScriptRoot/pulse.mjs" "$project/gpt_regent"
    if($LASTEXITCODE){throw 'Pulse export failed'}
    node "$PSScriptRoot/rift.mjs" "$project/gpt_regent"
    if($LASTEXITCODE){throw 'Rift export failed'}
    node "$PSScriptRoot/starlight.mjs" "$project/gpt_regent"
    if($LASTEXITCODE){throw 'Starlight export failed'}
    node "$PSScriptRoot/../vfx/meteor-shower/v002/export.mjs" --game "$project/gpt_regent"
    if($LASTEXITCODE){throw 'Meteor shower export failed'}
    node "$PSScriptRoot/../vfx/landing-preview.mjs" --v011 --game "$project/gpt_regent"
    if($LASTEXITCODE){throw 'Crash Landing export failed'}
} finally { Pop-Location }
$reuse=if($ReuseSheets){@('--reuse')}else{@()}
Push-Location $root
try {
    # Reuse rendered frames only. Always lay out both atlases from the current clip list.
    node tools/game/motions.mjs "$project/gpt_regent" @reuse
    if($LASTEXITCODE){throw 'Motion sheets failed'}
} finally { Pop-Location }
$alt="$project/gpt_regent/alternate"
New-Item -ItemType Directory -Force $alt | Out-Null
Copy-Item "$root/assets/character/astra/rig/current/export/regent-study.*" $alt
foreach($pair in @('merchant/v005:shop','rest-site/v003:rest')){
    $src,$room=$pair.Split(':')
    New-Item -ItemType Directory -Force "$alt/$room" | Out-Null
    Copy-Item "$root/assets/character/astra/$src/export/$room.*" "$alt/$room"
}
Push-Location $root
try {
    # Astra C special actions use the cut before hurt and idle adjustments.
    node tools/rig/build-v017.mjs --flat
    if($LASTEXITCODE){throw 'Astra C cut failed'}
    node tools/game/motions.mjs $alt --alternate @reuse
    if($LASTEXITCODE){throw 'Alternate motion sheets failed'}
    node tools/vfx/landing-preview.mjs --game $alt --alternate
    if($LASTEXITCODE){throw 'Alternate caster frames failed'}
} finally { Pop-Location }
node "$PSScriptRoot/select-animated.cjs" "$project"
if($LASTEXITCODE){throw 'Character select export failed'}
& "$PSScriptRoot/rooms.ps1" -Project $project -Godot $Godot
# Keep the original Regent resource paths so the native top bar and map load the skin.
$ui="$root/assets/ui/map-avatar/v001/export"
New-Item -ItemType Directory -Force "$project/images/ui/top_panel","$project/images/packed/map/icons" | Out-Null
Copy-Item "$root/assets/select/portrait/v003/export/character_icon_regent.png","$ui/character_icon_regent_outline.png" "$project/images/ui/top_panel"
Copy-Item "$ui/map_marker_regent.png" "$project/images/packed/map/icons"
$inline="$project/gpt_regent/inline"
New-Item -ItemType Directory -Force $inline | Out-Null
Copy-Item "$root/assets/ui/inline/v001/export/energy.png","$root/assets/ui/inline/v001/export/star.png" $inline
& $Godot --headless --path $project --import
if($LASTEXITCODE){throw 'Import failed'}
$storage="$work/$flavor/storage"
New-Item -ItemType Directory -Force $storage | Out-Null
$result=& $Godot --headless --path $project --log-file "$work/$flavor/bake.log" --quit-after 3 --script bake.gd -- "$storage/sources.txt"
if($LASTEXITCODE -or !($result -match 'GPTRegent BC7 ready')){throw 'BC7 export failed'}
node "$PSScriptRoot/storage.cjs" "$project/gpt_regent" $storage
if($LASTEXITCODE){throw 'Texture storage failed'}
$packed="$work/$flavor/GPTRegent.pck"
$result=& $Godot --headless --path $project --log-file "$work/$flavor/pack.log" --quit-after 3 --script pack.gd -- $packed $storage
if($LASTEXITCODE -or !($result -match 'GPTRegent packed')){throw 'Pack failed'}
$result=& $Godot --headless --path $project --log-file "$work/$flavor/verify.log" --quit-after 3 --script verify-storage.gd -- $packed "$storage/checks.tsv"
if($LASTEXITCODE -or !($result -match 'GPTRegent BC7 verified')){throw 'Texture verification failed'}
$result | Where-Object {$_ -match 'GPTRegent BC7 verified'}
foreach($id in 'GPTRegent','GPTRegentUI','GPTRegentText'){
    $target="$work/$flavor/$id"
    New-Item -ItemType Directory -Force $target | Out-Null
    Move-Item -LiteralPath "$work/$flavor/$id.pck" -Destination "$target/$id.pck" -Force
    Copy-Item "$project/$id/mod_image.png" $target
}
Copy-Item "$work/$flavor/artifacts/bin/GPTRegentUI/release/GPTRegentUI.dll","$root/src/GPTRegentUI/GPTRegentUI.json" "$work/$flavor/GPTRegentUI"
Copy-Item "$work/$flavor/artifacts/bin/GPTRegentText/release/GPTRegentText.dll","$root/src/GPTRegentText/GPTRegentText.json" "$work/$flavor/GPTRegentText"
Copy-Item "$work/$flavor/artifacts/bin/GPTRegent/release/GPTRegent.dll","$root/src/GPTRegent/GPTRegent.json" $out
& "$PSScriptRoot/ffmpeg/package.ps1" -Destination $out
& "$PSScriptRoot/cards.ps1" -Game $Game -Godot $Godot -Work "$work/$flavor" -ExecutionPython $ExecutionPython
Get-ChildItem $out,"$work/$flavor/GPTRegentCards","$work/$flavor/GPTRegentUI","$work/$flavor/GPTRegentText"
