param([string]$Forward,[string]$High,[Parameter(Mandatory)][string]$Baseline)
$ErrorActionPreference='Stop'
$ff=(Resolve-Path '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe').Path
$folder=(Resolve-Path 'build/reach-live').Path
$names='上一版   托星','A   舒臂引星','B   举星敕落'
$runs=(Resolve-Path $Baseline).Path,(Resolve-Path $Forward).Path,(Resolve-Path $High).Path
Push-Location (New-Item -ItemType Directory -Force design/character/studies/astra-grip).FullName
try{
$font="fontfile='C\:/Windows/Fonts/msyh.ttc':fontcolor=0xffecc2:fontsize=23"
$parts=@()
foreach($j in 0..2){
 $run=$runs[$j]
 $csv=Import-Csv "$run/motions.csv"
 $starts=@(1..($csv.Length-1)|Where-Object {$csv[$_].clip -eq 'aim' -and $csv[$_-1].clip -ne 'aim'})
 $hits=@(1..($csv.Length-1)|Where-Object {$csv[$_].clip -eq 'attack' -and $csv[$_-1].clip -ne 'attack'})
 if($starts.Length -ne 4 -or $hits.Length -ne 2){throw "Unexpected run"}
 "$run $starts $hits"
 $start=$starts[0]-30
 $stop=$hits[1]+106
 $infile="$run/f%05d.jpg"
 $o="$folder/$j.mp4"
 $parts+=@('-i',$o)
 $title=$names[$j]
 $vf="trim=start_frame=${start}:end_frame=$stop,setpts=PTS-STARTPTS,crop=288:304:164:218,scale=432:456:flags=lanczos,pad=436:510:2:54:0x171e2c,drawtext=${font}:x=(w-tw)/2:y=15:text='$title'"
 & $ff -loglevel error -y -framerate 60 -i $infile -vf $vf -c:v libx264 -crf 13 -pix_fmt yuv420p $o
 if($LASTEXITCODE){throw 'crop'}
 if($j -gt 0){
  $fg="trim=start_frame=${start}:end_frame=$stop,setpts=PTS-STARTPTS,drawtext=${font}:x=28:y=84:text='$title':box=1:boxcolor=0x141729cc:boxborderw=9"
  & $ff -loglevel error -y -framerate 60 -i $infile -vf $fg -c:v libx264 -crf 15 -pix_fmt yuv420p -movflags +faststart "reach-$j.mp4"
  if($LASTEXITCODE){throw 'full'}
 }
}
& $ff -loglevel error -y @parts -filter_complex 'hstack=inputs=3:shortest=1' -c:v libx264 -pix_fmt yuv420p -crf 14 -movflags +faststart reach.mp4
if($LASTEXITCODE){throw 'stack'}
& $ff -loglevel error -y -ss 4.5 -i reach.mp4 -frames:v 1 reach.jpg
& $ff -loglevel error -y -i reach.mp4 -filter_complex '[0:v]split=2[p][q];[p]trim=start_frame=72:end_frame=257,setpts=PTS-STARTPTS[a];[q]trim=start_frame=378:end_frame=476,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,fps=30,scale=1090:425,split[s][t];[s]palettegen[pal];[t][pal]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle' -loop 0 reach.gif
if($LASTEXITCODE){throw 'gif'}
}finally{Pop-Location}
