# Run from the project root. By default only Blender and FFmpeg are needed.
[CmdletBinding()]
param(
    [string]$Blender = 'F:\Steam\steamapps\common\Blender\blender.exe',
    [string]$Destination = '.godot\fl2va\flight-replay',
    [switch]$Sweep,
    [switch]$Cross,
    [switch]$Hook,
    [switch]$Low,
    [switch]$Flyby,
    [switch]$Wrist,
    [switch]$Dorsal,
    [switch]$PalmDown,
    [switch]$Trailing,
    [switch]$Cut,
    [switch]$RunH3,
    [string]$Comfy = 'F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI',
    [string]$Models = 'F:\Comfy-Desktop\ComfyUI-Shared\models'
)
$ErrorActionPreference = 'Stop'
$variant = if ($Cut) { 'cut' } elseif ($Trailing) { 'trailing' } elseif ($PalmDown) { 'palmdown' } elseif ($Dorsal) { 'dorsal' } elseif ($Wrist) { 'wrist' } elseif ($Flyby) { 'flyby' } elseif ($Low) { 'low' } elseif ($Hook) { 'hook' } elseif ($Cross) { 'cross' } elseif ($Sweep) { 'sweep' }
if ($variant -and $RunH3 -and !$Cut) { throw 'H3 anchors are defined for the v001 roll and the v011 cut.' }
$ff = (Resolve-Path '.godot\rig-analysis\node_modules\@ffmpeg-installer\win32-x64\ffmpeg.exe').Path
$scriptFile = (Resolve-Path 'tools\execution\dragon-flight.py').Path
$workflow = (Resolve-Path 'tools\execution\fl2va-dragon-roll.api.json').Path
if (Test-Path -LiteralPath $Destination) { throw 'Choose a fresh output directory.' }
$folder = (New-Item -ItemType Directory -Path $Destination).FullName
$oldResources = $env:BLENDER_USER_RESOURCES
try {
    $env:BLENDER_USER_RESOURCES = "$folder\config"
    foreach ($name in 'flight','guide') {
        $flags = @(if ($name -eq 'flight') { '--save' } else { '--plain' })
        if ($variant) { $flags += "--$variant" }
        & $Blender -b -t 8 --factory-startup --python-exit-code 3 -P $scriptFile -- --out "$folder\$name" --width 1280 @flags
        if ($LASTEXITCODE) { throw "Blender failed on $name" }
        if ($Cut -and $name -eq 'flight') { continue }
        & $ff -v error -n -framerate 24 -i "$folder\$name\%03d.png" -an -c:v libx264 -crf 14 -pix_fmt yuv420p -movflags +faststart "$folder\$name.mp4"
        if ($LASTEXITCODE) { throw "Encoding failed on $name" }
    }
    Copy-Item -LiteralPath "$folder\flight\flight.blend" -Destination "$folder\flight.blend"
    if ($Trailing -or $Cut) {
        & $Blender -b -t 6 --factory-startup "$folder\flight.blend" --python-exit-code 3 -P tools/execution/dragon-profile.py -- "$folder\profile"
        if ($LASTEXITCODE) { throw 'Side camera failed.' }
        & $ff -v error -n -framerate 6 -start_number 102 -i "$folder\profile\%03d.png" -r 24 -an -c:v libx264 -crf 14 -pix_fmt yuv420p -movflags +faststart "$folder\profile.mp4"
        if ($LASTEXITCODE) { throw 'Side camera encoding failed.' }
    }
} finally {
    $env:BLENDER_USER_RESOURCES = $oldResources
}
if ($Cut) {
    & node tools/execution/dragon-cut.mjs $folder $ff
    if ($LASTEXITCODE) { throw 'Eclipse cut failed.' }
}
$prior = @{sweep='v001'; cross='v002'; hook='v003'; low='v004'}
$comparison = if ($Trailing) { 'assets/character/execution/dragon/v009/flight.mp4' } elseif ($PalmDown) { 'assets/character/execution/dragon/v008/flight.mp4' } elseif ($Dorsal) { 'assets/character/execution/dragon/v007/flight.mp4' } elseif ($Wrist) { 'assets/character/execution/dragon/v006/flight.mp4' }
if ($comparison -and (Test-Path -LiteralPath $comparison)) {
    $panel = if ($Trailing) {
        'trim=start_frame=104:end_frame=134,setpts=4*(PTS-STARTPTS),fps=24:round=near,trim=end_frame=120,crop=1152:624:64:0,scale=720:390'
    } elseif ($PalmDown) {
        "trim=start_frame=119:end_frame=132,crop=576:312:'clip(192-36*max(n-1,0)+165*max(n-5,0),0,704)':'max(0,90-30*max(n-4,0))',setpts=8*(PTS-STARTPTS),fps=24:round=near,trim=end_frame=104,scale=720:390"
    } elseif ($Dorsal) {
        # Track the near paw only in the inspection clip. Crop before repeating frames.
        "trim=start_frame=108:end_frame=132,crop=576:312:'clip(192-36*max(n-12,0)+165*max(n-16,0),0,704)':'max(0,90-30*max(n-15,0))',setpts=4*(PTS-STARTPTS),fps=24:round=near,trim=end_frame=96,scale=720:390"
    } else {
        'trim=start_frame=118:end_frame=137,setpts=4*(PTS-STARTPTS),fps=24:round=near,trim=end_frame=76,crop=1280:520:0:0,scale=960:390'
    }
    & $ff -v error -n -i $comparison -i "$folder\flight.mp4" -filter_complex "[0:v]${panel},pad=iw+4:390:0:0:color=0xead4ac[a];[1:v]${panel}[b];[a][b]hstack=inputs=2:shortest=1" -an -c:v libx264 -crf 14 -pix_fmt yuv420p -movflags +faststart "$folder\wrist.mp4"
    if ($LASTEXITCODE) { throw 'Wrist comparison encoding failed.' }
}
$previous = if ($variant -and $prior.ContainsKey($variant)) { "assets/character/execution/dragon/$($prior[$variant])/flight.mp4" }
if ($previous -and (Test-Path -LiteralPath $previous)) {
    & $ff -v error -n -i $previous -i "$folder\flight.mp4" -filter_complex '[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack=inputs=2:shortest=1' -an -c:v libx264 -crf 14 -pix_fmt yuv420p -movflags +faststart "$folder\compare.mp4"
    if ($LASTEXITCODE) { throw 'Sweep comparison encoding failed.' }
}
if ($RunH3 -and $Cut) {
    & ./tools/execution/dragon-h3.ps1 -Frames "$folder\flight" -Destination "$folder\h3" -Comfy $Comfy -Models $Models
} elseif ($RunH3) {
    $guides = foreach ($n in 40,50,56,60,64,68,73,76) { '--guide'; "$folder\guide\0$n.png" }
    & "$Comfy\.venv\Scripts\python.exe" -B tools/execution/fl2va.py --comfy $Comfy --models $Models --workflow $workflow --first "$folder\guide\025.png" --source "$folder\guide\080.png" @guides --output "$folder\h3.mp4"
    if ($LASTEXITCODE) { throw 'H3 generation failed.' }
    & $ff -v error -n -i "$folder\guide.mp4" -i "$folder\h3.mp4" -filter_complex '[0:v]trim=start_frame=25:end_frame=81,setpts=PTS-STARTPTS,scale=1024:576[a];[a][1:v]hstack=inputs=2:shortest=1' -an -c:v libx264 -crf 14 -pix_fmt yuv420p -movflags +faststart "$folder\compare.mp4"
    if ($LASTEXITCODE) { throw 'Comparison encoding failed.' }
}
