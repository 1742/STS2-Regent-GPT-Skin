param([switch]$Preview)
$ErrorActionPreference='Stop'
$root="$PSScriptRoot/../../assets/expressions/hp/v003"
New-Item -ItemType Directory -Force -Path "$root/export" | Out-Null
Add-Type -AssemblyName System.Drawing
$src=[Drawing.Image]::FromFile((Resolve-Path "$root/source/overview.png"))
function c($hex){[Drawing.ColorTranslator]::FromHtml("#$hex")}
function pen($hex,$w){[Drawing.Pen]::new((c $hex),$w)}
function brush($hex){[Drawing.SolidBrush]::new((c $hex))}
function poly([int[]]$v){for($j=0;$j -lt $v.Length;$j+=2){[Drawing.Point]::new($v[$j],$v[($j+1)])}}
function star($x,$y,$r,$col){$g.TranslateTransform($x,$y);$g.ScaleTransform($r,$r);$g.FillPolygon((brush $col),[Drawing.Point[]](poly 0,-10,2,-2,7,0,2,2,0,10,-2,2,-7,0,-2,-2));$g.ResetTransform()}
foreach($i in 0..3){
$t=@('FFD58A','FFAD61','FA6952','FF3248')[$i]
$m=[Drawing.Bitmap]::new(720,400);$g=[Drawing.Graphics]::FromImage($m);$g.SmoothingMode='AntiAlias';$g.InterpolationMode='HighQualityBicubic'
$p=[Drawing.Point[]](poly 108,58,671,58,612,342,49,342)
$g.DrawPolygon((pen '100F21' 22),$p);$g.DrawPolygon((pen 'C69B62' 13),$p);$g.DrawPolygon((pen '171329' 10),$p)
$path=[Drawing.Drawing2D.GraphicsPath]::new();$path.AddPolygon($p);$g.SetClip($path)
$g.DrawImage($src,[Drawing.Rectangle]::new(45,46,630,310),(6+887*($i%2)),(5+444*[math]::Floor($i/2)),875,432,[Drawing.GraphicsUnit]::Pixel)
$g.ResetClip()
$grad=[Drawing.Drawing2D.LinearGradientBrush]::new([Drawing.Point]::new(0,58),[Drawing.Point]::new(0,342),(c 'FFE4A9'),(c $t))
$g.DrawPolygon([Drawing.Pen]::new($grad,4),$p)
$g.DrawLine((pen $t 3),64,352,454,352);$g.DrawLine((pen $t 2),42,324,73,174)
$g.DrawLine((pen 'F5D597' 2),241,48,633,48)
star 52 343 3 $t;star 84 352 1 'FFF4CF';star 468 352 1 'FFE2AB';star 228 48 1 'FFE2AB'
foreach($q in @(@(124,97,1),@(130,139,0.45),@(153,83,0.5),@(99,206,0.7))){star $q[0] $q[1] $q[2] 'FFE9B3'}
$g.FillEllipse((brush '14132C'),615,19,82,82)


$m.Save("$root/export/hp-$i.png");$g.Dispose();$m.Dispose()
}
$src.Dispose()
$icon=[Drawing.Bitmap]::new(120,120);$g=[Drawing.Graphics]::FromImage($icon);$g.SmoothingMode='AntiAlias';$g.TranslateTransform(60,60)
$g.FillEllipse((brush 'FFF0BB'),-8,-8,16,16)
foreach($r in 15,27,40){$g.DrawEllipse((pen 'FFD58A' 2),-$r,-$r,2*$r,2*$r)}
foreach($q in @(@(15,-45,4),@(27,155,5),@(40,62,6))){
$a=$q[1]*[math]::PI/180;$x=$q[0]*[math]::Cos($a);$y=$q[0]*[math]::Sin($a);$r=$q[2]
$g.FillEllipse((brush '14132C'),[single]($x-$r-1),[single]($y-$r-1),[single](2*$r+2),[single](2*$r+2))
$g.FillEllipse((brush 'FFF0BB'),[single]($x-$r),[single]($y-$r),[single](2*$r),[single](2*$r))
}
$icon.Save("$root/export/galaxy.png")
$icon.Dispose()
$g.Dispose()
if (!$Preview) { return }
$PSNativeCommandUseErrorActionPreference=$true
$scratch="$PSScriptRoot/../../build/hp-preview"
$design="$PSScriptRoot/../../design/expressions"
New-Item -ItemType Directory -Path $scratch,$design -Force | Out-Null
Push-Location $scratch
try {
magick "$root/source/hand.png" '(' "$root/export/hp-0.png" -resize 360x200 ')' -geometry +125+72 -composite base.png
$frames=@()
for($i=0;$i -lt 160;$i++){
$angle=$i*2.25
$f=Join-Path $scratch "regent-galaxy-$i.png"
if($i -eq 0){magick base.png '(' "$root/export/galaxy.png" -resize 60x60 ')' -geometry +423+72 -composite scene.png;$frames+='scene.png';continue}
magick base.png -crop 60x60+423+72 +repage '(' "$root/export/galaxy.png" -background none -rotate $angle -gravity center -extent 120x120 -resize 60x60 ')' -gravity center -composite $f
$frames+=$f
}
$tail=$frames[1..159];magick -delay 5 -dispose none '(' scene.png -repage 1280x720+0+0 ')' '(' @tail -repage 1280x720+423+72 ')' -loop 0 "$design/battle.gif"
}finally{Pop-Location}


