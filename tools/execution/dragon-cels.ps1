# Reproduce the six-cel H3 study from the project root. Use -Raw to skip inference.
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$Destination,
    [string]$Raw,
    [switch]$PaintedStorm,
    [ValidateSet('v019','v020')][string]$StormVersion = 'v019',
    [string]$Comfy = 'F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI',
    [string]$Models = 'F:\Comfy-Desktop\ComfyUI-Shared\models'
)
$ErrorActionPreference = 'Stop'
$ff = (Resolve-Path '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe').Path
$dragon = 'assets/character/execution/dragon'
if ($PSBoundParameters.ContainsKey('StormVersion')) { $PaintedStorm = $true }
$keyDir = if ($PaintedStorm) { "$dragon/$StormVersion/keys" } else { "$dragon/v016" }
$reference = if ($PaintedStorm) { "$keyDir/f082.png" } else { "$dragon/v013/first.png" }
$graph = 'tools/execution/fl2va-dragon-cels.api.json'
$nodes = Get-Content -Raw -LiteralPath $graph -Encoding utf8 | ConvertFrom-Json
# source frame, H3 frame. Each guide must survive the retime exactly.
$keys = [ordered]@{f082=0; f106=24; f118=36; f125=49; f126=52; f127=55}
$times = @(0..36) + @(37,39,41,43,45,47,49,52,55)
$guides = foreach ($name in $keys.Keys) {
    $index = [int]$name.Substring(1) - 82
    if ($times[$index] -ne $keys[$name]) { throw "Retime mismatch at $name" }
    $anchor = $nodes.PSObject.Properties.Value | Where-Object {
        $_.class_type -eq 'MiniMaxH3AddGuide' -and $_.inputs.frame_idx -eq $keys[$name]
    }
    $id = $anchor.inputs.image[0]
    if ($nodes.$id.inputs.image -ne "$name.png") { throw "Guide mismatch at $name" }
    if ($id -ne '2') { '--guide'; "$keyDir/$name.png" }
}
if (Test-Path -LiteralPath $Destination) { throw 'Choose a fresh H3 directory.' }
$dir = (New-Item -ItemType Directory -Path $Destination).FullName
if ($PaintedStorm) {
    $nodes.'8'.inputs.prompt = (Get-Content -LiteralPath "$dragon/$StormVersion/video.txt" -Raw -Encoding utf8).Trim()
    $graph = "$dir/graph.json"
    $nodes | ConvertTo-Json -Depth 20 | Set-Content -LiteralPath $graph -Encoding utf8
}
if ($Raw) {
    Copy-Item -LiteralPath $Raw -Destination "$dir/raw.mp4"
} else {
    & "$Comfy/.venv/Scripts/python.exe" -B tools/execution/fl2va.py --comfy $Comfy --models $Models --workflow $graph --source $reference --first "$keyDir/f082.png" @guides --output "$dir/raw.mp4"
    if ($LASTEXITCODE) { throw 'H3 generation failed.' }
}
function Export-DragonStudy {
    param([string]$File, [string[]]$Inputs)
    & $ff -v error -n @Inputs -an -c:v libx264 -crf 14 -pix_fmt yuv420p -movflags +faststart "$dir/$File.mp4"
    if ($LASTEXITCODE) { throw "Encoding failed for $File" }
}
# Keep the 24 fps timeline up to F118, then select whole frames rather than blending.
$filter = 'lte(n,36)+' + (($times[37..45] | ForEach-Object { "eq(n,$_)" }) -join '+')
New-Item -ItemType Directory -Path "$dir/flight" | Out-Null
# The painted cut appends canvas RGBA frames to this sequence. Switching pixel
# formats mid-stream resets concat timestamps in the bundled FFmpeg build.
$format = if ($PaintedStorm) { ',format=rgba' } else { '' }
& $ff -v error -n -i "$dir/raw.mp4" -vf "select='$filter',scale=1280:720:flags=lanczos$format" -vsync 0 -start_number 82 "$dir/flight/%03d.png"
if ($LASTEXITCODE -or (Get-ChildItem "$dir/flight" -Filter '*.png').Count -ne 46) { throw 'Expected F82 to F127.' }
$frames = @('-framerate','24','-start_number','82','-i',"$dir/flight/%03d.png")
if ($PaintedStorm) {
    & node tools/execution/dragon-storm.mjs $dir $ff --painted $StormVersion
    if ($LASTEXITCODE) { throw 'Painted storm cut failed.' }
    $stats = & $ff -v error -xerror -i "$dir/flight.mp4" -progress pipe:1 -f null -
    $count = ($stats | Where-Object { $_ -match '^frame=' } | Select-Object -Last 1) -replace '^frame=',''
    if ($LASTEXITCODE -or [int]$count -ne 89) { throw "Expected 89 frames with impact, decoded $count." }
    return
}
Export-DragonStudy 'dive' $frames
$pair = '[0:v]trim=start_frame=82:end_frame=128,setpts=PTS-STARTPTS,scale=960:540,pad=964:540:0:0:color=0xead4ac[a];[1:v]scale=960:540,format=yuv420p[b];[a][b]hstack=inputs=2:shortest=1'
Export-DragonStudy 'compare' (@('-i',"$dragon/v011/guide.mp4") + $frames + @('-filter_complex',$pair))
& node tools/execution/dragon-cut.mjs $dir $ff --cels
if ($LASTEXITCODE) { throw 'H3 eclipse cut failed.' }
