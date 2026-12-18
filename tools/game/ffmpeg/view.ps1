param([Parameter(Mandatory)][string]$FFmpeg,[switch]$WithTheora)
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$work="$root/build/dav1d-b/v333"
$folder=if($WithTheora){'view-abc'}else{'view'}
$out=New-Item -ItemType Directory -Force "$work/$folder"
$keys='A','17-5','14-5','ref'
if($WithTheora){$keys+='theora-8','theora-10'}
# Ordinals in the encoded video exclude original JPEG contacts.
foreach($name in 'lord','astra'){
    $frames=if($name -eq 'lord'){'225','270','357'}else{'126','171'}
    $select=($frames | ForEach-Object {"eq(n\,$_)"}) -join '+'
    foreach($key in $keys){
        $src=if($key -eq 'A'){
            '-i',"$root/.godot/game-build/execution-h264/$name.start.mp4"
        }elseif($key -eq 'ref'){
            '-f','rawvideo','-pix_fmt','yuv420p','-s','1920x1080','-r','24','-i',"$work/$name.start.yuv"
        }elseif($key -like 'theora-*'){
            $q=$key.Split('-')[1]
            foreach($n in 1..$frames.Count){
                Copy-Item -LiteralPath "$root/build/theora-c/q$q/$name-$key-$n.png" -Destination $out -Force
            }
            continue
        }else{
            '-i',"$work/$key/$name.start.ivf"
        }
        & $FFmpeg -loglevel error -y @src -vf "select=$select,scale=in_color_matrix=bt709:in_range=tv:flags=neighbor,format=rgb24" -fps_mode vfr -frames:v $frames.Count "$out/$name-$key-%d.png"
        if($LASTEXITCODE){throw "$name $key"}
    }
}
$html=Get-Content "$PSScriptRoot/compare.html" -Raw -Encoding UTF8
if($WithTheora){$html=$html.Replace('const theora=false','const theora=true').Replace('A / B','A / B / C')}
Set-Content -LiteralPath "$out/index.html" -Value $html -Encoding UTF8
Write-Output "$out/index.html"
