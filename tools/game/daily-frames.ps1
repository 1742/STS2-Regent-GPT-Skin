param([ValidateSet('v005','v006','v007','v008','v009')][string]$Version='v005')
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$root="$PSScriptRoot/../../assets/expressions/daily/$Version"
New-Item -ItemType Directory -Path "$root/export" -Force | Out-Null
function c($hex){[Drawing.ColorTranslator]::FromHtml("#$hex")}
function pen($hex,$w){[Drawing.Pen]::new((c $hex),$w)}
function brush($hex){[Drawing.SolidBrush]::new((c $hex))}
function poly([int[]]$v){for($j=0;$j -lt $v.Length;$j+=2){[Drawing.Point]::new($v[$j],$v[($j+1)])}}
function star($x,$y,$r,$col){$g.TranslateTransform($x,$y);$g.ScaleTransform($r,$r);$g.FillPolygon((brush $col),[Drawing.Point[]](poly 0,-10,2,-2,7,0,2,2,0,10,-2,2,-7,0,-2,-2));$g.ResetTransform()}
foreach($file in Get-ChildItem "$root/source/*.png"){
$name=$file.BaseName
$src=[Drawing.Image]::FromFile($file.FullName)
$m=[Drawing.Bitmap]::new(800,560)
$g=[Drawing.Graphics]::FromImage($m)
$g.SmoothingMode='AntiAlias'
$g.InterpolationMode='HighQualityBicubic'
$p=[Drawing.Point[]](poly 80,48,762,48,720,512,38,512)
$g.DrawPolygon((pen '100F21' 22),$p)
$g.DrawPolygon((pen 'C69B62' 13),$p)
$g.DrawPolygon((pen '171329' 10),$p)
$path=[Drawing.Drawing2D.GraphicsPath]::new()
$path.AddPolygon($p)
$g.SetClip($path)
if($name -eq 'defense'){
    # Follow the slant slightly so the final digit clears the lower right edge.
    $g.DrawImage($src,[Drawing.Point[]](poly 57,38,765,38,33,522))
}else{
    $g.DrawImage($src,[Drawing.Rectangle]::new(37,38,726,484))
}
$g.ResetClip()
$g.DrawPolygon((pen 'FFE1A0' 4),$p)
$g.DrawLine((pen 'FFD58A' 3),45,523,540,523)
$g.DrawLine((pen 'FFD58A' 2),30,488,52,245)
$g.DrawLine((pen 'F5D597' 2),238,37,735,37)
star 39 512 3 'FFD58A';star 73 523 1 'FFF4CF';star 554 523 1 'FFE2AB';star 225 37 1 'FFE2AB'
$g.FillEllipse((brush '14132C'),714,5,86,86)
$m.Save("$root/export/daily-$name.png")
$g.Dispose();$m.Dispose();$src.Dispose()
}
