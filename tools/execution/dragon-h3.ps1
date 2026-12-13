# Run from the project root after dragon-flight.ps1 -Cut, or use -Cut -RunH3.
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$Frames,
    [Parameter(Mandatory)][string]$Destination,
    [string]$Raw,
    [string]$Comfy = 'F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI',
    [string]$Models = 'F:\Comfy-Desktop\ComfyUI-Shared\models'
)
$ErrorActionPreference = 'Stop'
$ff = (Resolve-Path '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe').Path
$graph = 'tools/execution/fl2va-dragon-cut.api.json'
$art = 'assets/character/dragon/design/v012/white-dragon.png'
$Frames = (Resolve-Path -LiteralPath $Frames).Path
$nodes = Get-Content -Raw -LiteralPath $graph -Encoding utf8 | ConvertFrom-Json
$guides = foreach ($entry in $nodes.PSObject.Properties) {
    if ($entry.Value.class_type -ne 'MiniMaxH3AddGuide') { continue }
    $id = $entry.Value.inputs.image[0]
    $file = $nodes.$id.inputs.image
    $frame = [int][IO.Path]::GetFileNameWithoutExtension($file)
    if ($entry.Value.inputs.frame_idx -ne ($frame + [Math]::Max(0,$frame-118))) { throw "Guide time mismatch at $file" }
    if ($id -ne '2') { '--guide'; Join-Path $Frames $file }
}
foreach ($n in 0..129) {
    $file = Join-Path $Frames ('{0:D3}.png' -f $n)
    if (!(Test-Path -LiteralPath $file)) { throw "Missing Blender frame $file" }
}
if (Test-Path -LiteralPath $Destination) { throw 'Choose a fresh H3 directory.' }
$folder = (New-Item -ItemType Directory -Path $Destination).FullName
if ($Raw) {
    Copy-Item -LiteralPath $Raw -Destination "$folder\raw.mp4"
} else {
    & "$Comfy\.venv\Scripts\python.exe" -B tools/execution/fl2va.py --comfy $Comfy --models $Models --workflow $graph --first "$Frames\000.png" --source $art @guides --output "$folder\raw.mp4"
    if ($LASTEXITCODE) { throw 'H3 generation failed.' }
}
# Sample H3 at the same instants as the Blender timeline, without frame blending.
New-Item -ItemType Directory -Path "$folder\flight" | Out-Null
& $ff -v error -n -i "$folder\raw.mp4" -vf "select='lte(n,118)+gt(n,118)*not(mod(n,2))',scale=1280:720:flags=lanczos" -vsync 0 -start_number 0 "$folder\flight\%03d.png"
if ($LASTEXITCODE -or (Get-ChildItem "$folder\flight" -Filter '*.png').Count -ne 130) { throw 'H3 timing check failed.' }
& $ff -v error -n -framerate 24 -i "$Frames\%03d.png" -framerate 24 -i "$folder\flight\%03d.png" -filter_complex '[0:v]scale=960:540,pad=964:540:0:0:color=0xead4ac[a];[1:v]scale=960:540[b];[a][b]hstack=inputs=2:shortest=1' -an -c:v libx264 -crf 14 -pix_fmt yuv420p -movflags +faststart "$folder\compare.mp4"
if ($LASTEXITCODE) { throw 'Comparison encoding failed.' }
& node tools/execution/dragon-cut.mjs $folder $ff
if ($LASTEXITCODE) { throw 'H3 eclipse cut failed.' }
