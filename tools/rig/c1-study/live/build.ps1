param([switch]$Chain=$true)
$ErrorActionPreference='Stop'
Set-Location (Resolve-Path "$PSScriptRoot/../../../..")
$work=(Resolve-Path build/c1-motion/live).Path
$game=(Resolve-Path build/grip-live/game).Path
$lib='F:/Steam/steamapps/workshop/content/2868840/3747602295'
$dest=(New-Item -Force -ItemType Directory .godot/game-build/c1-study/GPTRegent).FullName
Copy-Item "$PSScriptRoot/C1.cs.txt" "$work/C1.cs"
$text=Get-Content src/GPTRegent/BattleEffects.cs -Raw
$text=$text.Replace('Motions.DeathFrame(death,deathTime);','Motions.DeathFrame(death,deathTime);motions.C1Death(death,deathTime/DeathDuration);')
$text=$text.Replace('bool hadEffects=playing.Count!=0;','if(death==null)motions.C1(hurting,(float)layer.GetProcessDeltaTime(),Rate);bool hadEffects=playing.Count!=0;')
$text | Set-Content "$work/BattleEffects.cs" -Encoding utf8
$test=Get-Content tools/game/CombatTest.cs -Raw
$test=$test.Replace('private static int leaked;', 'private static int leaked; static bool c1Zone; static bool C1Zone(ref bool __result){__result=c1Zone;return false;}')
$exercise=Get-Content "$PSScriptRoot/Drag.cs.txt" -Raw
if($Chain){
    $layers="$work/frames/fx-death161.png"
    if(!(Test-Path $layers) -or (Get-Item "$PSScriptRoot/../stage.mjs","$PSScriptRoot/../dissolve.mjs" | Where-Object LastWriteTime -gt (Get-Item $layers).LastWriteTime)){
        & node tools/rig/c1-study/stage.mjs guard command power dispatch sweep death --layers
        if($LASTEXITCODE){throw "Layer export failed"}
    }
    Copy-Item "$PSScriptRoot/Mix.cs.txt" "$work/Mix.cs"
    Copy-Item "$PSScriptRoot/bones.gdshader" $work
    $puppet=Get-Content src/GPTRegent/Puppet.cs -Raw
    $start=$puppet.IndexOf('#if C1_LOCAL',$puppet.IndexOf('internal void Draw(bool props=true)'))
    $end=$puppet.IndexOf('if(props){',$start)
    $puppet.Remove($start,$end-$start).Replace('void LordBody(bool open){','internal float BlendDuration=>Duration; void LordBody(bool open){') | Set-Content "$work/Puppet.cs" -Encoding utf8
    $exercise="int chainEnd=0;`n"+$exercise.Substring(0,$exercise.IndexOf('if(!hand.Cards.OfType<Venerate>'))+(Get-Content "$PSScriptRoot/Chain.cs.txt" -Raw)
    $test=$test.Replace('var seen=BattleEffects.Events.Where','var seen=BattleEffects.Events.Skip(chainEnd).Where')
    $test=$test.Replace('orb.Position.DistanceTo(anchor+new Vector2(0,-32.53f))>4','orb.Position.DistanceTo(orb.GetMeta("c1_wrist").AsVector2()+new Vector2(12.3f,-36.08f))>4')
}
$test=$test.Replace('if(gallery){await Gallery();return;}',"if(gallery){await Gallery();return;}`n"+$exercise)
$test | Set-Content "$work/CombatTest.cs" -Encoding utf8
dotnet build src/GPTRegent/GPTRegent.csproj -c Release --artifacts-path "$work/artifacts" -p:Smoke=true -p:Workshop=true -p:GpuActors=true -p:GpuFxCache=true "-p:GameData=$game/data_sts2_windows_x86_64" "-p:RitsuLibRoot=$lib" "-p:CustomAfterMicrosoftCommonTargets=$PSScriptRoot/study.targets" "-p:C1Work=$work" "-p:C1Chain=$($Chain.IsPresent)" --source "$env:USERPROFILE/.nuget/packages"
if($LASTEXITCODE){throw 'C1 test build failed'}
Copy-Item "$work/artifacts/bin/GPTRegent/release/GPTRegent.dll" $dest
foreach($f in 'GPTRegent.json','GPTRegent.pck','astra.start.ogv','astra.loop.ogv','lord.start.ogv','lord.loop.ogv'){
 Copy-Item "build/local-078/content/GPTRegent/$f" $dest
}
