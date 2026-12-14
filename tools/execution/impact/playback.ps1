# Play a silent local MP4 in the Windows WPF media engine, rendering to an
# offscreen surface only. Keep time-stamped samples of the presented image.
# Does not open a window, enable system audio or alter any user preferences.
[CmdletBinding()]
param(
    [Parameter(Mandatory)] [string] $Movie,
    [Parameter(Mandatory)] [string] $Capture,
    [double] $Start = 0, [double] $Stop = 0,
    [int] $Hz = 12, [int] $Columns = 6,
    [int] $Width = 224, [int] $Timeout = 25,
    [double] $Aspect = 16/9
)
$ErrorActionPreference = 'Stop'
if ($Hz -lt 1 -or $Hz -gt 60 -or $Width -lt 48 -or $Columns -lt 1) { throw "Invalid contact sheet parameters" }
$source = (Resolve-Path -LiteralPath $Movie).Path
if ([IO.Path]::GetExtension($source) -ne '.mp4') { throw "Expected a local mp4" }
$prefix = [IO.Path]::GetFullPath($Capture)
if ([IO.File]::Exists($prefix+'.jpg') -or [IO.File]::Exists($prefix+'.csv')) { throw 'Choose a new capture path' }
[IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($prefix)) | Out-Null
Add-Type -AssemblyName WindowsBase,PresentationCore
$player = [System.Windows.Media.MediaPlayer]::new()
$player.IsMuted = $true
$player.Volume = 0
$player.ScrubbingEnabled = $true
$loop = [System.Windows.Threading.DispatcherFrame]::new()
$present = [System.Windows.Threading.DispatcherTimer]::new([System.Windows.Threading.DispatcherPriority]::Render)
$present.Interval=[TimeSpan]::FromMilliseconds(5)
$clock=[Diagnostics.Stopwatch]::StartNew()
$stats=@{ opened=$false; playing=$false; fail=''; at=$Start; startTime=0.0; duration=0.0; complete=$false }
$shots=[Collections.Generic.List[object]]::new()
$height=[int][Math]::Round($Width/$Aspect)
$box=[System.Windows.Rect]::new(0,0,$Width,$height)
$pf=[System.Windows.Media.PixelFormats]::Pbgra32
$player.add_MediaFailed({param($sender,$ev)
    $stats.fail=$ev.ErrorException.Message
    $loop.Continue=$false
})
$player.add_MediaOpened({
    $stats.opened=$true
    $stats.duration=$player.NaturalDuration.TimeSpan.TotalSeconds
    if ($Start -gt 0) { $player.Position=[TimeSpan]::FromSeconds($Start) }
    $stats.startTime=$clock.Elapsed.TotalSeconds
    $player.SpeedRatio=1.0
    $player.Play()
    $stats.playing=$true
})
$player.add_MediaEnded({ $stats.complete=$true; $loop.Continue=$false })
$present.add_Tick({
    try {
        if($clock.Elapsed.TotalSeconds -gt $Timeout){
            $stats.fail='Windows media playback timed out'
            $loop.Continue=$false
            return
        }
        if(-not $stats.playing){return}
        $pos=$player.Position.TotalSeconds
        if($Stop -gt 0 -and $pos -ge $Stop){
            $stats.complete=$true
            $loop.Continue=$false
            return
        }
        if($pos -lt $stats.at){return}
        $drawing=[System.Windows.Media.DrawingVisual]::new()
        $dc=$drawing.RenderOpen()
        $dc.DrawVideo($player,$box)
        $dc.Close()
        $bitmap=[System.Windows.Media.Imaging.RenderTargetBitmap]::new($Width,$height,96,96,$pf)
        $bitmap.Render($drawing)
        $bitmap.Freeze()
        $shots.Add([PSCustomObject]@{
            sample=$shots.Count
            wall=[Math]::Round($clock.Elapsed.TotalSeconds-$stats.startTime,5)
            position=[Math]::Round($pos,5)
            bitmap=$bitmap
        })
        $stats.at=$Start+([Math]::Floor(($pos-$Start)*$Hz)+1)/$Hz
    } catch {
        $stats.fail=$_.Exception.Message
        $loop.Continue=$false
    }
})
try {
    $player.Open([Uri]::new($source))
    $present.Start()
    [System.Windows.Threading.Dispatcher]::PushFrame($loop)
} finally {
    $present.Stop()
    $player.Close()
}
if($stats.fail){throw $stats.fail}
if(-not $stats.complete -or $shots.Count -eq 0){throw 'No presentation samples'}
$widthAll=$Columns*($Width+2)
$heightAll=[int][Math]::Ceiling($shots.Count/$Columns)*($height+2)
$visual=[System.Windows.Media.DrawingVisual]::new()
$gc=$visual.RenderOpen()
foreach ($shot in $shots) {
    $x=($shot.sample % $Columns)*($Width+2)
    $y=[Math]::Floor($shot.sample/$Columns)*($height+2)
    $gc.DrawImage($shot.bitmap,[System.Windows.Rect]::new($x,$y,$Width,$height))
}
$gc.Close()
$board=[System.Windows.Media.Imaging.RenderTargetBitmap]::new($widthAll,$heightAll,96,96,$pf)
$board.Render($visual)
$jpeg=[System.Windows.Media.Imaging.JpegBitmapEncoder]::new()
$jpeg.QualityLevel=94
$jpeg.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($board))
$stream=[IO.File]::Open($prefix+'.jpg',[IO.FileMode]::CreateNew)
try { $jpeg.Save($stream) } finally { $stream.Close() }
$shots | Select-Object sample,wall,position | Export-Csv -NoTypeInformation -Encoding UTF8 -Path ($prefix+'.csv')
# The native player reports duration in rounded seconds. Use decoded frame
# count / rate to measure clip length, not the player status field.
[PSCustomObject]@{width=$Width; samples=$shots.Count; wall=$shots[-1].wall; media=$shots[-1].position; movie=$Movie}
