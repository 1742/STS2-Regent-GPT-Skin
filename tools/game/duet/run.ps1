#requires -Version 7.4
param([ValidatePattern('^[a-zA-Z0-9-]+$')][string]$Tag=(Get-Date -Format 'yyyyMMdd-HHmmss'),[switch]$NoRecord,[switch]$Practice,[switch]$CheckPractice)
$ErrorActionPreference='Stop'
if(Get-Process SlayTheSpire2 -ErrorAction SilentlyContinue){throw 'Game running'}
$work=(Resolve-Path "$PSScriptRoot/../../../build/duet-test").Path
$game="$work/game"
$dir="$work/$Tag"
if(Test-Path $dir){throw 'Use a new take name'}
New-Item -ItemType Directory -Path "$dir/app/SlayTheSpire2/default" | Out-Null
Copy-Item -LiteralPath "$env:APPDATA/SlayTheSpire2/default/40004" -Destination "$dir/app/SlayTheSpire2/default" -Recurse
$file="$dir/app/SlayTheSpire2/default/40004/settings.save"
$s=Get-Content $file -Raw | ConvertFrom-Json
$s.mod_settings.mod_list=@(@{id='GPTRegent';is_enabled=$true;source='mods_directory'})
$s|ConvertTo-Json -Depth 50|Set-Content $file -Encoding utf8NoBOM
$child=@{
    APPDATA="$dir/app"
    GPT_DUET_POSES="$work/poses"
    GPT_REGENT_CAPTURE=$dir
    GPT_REGENT_OUTFIT='alternate'
    GPT_DUET_RECORD=if($NoRecord -or $Practice -or $CheckPractice){'0'}else{'1'}
    GPT_DUET_PRACTICE=if($Practice){'play'}elseif($CheckPractice){'check'}else{'off'}
}
$style=if($Practice){'Normal'}else{'Hidden'}
$proc=Start-Process -FilePath "$game/SlayTheSpire2.exe" -WorkingDirectory $game -WindowStyle $style -Environment $child -ArgumentList "--force-steam=off --clientId=40004 --windowed --resolution 1280x720 --audio-driver Dummy --log-file `"$dir/game.log`"" -PassThru
if($Practice){Write-Host "Practice log: $dir";return}
if(!$proc.WaitForExit(145000)){Stop-Process -Id $proc.Id;throw 'Timeout'}
Get-Content "$dir/game.log" -Encoding utf8 | Select-String '\[duet\] (RESULT|PASS)|\[test\] System'
if($proc.ExitCode -ne 0 -or !(Select-String -LiteralPath "$dir/game.log" -SimpleMatch -Pattern '[duet] PASS')){
    throw "Exit $($proc.ExitCode). Check $dir/game.log"
}
