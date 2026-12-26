param([Parameter(Mandatory)][string]$Actions,[Parameter(Mandatory)][string]$Idle,[Parameter(Mandatory)][string]$Shop)
$ErrorActionPreference='Stop'
Set-Location (Resolve-Path "$PSScriptRoot/../..")
$out=(New-Item -ItemType Directory -Force design/character/081).FullName
$ff=(Resolve-Path .godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe).Path
foreach($clip in 'attack','skill','power','guard','command','dispatch','sweep','hurt','death','idle','shop'){
    $dir=switch($clip){'shop'{$Shop} 'idle'{$Idle} default{$Actions}}
    $n=(Get-ChildItem -LiteralPath "$dir/$clip" -Filter '*.jpg').Count
    if($n -lt 30 -or $clip -in 'idle','shop' -and $n -ne 720){throw "Missing $clip frames"}
    & $ff -loglevel error -y -framerate 30 -i "$dir/$clip/%04d.jpg" -c:v libx264 -preset fast -threads 6 -crf 15 -pix_fmt yuv420p -g 30 -movflags +faststart "$out/$clip.mp4"
    if($LASTEXITCODE){throw "Cannot encode $clip"}
    Write-Output "$clip $n"
}
Copy-Item build/lord-081/checks/preview.mp4 "$out/preview.mp4"
Copy-Item build/lord-081/checks/shop.mp4 "$out/merchant.mp4"
Copy-Item build/astra-04-c1-flat-03/astra.png "$out/astra.png"
