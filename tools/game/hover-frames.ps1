$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$root="$PSScriptRoot/../../assets/expressions/hand/v003"
New-Item -ItemType Directory -Path "$root/export" -Force | Out-Null
function c($hex){[Drawing.ColorTranslator]::FromHtml("#$hex")}
function pen($hex,$w){[Drawing.Pen]::new((c $hex),$w)}
function brush($hex){[Drawing.SolidBrush]::new((c $hex))}
function poly([int[]]$v){for($j=0;$j -lt $v.Length;$j+=2){[Drawing.Point]::new($v[$j],$v[($j+1)])}}
function star($x,$y,$r,$col){$g.TranslateTransform($x,$y);$g.ScaleTransform($r,$r);$g.FillPolygon((brush $col),[Drawing.Point[]](poly 0,-10,2,-2,7,0,2,2,0,10,-2,2,-7,0,-2,-2));$g.ResetTransform()}
foreach($file in Get-ChildItem "$root/source/*.png"){
$name=$file.BaseName
$src=[Drawing.Image]::FromFile($file.FullName)
$t=switch($name){starry{'BBAAFF'} divine{'FFF4BA'} dark{'AE61FF'} default{'FFD58A'}}
$m=[Drawing.Bitmap]::new(720,400);$g=[Drawing.Graphics]::FromImage($m);$g.SmoothingMode='AntiAlias';$g.InterpolationMode='HighQualityBicubic'
$p=[Drawing.Point[]](poly 108,58,671,58,612,342,49,342)
$g.DrawPolygon((pen '100F21' 22),$p);$g.DrawPolygon((pen 'C69B62' 13),$p);$g.DrawPolygon((pen '171329' 10),$p)
$path=[Drawing.Drawing2D.GraphicsPath]::new();$path.AddPolygon($p);$g.SetClip($path)
$g.DrawImage($src,[Drawing.Rectangle]::new(45,46,630,310))
$g.ResetClip()
$grad=[Drawing.Drawing2D.LinearGradientBrush]::new([Drawing.Point]::new(0,58),[Drawing.Point]::new(0,342),(c 'FFE4A9'),(c $t))
$g.DrawPolygon([Drawing.Pen]::new($grad,4),$p)
$g.DrawLine((pen $t 3),64,352,454,352);$g.DrawLine((pen $t 2),42,324,73,174)
$g.DrawLine((pen 'F5D597' 2),241,48,633,48)
star 52 343 3 $t;star 84 352 1 'FFF4CF';star 468 352 1 'FFE2AB';star 228 48 1 'FFE2AB'
foreach($q in @(@(124,97,1),@(130,139,0.45),@(153,83,0.5),@(99,206,0.7))){star $q[0] $q[1] $q[2] 'FFE9B3'}
$g.FillEllipse((brush '14132C'),615,19,82,82)

$m.Save("$root/export/$name.png");$g.Dispose();$m.Dispose();$src.Dispose()
}
