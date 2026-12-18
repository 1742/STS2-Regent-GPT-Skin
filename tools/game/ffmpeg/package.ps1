param([switch]$CheckOnly,[string]$Destination)
$ErrorActionPreference='Stop'
$native="$PSScriptRoot/../../../build/ffmpeg-a"
$files="$native/GPTRegentVideo.dll","$native/ffmpeg-8.0.4/COPYING.LGPLv2.1"
foreach($item in $files){
    if(!(Test-Path -LiteralPath $item -PathType Leaf)){throw "Missing $item. Build tools/game/ffmpeg/native.sh first."}
}
if(!$CheckOnly){
    Copy-Item -LiteralPath $files[0] -Destination "$Destination/GPTRegentVideo.dll"
    Copy-Item -LiteralPath $files[1] -Destination "$Destination/FFmpeg-LGPL.txt"
}
