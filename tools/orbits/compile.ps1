# Build test DLLs under build only. Data paths inside Aim.cs are relative
# to the dedicated game clone, never the Steam install.
param([switch]$Baseline)
$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot/../.."
try{
    $name=if($Baseline){'orbits-baseline'}else{'orbits-live'}
    $w="build/$name"
    $game=(Resolve-Path build/grip-live/game).Path
    $test="$w/.godot/game-build/test"
    if(!(Test-Path "$w/mod")){./tools/aim/prepare.ps1 -Name $name}
    if(!(Test-Path "$w/.seed")){
        New-Item -ItemType Directory "$w/.seed" | Out-Null
        Copy-Item "$w/mod/Motions.cs","$w/mod/BattleEffects.cs","$w/tools/game/CombatTest.cs" -Destination "$w/.seed"
    }
    $combat=Get-Content -Raw "$w/.seed/CombatTest.cs"
    $needle='                await PlayerCmd.GainEnergy(20,player);'
    if(!$combat.Contains($needle)){throw "CombatTest entry changed"}
    $exercise=Get-Content -Raw tools/orbits/Exercise.cs
    $combat=$combat.Replace($needle,$needle+[Environment]::NewLine+$exercise)
    $combat=$combat.Replace('if(t>80)throw','if(t>167)throw')
    Set-Content "$w/tools/game/CombatTest.cs" $combat -NoNewline
    if(!$Baseline){
        $m=Get-Content -Raw "$w/.seed/Motions.cs"
        $m=$m.Replace('if(firing && age<1.2f){Fire(StrikeClock(age*1000));return;}if(firing||time>=Duration(current))','if(time>=Duration(current))')
        $m=$m.Replace('StrikePose=>!liveGrip','StrikePose=>DisplayStrike||!liveGrip')
        Set-Content "$w/mod/Motions.cs" $m -NoNewline
        $b=Get-Content -Raw "$w/.seed/BattleEffects.cs"
        $b=$b.Replace('motions.Aim(owner,(float)layer.GetProcessDeltaTime())','motions.Aim(owner,(float)layer.GetProcessDeltaTime(),Rate,hurting)')
        Set-Content "$w/mod/BattleEffects.cs" $b -NoNewline
        Get-ChildItem tools/orbits/*.cs | Where-Object Name -NotIn 'Exercise.cs','Program.cs' | Copy-Item -Destination "$w/mod"
    }
    if(!(Test-Path "$test/GPTRegent/GPTRegent.pck")){
        Expand-Archive dist/0.2.67/GPTRegent-0.2.67.zip $test
    }
    dotnet build "$w/mod/GPTRegent.csproj" -c Release --artifacts-path "$w/artifacts" -p:Smoke=true "-p:GameData=$game/data_sts2_windows_x86_64" "-p:RitsuLibRoot=F:/Steam/steamapps/workshop/content/2868840/3747602295" --ignore-failed-sources -p:UseSharedCompilation=false --nologo
    if($LASTEXITCODE){throw 'Test build failed'}
    Copy-Item "$w/artifacts/bin/GPTRegent/release/GPTRegent.dll" -Destination "$test/GPTRegent" -Force
}finally{Pop-Location}
