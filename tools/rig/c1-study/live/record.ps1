param([switch]$Fit=$true)
$ErrorActionPreference='Stop'
$env:C1_FIT=if($Fit){'1'}else{'0'}
Set-Location (Resolve-Path "$PSScriptRoot/../../../..")
foreach($folder in 'build','build/grip-live','build/grip-live/game','build/grip-live/game/mods','build/grip-live/game/mods/GPTRegent'){
 if((Get-Item -LiteralPath $folder).LinkType){throw "Unexpected link $folder"}
}
$game=(Resolve-Path build/grip-live/game).Path
if(Get-ChildItem "$game/mods" -File -Recurse -Force){throw 'Test game already has mods'}
$env:GPT_REGENT_OUTFIT='alternate'
$env:C1_FRAMES=(Resolve-Path build/c1-motion/live/frames).Path
& ./tools/game/smoke.ps1 -Game $game -TestFolder c1-study -CaptureFrames
