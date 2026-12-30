param(
 [string]$Game="$PSScriptRoot/../../build/grip-live/game",
 [string]$TestFolder='test',
 [switch]$CaptureFrames,
 [switch]$KeepPackage
)
$ErrorActionPreference='Stop'
if(!$env:GPT_REGENT_EXECUTION){$env:GPT_REGENT_EXECUTION=$null}
if(Get-Process SlayTheSpire2 -ErrorAction SilentlyContinue){throw 'Exit the game before testing'}
$work=(Resolve-Path "$PSScriptRoot/../../.godot/game-build").Path
$Game=(Resolve-Path -LiteralPath $Game).Path
if(!(Test-Path -LiteralPath "$Game/SlayTheSpire2.exe" -PathType Leaf)){throw "Missing game in $Game"}
$dest=Join-Path (Resolve-Path -LiteralPath "$Game/mods").Path 'GPTRegent'
$files='GPTRegent.dll','GPTRegent.json','GPTRegent.pck'
if(Test-Path -LiteralPath "$work/$TestFolder/GPTRegent/astra.start.ogv"){
 $files+='astra.start.ogv','astra.loop.ogv','lord.start.ogv','lord.loop.ogv'
}
if(Test-Path -LiteralPath "$work/$TestFolder/GPTRegent/GPTRegentVideo.dll"){$files+='GPTRegentVideo.dll'}
if(Test-Path -LiteralPath "$work/$TestFolder/GPTRegent/libdav1d.dll"){$files+='libdav1d.dll'}
foreach($f in $files){
 if(!(Test-Path -LiteralPath "$work/$TestFolder/GPTRegent/$f" -PathType Leaf)){throw "Missing $TestFolder/GPTRegent/$f"}
}
foreach($path in @($Game,"$Game/mods",$dest)+@($files | ForEach-Object {"$dest/$_"})){
 if((Test-Path -LiteralPath $path) -and (Get-Item -Force -LiteralPath $path).LinkType){throw "Expected an isolated copy, found link at $path"}
}
$cap=(New-Item -ItemType Directory "$work/run-$(Get-Date -Format yyyyMMdd-HHmmss)").FullName
New-Item -ItemType Directory -Force $dest,"$cap/original" | Out-Null
if($KeepPackage){New-Item -ItemType Directory "$cap/test" | Out-Null}
$files | ForEach-Object {
 $digest=(Get-FileHash -LiteralPath "$work/$TestFolder/GPTRegent/$_" -Algorithm SHA256).Hash
 "$digest  $_"
} | Set-Content -LiteralPath "$cap/package.sha256" -Encoding ascii
$installed=@()
$previous=$env:GPT_REGENT_CAPTURE
$previousJpg=$env:GPT_REGENT_NO_JPG
Write-Output $cap
try{
 foreach($f in $files){
  if(Test-Path -LiteralPath "$dest/$f"){
   Move-Item -LiteralPath "$dest/$f" -Destination "$cap/original/$f"
  }
  $installed+=$f
  Copy-Item -LiteralPath "$work/$TestFolder/GPTRegent/$f" -Destination $dest
 }
 $env:GPT_REGENT_CAPTURE=$cap
 if($CaptureFrames){$env:GPT_REGENT_NO_JPG='0'}
 elseif(!$previousJpg -and $env:GPT_REGENT_GUARD_CAPTURE -ne '1'){$env:GPT_REGENT_NO_JPG='1'}
 $launch=@('--force-steam=off','--clientId=40004','--windowed','--resolution','1280x720','--audio-driver','Dummy','--log-file',('"'+$cap+'\game.log"'))
 if($env:GPT_REGENT_BUBBLE -eq '1'){$launch+='--fixed-fps','60'}
 if($env:GPT_REGENT_GALLERY -eq '1' -or $env:GPT_REGENT_GUARD_CAPTURE -eq '1'){$launch+='--fixed-fps','40'}
 $proc=Start-Process -FilePath "$Game/SlayTheSpire2.exe" -WorkingDirectory $Game -WindowStyle Hidden -ArgumentList $launch -PassThru
 $timeout=if($env:GPT_REGENT_SHRINK -eq '1' -or $env:GPT_REGENT_ART -eq '1'){300000}else{140000}
 if($env:GPT_REGENT_GALLERY -eq '1' -or $env:GPT_REGENT_LONG_HITS -eq '1'){$timeout=420000}
 if($env:GPT_CHARACTER_GALLERY){$timeout=420000}
 if(!$proc.WaitForExit($timeout)){Stop-Process -Id $proc.Id;$proc.WaitForExit();throw 'Offline test timed out'}
 $passed=if($env:GPT_REGENT_VOID -eq '1'){'[test] void passed'}elseif($env:GPT_REGENT_MASS -eq '1'){'[test] mass passed'}elseif($env:GPT_REGENT_STARDUST -eq '1'){'[test] stardust passed'}elseif($env:GPT_REGENT_LUNAR -eq '1'){'[test] lunar passed'}elseif($env:GPT_REGENT_SEVEN -eq '1'){'[test] seven passed'}elseif($env:GPT_REGENT_RADIATE -eq '1'){'[test] radiate passed'}elseif($env:GPT_REGENT_DOT -eq '1'){'[test] dot passed'}elseif($env:GPT_REGENT_BLADE -eq '1'){'[test] blade passed'}elseif($env:GPT_REGENT_GUARD -eq '1'){'[test] guard passed'}elseif($env:GPT_REGENT_ROYAL -eq '1'){'[test] royal passed'}elseif($env:GPT_REGENT_BREATH -eq '1'){'[test] breath passed'}elseif($env:GPT_REGENT_LANCE -eq '1'){'[test] lance passed'}elseif($env:GPT_REGENT_HAMMER -eq '1'){'[test] hammer passed'}elseif($env:GPT_REGENT_PULSE -eq '1'){'[test] pulse passed'}elseif($env:GPT_REGENT_RIFT -eq '1'){'[test] rift passed'}elseif($env:GPT_REGENT_STAR -eq '1'){'[test] star passed'}elseif($env:GPT_REGENT_LANDING -eq '1'){'[test] landing passed'}elseif($env:GPT_REGENT_RAIN -eq '1'){'[test] rain passed'}elseif($env:GPT_REGENT_METEOR -eq '1'){'[test] meteor passed'}else{'[test] ten motions passed'}
 if($env:GPT_REGENT_FILTER -eq '1'){$passed='[test] filter passed'}
 if($env:GPT_REGENT_PERF -eq '1'){$passed='[test] perf passed'}
 if($env:GPT_REGENT_PIXELS -eq '1'){$passed='[test] pixels passed'}
 if($env:GPT_REGENT_GALLERY -eq '1'){$passed='[test] gallery passed'}
 if($env:GPT_REGENT_ROOMS -eq '1'){$passed='[test] rooms passed'}
 if($env:GPT_REGENT_FAKE_MERCHANT -in 'astra','lord'){$passed='[test] fake merchant passed'}
 if($env:GPT_REGENT_UI -eq '1'){$passed='[test] UI passed'}
 if($env:GPT_REGENT_COUNTERS -eq '1'){$passed='[test] counters passed'}
 if($env:GPT_REGENT_INLINE -eq '1'){$passed='[test] inline passed'}
 if($env:GPT_REGENT_ART -eq '1'){$passed='[test] portraits passed'}
 if($env:GPT_REGENT_FRAMES -eq '1'){$passed='[test] frames captured'}
 if($env:GPT_REGENT_PILES -eq '1'){$passed='[test] piles passed'}
 if($env:GPT_REGENT_INK_CHECK){$passed='[test] ink passed'}
 if($env:GPT_REGENT_SELECT -eq '1'){$passed='[test] select passed'}
 if($env:GPT_CHARACTER_GALLERY){$passed='[test] character gallery passed'}
 if($env:GPT_REGENT_EVENT_SHOTS -eq '1'){$passed='[test] event screenshots passed'}
 if($env:GPT_REGENT_CRAB -eq '1'){$passed='[test] crab passed'}
 if($env:GPT_REGENT_SHRINK -eq '1'){$passed='[test] shrink passed'}
 if($env:GPT_REGENT_EXECUTION){$passed='[test] execution passed'}
 if($env:GPT_REGENT_SETTINGS -in 'visuals','stock'){$passed='[test] visuals passed'}
 if($env:GPT_REGENT_SETTINGS -eq 'language'){$passed='[test] languages passed'}
 if(($env:GPT_REGENT_PULSE -eq '1' -or $env:GPT_REGENT_RADIATE -eq '1' -or $env:GPT_REGENT_FILTER -eq '1') -and (Select-String -LiteralPath "$cap/game.log" -Pattern 'SHADER ERROR|ERROR: .*GPTRegent')){throw "Check rendering in $cap/game.log"}
 if($env:GPT_REGENT_HOVER -eq "1"){$passed="[test] hover passed"}
 if($env:GPT_REGENT_CARD_HOVER -eq "1"){$passed="[test] card hover passed"}
 if($env:GPT_REGENT_BUBBLE -eq "1"){$passed="[test] bubble passed"}
 if($env:GPT_REGENT_DAILY -eq "1"){$passed="[test] daily passed"}
 if($env:GPT_REGENT_RESET -eq "1"){$passed="[test] reset passed"}
 if($env:GPT_REGENT_STORAGE -eq '1'){
  foreach($marker in '[test] storage verified ','[storage] released bytes=0 banks=0'){
   if(!(Select-String -LiteralPath "$cap/game.log" -SimpleMatch $marker)){throw "Missing $marker in $cap/game.log"}
  }
 }
 if($proc.ExitCode -ne 0 -or !(Select-String -LiteralPath "$cap/game.log" -SimpleMatch $passed)){throw "Check $cap/game.log (exit $($proc.ExitCode))"}
}finally{
 $env:GPT_REGENT_CAPTURE=$previous
 $env:GPT_REGENT_NO_JPG=$previousJpg
 $cleanupErrors=@()
 foreach($f in $installed){
  try{
   if(Test-Path -LiteralPath "$dest/$f" -PathType Leaf){
    if($KeepPackage){Move-Item -LiteralPath "$dest/$f" -Destination "$cap/test/$f"}
    else{Remove-Item -LiteralPath "$dest/$f" -Force}
   }
   if(Test-Path -LiteralPath "$cap/original/$f"){Move-Item -LiteralPath "$cap/original/$f" -Destination $dest}
  }catch{$cleanupErrors+="${f}: $_"}
 }
 if($cleanupErrors){throw "Check $cap/original and $dest. $($cleanupErrors -join ', ')"}
}
