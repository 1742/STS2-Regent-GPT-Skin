param([Parameter(Mandatory=$true)][ValidateSet('B','63','64','65','66','67','68','69','70','71','72','73','74','75','76')][string]$Id,[ValidateRange(3,27)][int]$Round=3,[switch]$Burst,[switch]$Sustain,[switch]$Skill,[switch]$Multi,[switch]$Flat,[switch]$Lord)
$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot/../.."
$previous=@{}
if(($Burst -and $Sustain) -or ($Skill -and ($Burst -or $Sustain))){throw "Select one exercise"}
if($Multi -and ($Skill -or $Burst -or $Sustain -or $Id -ne '69' -or $Round -ne 27)){throw 'Multi requires -Id 69 -Round 27 without another exercise'}
$mode=if($Multi){4}elseif($Skill){3}elseif($Sustain){2}elseif($Burst){1}else{0}
try{
    $game=(Resolve-Path build/grip-live/game).Path
    foreach($dir in @('build','build/grip-live','build/grip-live/game','build/grip-live/game/mods','build/grip-live/game/mods/GPTRegent')){
        if((Get-Item -LiteralPath $dir -ErrorAction SilentlyContinue).LinkType){throw "Use an isolated copy without junctions"}
    }
    if(Get-ChildItem "$game/mods" -File -Force -Recurse){throw 'Expected a clean clone'}
    $work=if($Id -eq 'B'){'build/orbits-baseline'}else{'build/orbits-live'}
    $envs=@{GPT_REGENT_METEOR='1';GPT_REGENT_OUTFIT='alternate';GPT_ORBITS=$Id;GPT_AIM_STYLE='high';GPT_ROUND="$Round";GPT_ORBIT_STRESS="$mode"}
    $envs["GPT_LORD_STUDY"]=if($Lord){"1"}else{"0"}
    if($Lord){
        if($Flat -or (!$Skill -and !$Multi) -or $Id -ne '69' -or $Round -ne 27){throw 'Lord requires -Skill -Id 69 -Round 27'}
        $envs['GPT_REGENT_OUTFIT']='lord'
    }
    $envs["GPT_FLAT"]=if($Flat){"1"}else{"0"}
    foreach($key in $envs.Keys){
        $previous[$key]=[Environment]::GetEnvironmentVariable($key)
        [Environment]::SetEnvironmentVariable($key,$envs[$key])
    }
    $launcher="$work/tools/game/smoke.ps1"
    $argsText=Get-Content $launcher -Raw
    if(!$argsText.Contains('--clientId=40004') -or !$argsText.Contains('--force-steam=off') -or !$argsText.Contains("'--fixed-fps','60'")){throw 'Offline options missing'}
    & $launcher -Game $game | Tee-Object -Variable printed
    $run=$printed[0]
    if($printed -is [string]){$run=$printed}
    if(!(Test-Path "$run/events.txt")){throw 'No capture log'}
    $label=if($Multi){"multi r$Round $Id lord=$Lord"}elseif($Lord){"Lord r$Round $Id"}elseif($Flat){"C80 r$Round $Id"}elseif($Skill){"r$Round-skill80 $Id"}elseif($Sustain){"r$Round-sustain $Id"}elseif($Burst){"r$Round-burst $Id"}else{"r$Round $Id"}
    Set-Content "$run/study.txt" $label
    Select-String -Path "$run/game.log" -Pattern '\[study\]|\[orbit\]|meteor passed' | ForEach-Object Line
}finally{
    foreach($key in $previous.Keys){[Environment]::SetEnvironmentVariable($key,$previous[$key])}
    Pop-Location
}
