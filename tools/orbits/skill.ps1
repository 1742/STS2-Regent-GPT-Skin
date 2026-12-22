param([switch]$Spin,[switch]$Elbow,[switch]$Trim)
$ErrorActionPreference='Stop'
$actor='build/astra-orbits/bin/bin/Orbits/release/Orbits.exe'
$ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
$out='design/character/studies/astra-orbits/skill'
if($Trim){$out+="/trim"}elseif($Elbow){$out+="/elbow"}elseif($Spin){$out+="/spin"}
$left,$right=if($Trim){79,80}elseif($Elbow){78,79}elseif($Spin){77,78}else{59,77}
New-Item -ItemType Directory -Force $out|Out-Null
foreach($id in $left,$right){
    $title=if($id -eq 80){'保留左肩流苏'}elseif($id -eq 79){'收肘    托星'}elseif($id -eq 78){'拨环疾转'}elseif($id -eq 59){'第一轮    拨轮'}else{'技能试演    拨轮'}
    $fg="color=c=0x191e30:s=550x620:r=60[bg];[bg][0:v]overlay=shortest=1,pad=554:672:2:52:0x111622,drawtext=fontfile='C\:/Windows/Fonts/msyh.ttc':fontcolor=0xffeac1:fontsize=22:text=${title}:x=(w-tw)/2:y=13"
    & $actor 1 '0.30:a 1.75:f 3.20:a 4.20:c 5.12:a 5.24:f 6.55:x' 60 550 620 $id | & $ff -loglevel error -y -f rawvideo -pix_fmt rgba -s 550x620 -framerate 60 -i - -filter_complex $fg -pix_fmt yuv420p -vcodec libx264 -crf 13 "$out/$id.mp4"
    if($LASTEXITCODE){throw 'Render failed'}
}
& $ff -loglevel error -y -i "$out/$left.mp4" -i "$out/$right.mp4" -filter_complex 'hstack=inputs=2' -crf 14 -pix_fmt yuv420p "$out/compare.mp4"
if($LASTEXITCODE){throw 'Compare failed'}
if($Trim){
    & $ff -loglevel error -y -i "$out/compare.mp4" -filter_complex "select='eq(n,33)+eq(n,142)',split[a][b];[a]crop=196:146:248:258[l];[b]crop=196:146:802:258[r];[l][r]hstack,scale=784:292:flags=lanczos,tile=1x2" -frames:v 1 "$out/trim.png"
    if($LASTEXITCODE){throw 'Sleeve comparison failed'}
}
if($Elbow){
    & $ff -loglevel error -y -ss 1.98 -i "$out/compare.mp4" -filter_complex 'split[a][b];[a]crop=276:224:216:214[l];[b]crop=276:224:770:214[r];[l][r]hstack,scale=1104:448:flags=lanczos' -frames:v 1 "$out/arms.png"
    if($LASTEXITCODE){throw 'Arm comparison failed'}
}
& $ff -loglevel error -y -i "$out/$right.mp4" -vf "select='eq(n,60)+eq(n,119)+eq(n,148)',crop=550:620:2:52,scale=385:434,tile=3x1" -frames:v 1 "$out/skill.png"
if($LASTEXITCODE){throw 'Stills failed'}
if($Spin -or $Elbow -or $Trim){
    & $ff -loglevel error -y -ss 0.12 -t 2.85 -i "$out/$right.mp4" -filter_complex 'fps=30,crop=464:504:78:156,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer' "$out/spin.gif"
    if($LASTEXITCODE){throw 'Loop failed'}
}
