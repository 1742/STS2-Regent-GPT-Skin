param([Parameter(Mandatory)][string]$Game,[Parameter(Mandatory)][string]$Godot,[Parameter(Mandatory)][string]$Work,
    [string]$ExecutionPython='F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe')
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../..").Path
$out="$Work/GPTRegentCards"
$stage="$Work/card-pack"
New-Item -ItemType Directory -Force $out,$stage | Out-Null
dotnet build "$root/src/GPTRegentCards/GPTRegentCards.csproj" -c Release --artifacts-path "$Work/artifacts" "-p:GameData=$Game/data_sts2_windows_x86_64"
if($LASTEXITCODE){throw 'Card DLL build failed'}
Copy-Item "$PSScriptRoot/pack-cards.gd" $stage
Set-Content "$stage/project.godot" 'config_version=5'
New-Item -ItemType Directory -Force "$stage/GPTRegentCards" | Out-Null
Copy-Item "$root/assets/ui/mod-icons/GPTRegentCards.png" "$stage/GPTRegentCards/mod_image.png"
$images="$stage/images/packed/card_portraits/regent"
New-Item -ItemType Directory -Force $images | Out-Null
Get-ChildItem "$root/assets/cards/game/*.big.webp" | ForEach-Object {
    Copy-Item $_.FullName "$images/$($_.Name.Replace('.big.webp','.webp'))"
}
& $Godot --headless --path $stage --import --log-file "$stage/import.log" | Out-Null
if($LASTEXITCODE){throw 'Card import failed'}
$result=& $Godot --headless --path $stage --log-file "$stage/pack.log" --quit-after 3 --script pack-cards.gd -- "$stage/GPTRegentCards.pck" "$root/assets/cards/game"
if($LASTEXITCODE -or !($result -match 'GPTRegentCards packed 95 pairs')){throw 'Card pack failed'}
& $ExecutionPython -B "$PSScriptRoot/card_pack.py" "$stage/GPTRegentCards.pck" "$out/GPTRegentCards.pck" "$root/assets/cards/game"
if($LASTEXITCODE){throw 'Card texture verification failed'}
Copy-Item "$stage/GPTRegentCards/mod_image.png","$Work/artifacts/bin/GPTRegentCards/release/GPTRegentCards.dll","$root/src/GPTRegentCards/GPTRegentCards.json" $out
