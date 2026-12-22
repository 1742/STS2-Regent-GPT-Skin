param([ValidateSet(23,24,25,26,27)][int]$Round=27)
$ErrorActionPreference='Stop'
$actor='build/astra-orbits/bin/bin/Orbits/release/Orbits.exe'
$ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
$out="design/character/studies/astra-orbits/r$Round"
New-Item -ItemType Directory -Force $out|Out-Null
$font="fontfile='C\:/Windows/Fonts/msyh.ttc':fontcolor=0xffeac1:fontsize=22"
# Native byte pipe requires PowerShell 7.4 or later.
$before=if($Round -ge 25){$Round-1}else{22}
foreach($r in $before,$Round){
    $title=if($r -eq $before){"第 $before 轮"}elseif($Round -eq 27){'第 27 轮    原画伸指'}elseif($Round -eq 26){'第 26 轮    侧面'}elseif($Round -eq 25){'第 25 轮    重绘'}elseif($Round -eq 24){'伸指    掌心朝内'}else{'调整后    掌心朝内'}
    $fg="[0:v]split[a][b];[a]crop=560:716:40:0,scale=440:562:flags=lanczos[actor];[b]crop=240:132:92:348,scale=440:242:flags=lanczos[hand];[actor][hand]vstack[fg];color=c=0x191e30:s=440x804:r=60[bg];[bg][fg]overlay=shortest=1,pad=444:856:2:52:0x111622,drawtext=${font}:text=${title}:x=(w-tw)/2:y=13"
    & $actor $r '0.2:a 1.4:f 2.8:a 3.6:c 4.4:x' 60 640 720 69 | & $ff -loglevel error -y -f rawvideo -pix_fmt rgba -s 640x720 -framerate 60 -i - -filter_complex $fg -pix_fmt yuv420p -vcodec libx264 -crf 13 "$out/$r.mp4"
    if($LASTEXITCODE){throw 'Render failed'}
}
& $ff -loglevel error -y -i "$out/$before.mp4" -i "$out/$Round.mp4" -filter_complex 'hstack=inputs=2' -crf 14 -pix_fmt yuv420p "$out/palm.mp4"
if($LASTEXITCODE){throw 'Compare failed'}
& $ff -loglevel error -y -ss 1.60 -i "$out/palm.mp4" -frames:v 1 "$out/palm.png"
