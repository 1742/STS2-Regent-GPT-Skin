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
    if(!$Baseline){
        if(!(Test-Path "$w/.seed/Skin.cs")){Copy-Item "$w/mod/Skin.cs" "$w/.seed"}
        $skin=Get-Content -Raw "$w/.seed/Skin.cs"
        $atlas='        var atlas = ClassDB.Instantiate("SpineAtlasResource").AsGodotObject();'
        if(!$skin.Contains($atlas)){throw 'Skin loader changed'}
        $mount=@'
        if(path=="res://gpt_regent/regent-study" && System.Environment.GetEnvironmentVariable("GPT_LORD_STUDY")=="1"){
            var pack=System.IO.Path.GetFullPath("../../lord-orbits/flat.pck").Replace('\\','/');
            if(!ProjectSettings.LoadResourcePack(pack))throw new InvalidOperationException(pack);
            path="res://lord_study/regent-study";
            GD.Print("[study] Lord Spine mounted");
        }
        if(path=="res://gpt_regent/alternate/regent-study" && System.Environment.GetEnvironmentVariable("GPT_FLAT")=="1"){
            var pack=System.IO.Path.GetFullPath("../../astra-c/flat.pck").Replace('\\','/');
            if(!ProjectSettings.LoadResourcePack(pack))throw new InvalidOperationException(pack);
            path="res://astra_c/regent-study";
            GD.Print("[study] C Spine mounted");
        }
'@
        Set-Content "$w/mod/Skin.cs" $skin.Replace($atlas,$mount+[Environment]::NewLine+$atlas) -NoNewline
    }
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
        $b=$b -replace 'motions\.Clear\(\);(\s+const string clip="hurt")','motions.Impact();$1'
        if(!$b.Contains('motions.Impact()')){throw 'Hurt handoff missing'}
        $route='if(card is StrikeRegent regent && SkinSettings.Alternate && !play.CardPlay.IsAutoPlay)motions.Commit(regent);'
        if(!$b.Contains($route)){throw 'Manual card route changed'}
        $b=$b.Replace($route,'if((card is StrikeRegent || clip=="skill") && (SkinSettings.Alternate || System.Environment.GetEnvironmentVariable("GPT_LORD_STUDY")=="1") && !play.CardPlay.IsAutoPlay)motions.Commit(card);')
        Set-Content "$w/mod/BattleEffects.cs" $b -NoNewline
        # The original meteor, impact, shadow, sky and deadlines remain intact.
        # Tame only the duplicate additive pass on very light fabric.
        $meteor=Get-Content -Raw mod/Meteor.cs
        $rim='.29f*(.36f*travel+.64f*flash)'
        if(!$meteor.Contains($rim)){throw 'Meteor rim changed'}
        $meteor=$meteor.Replace($rim,'(host.motions.SoftRim?.135f:.29f)*(.36f*travel+.64f*flash)')
        Set-Content "$w/mod/Meteor.cs" $meteor -NoNewline
        Get-ChildItem tools/orbits/*.cs | Where-Object Name -NotIn 'Exercise.cs','Program.cs','Audit.cs','TrackingAudit.cs' | Copy-Item -Destination "$w/mod"
    }
    if(!(Test-Path "$test/GPTRegent/GPTRegent.pck")){
        Expand-Archive dist/0.2.67/GPTRegent-0.2.67.zip $test
    }
    dotnet build "$w/mod/GPTRegent.csproj" -c Release --artifacts-path "$w/artifacts" -p:Smoke=true "-p:GameData=$game/data_sts2_windows_x86_64" "-p:RitsuLibRoot=F:/Steam/steamapps/workshop/content/2868840/3747602295" --ignore-failed-sources -p:UseSharedCompilation=false --nologo
    if($LASTEXITCODE){throw 'Test build failed'}
    Copy-Item "$w/artifacts/bin/GPTRegent/release/GPTRegent.dll" -Destination "$test/GPTRegent" -Force
}finally{Pop-Location}
