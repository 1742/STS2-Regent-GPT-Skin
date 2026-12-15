[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)][ValidatePattern('^v[0-9]{3,5}$')][string] $Label,
    [string] $Engine = 'F:\Godot_v4.5.1-stable_mono_win64\Godot_v4.5.1-stable_mono_win64.exe',
    [ValidatePattern('^[a-zA-Z0-9_-]*$')][string] $Run = '',
    [ValidateSet('all','film','loop','stream','benchmark','device','check')][string] $Part = 'all'
)
$ErrorActionPreference = 'Stop'
$Project = Join-Path $PSScriptRoot 'theater'
$Root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../../..')).Path
$Proofs = Join-Path $Root '.godot/lord'
$Number = $Label.Substring(1)
$Engine = (Get-Command $Engine -CommandType Application -ErrorAction Stop).Source

function Invoke-LordProjection {
    param([string] $Name, [string] $Mode, [string] $Flags, [int] $Frames=0, [string] $Driver='Dummy')
    $Log = Join-Path $Proofs ($Name + '.log')
    $OutputFolder = Join-Path $Proofs ('tests/' + $Name)
    if ($Frames -gt 0 -and (Test-Path -LiteralPath $OutputFolder)) { throw "Existing take at $OutputFolder" }
    $Options = '--path "' + $Project + '" --log-file "' + $Log + '" --audio-driver ' + $Driver + ' ' + $Mode + ' -- --reel=' + $Label + ' ' + $Flags
    $proc = Start-Process -FilePath $Engine -ArgumentList $Options -WindowStyle Hidden -Wait -PassThru
    $Text = Get-Content -LiteralPath $Log -Raw -Encoding utf8
    Write-Output $Text
    if ($proc.ExitCode -ne 0 -or $Text -match '(?im)^(SCRIPT )?ERROR') { throw "Projection failed at $Name" }
    if ($Driver -eq 'WASAPI' -and ($Text -notmatch 'DRIVER WASAPI' -or $Text -notmatch 'LOCAL MAIN BUS MUTED true' -or $Text -notmatch 'REAL TIME')) {
        throw "No muted WASAPI profile at $Name"
    }
    if ($Frames -gt 0) {
        $Raw = Get-Item -LiteralPath (Join-Path $OutputFolder '1920x1080.rgb')
        if ($Raw.Length -ne ([long]1920*1080*3*$Frames)) { throw "Incorrect capture size at $Name" }
    }
}
function Save-LordView {
    param([string]$Name,[int]$Count,[string]$Flags)
    $Mode = "--disable-vsync --fixed-fps 24 --resolution 832x468 --quit-after $Count"
    $Record = "--record --proof=$Name --canvas=1920 --sequence --raw --seal=1 $Flags"
    Invoke-LordProjection $Name $Mode $Record $Count
}
if ($Part -in 'all','check') {
    Invoke-LordProjection "check$Number" '--headless --fixed-fps 24 --script res://test.gd' ''
}
if ($Part -in 'all','film') {
    Save-LordView "run$Number" 506 '--card=0 --hover=420 --click=476'
}
if ($Part -in 'all','loop') {
    Save-LordView "loop$Number" 206 '--card=0 --cycle --at=341'
}
if ($Part -eq 'stream') {
    Invoke-LordProjection "checkpack$Number" '--headless --fixed-fps 24 --script res://test.gd' '--stream'
    Save-LordView "pack$Number" 506 '--stream --card=0 --hover=420 --click=476'
}
if ($Part -eq 'benchmark') {
    $Key = "clock$Number$Run"
    if (Test-Path -LiteralPath (Join-Path $Proofs "tests/$Key")) { throw "Profile already exists at $Key" }
    Invoke-LordProjection $Key '--resolution 1280x720 --quit-after 4500' "--stream --profile=$Key --hover-at=420 --exit-at=476"
}
if ($Part -eq 'device') {
    $Key = "win$Number$Run"
    if (Test-Path -LiteralPath (Join-Path $Proofs "tests/$Key")) { throw "Profile already exists at $Key" }
    $Quiet = Join-Path $PSScriptRoot 'quiet_monitor.gd'
    $Mode = '--resolution 1280x720 --quit-after 4500 --script "' + $Quiet + '"'
    Invoke-LordProjection $Key $Mode "--stream --profile=$Key --hover-at=420 --exit-at=476" 0 'WASAPI'
}
