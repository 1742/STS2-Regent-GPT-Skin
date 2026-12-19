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
        $b=$b.Replace('if(death==null && effectsEnabled)motions.Aim(owner,(float)layer.GetProcessDeltaTime())','if(death==null)motions.Aim(owner,(float)layer.GetProcessDeltaTime(),Rate,hurting,effectsEnabled)')
        $b=$b -replace 'motions\.Clear\(\);(\s+const string clip="hurt")','motions.Impact();$1'
        if(!$b.Contains('motions.Impact()')){throw 'Hurt handoff missing'}
        $route='if(card is StrikeRegent regent && SkinSettings.Alternate && !play.CardPlay.IsAutoPlay)motions.Commit(regent);'
        if(!$b.Contains($route)){throw 'Manual card route changed'}
        $b=$b.Replace($route,'if(motions.HasActor && !dragon && clip=="attack" && (card is not Comet || !cometPatched || !Strike.Ready))motions.Commit(card);')
        $plain='if(!effectsEnabled){motions.Play(clip,false);return;}'
        if(!$b.Contains($plain)){throw 'Effects branch changed'}
        # Route all generic skills before the effects switch, including automatic plays.
        $b=$b.Replace($plain,'if(motions.HasActor && clip=="skill"){motions.Commit(card);Trace("wheel "+card.GetType().Name+" auto="+play.CardPlay.IsAutoPlay+" effects="+effectsEnabled);return;}
                            if(!effectsEnabled){if(motions.HasActor && clip=="attack")motions.Commit(card);else motions.Play(clip,false);return;}')
        $b=$b.Replace('bool effectsEnabled=SkinSettings.Enabled(SkinSettings.Effects);','bool effectsEnabled=System.Environment.GetEnvironmentVariable("GPT_ORBIT_NO_FX")!="1" && SkinSettings.Enabled(SkinSettings.Effects);')
        # Comet starts on its missile callback. Commit consumes any already
        # illustrated manual release and still works for an automatic play.
        if(!(Test-Path "$w/.seed/CometEffect.cs")){Copy-Item "$w/mod/CometEffect.cs" "$w/.seed"}
        $comet=Get-Content -Raw "$w/.seed/CometEffect.cs"
        $launch='host.motions.Play("attack",true);'
        $comet=$comet.Replace('if(host.motions.HasActor)host.motions.Commit(play.Card);else '+$launch,$launch)
        if(!$comet.Contains($launch)){throw 'Comet launch changed'}
        Set-Content "$w/mod/CometEffect.cs" $comet.Replace($launch,'if(host.motions.HasActor)host.motions.Commit(play.Card);else '+$launch) -NoNewline
        $finish='if(latest is CardPlayFinishedEntry finished)Execution.Finished(finished.CardPlay);'
        if(!$b.Contains($finish)){throw 'Card finish hook changed'}
        $b=$b.Replace($finish,'if(latest is CardPlayFinishedEntry finished){motions.FinishVolley(finished.CardPlay.Card);Execution.Finished(finished.CardPlay);}')
        Set-Content "$w/mod/BattleEffects.cs" $b -NoNewline
        # Mirror the real VFX contact, once per wave even with multiple targets.
        foreach($fx in 'Dust','Pulse','Lance'){
            if(!(Test-Path "$w/.seed/$fx.cs")){Copy-Item "$w/mod/$fx.cs" "$w/.seed"}
            $source=Get-Content "$w/.seed/$fx.cs" -Raw
            $hook,$card=switch($fx){
                Dust {'Trace($"dust contact {number}");';'Stardust'}
                Pulse {'Trace($"pulse impact {launched} age={age}");';'Radiate'}
                Lance {'Trace($"lance hit {hits}/{count} age={age} depth={depth}");';'HeavenlyDrill'}
            }
            if(!$source.Contains($hook)){throw "$fx contact hook changed"}
            Set-Content "$w/mod/$fx.cs" $source.Replace($hook,"{host.motions.Contact<MegaCrit.Sts2.Core.Models.Cards.$card>();$hook}") -NoNewline
        }
        # The original meteor, impact, shadow, sky and deadlines remain intact.
        # Tame only the duplicate additive pass on very light fabric.
        if(!(Test-Path "$w/.seed/Meteor.cs")){Copy-Item "$w/mod/Meteor.cs" "$w/.seed"}
        $meteor=Get-Content -Raw "$w/.seed/Meteor.cs"
        $rim='.29f*(.36f*travel+.64f*flash)'
        $meteor=$meteor.Replace('(host.motions.SoftRim?.135f:.29f)*(.36f*travel+.64f*flash)',$rim)
        if(!$meteor.Contains($rim)){throw 'Meteor rim changed'}
        $meteor=$meteor.Replace($rim,'(host.motions.SoftRim?.135f:.29f)*(.36f*travel+.64f*flash)')
        Set-Content "$w/mod/Meteor.cs" $meteor -NoNewline
        # Refresh the shared actor even when reusing a study workspace.
        foreach($item in ([xml](Get-Content tools/orbits/Actor.props -Raw)).Project.ItemGroup.Compile){
            Copy-Item "src/GPTRegent/$([IO.Path]::GetFileName($item.Include))" "$w/mod"
        }
        Get-ChildItem tools/orbits/*.cs | Where-Object Name -NotIn 'Exercise.cs','Program.cs','Audit.cs','TrackingAudit.cs' | Copy-Item -Destination "$w/mod"
    }
    if(!(Test-Path "$test/GPTRegent/GPTRegent.pck")){
        Expand-Archive backups/releases/0.2.67/GPTRegent-0.2.67.zip $test
    }
    dotnet build "$w/mod/GPTRegent.csproj" -c Release --artifacts-path "$w/artifacts" -p:Smoke=true "-p:GameData=$game/data_sts2_windows_x86_64" "-p:RitsuLibRoot=F:/Steam/steamapps/workshop/content/2868840/3747602295" --ignore-failed-sources -p:UseSharedCompilation=false --nologo
    if($LASTEXITCODE){throw 'Test build failed'}
    Copy-Item "$w/artifacts/bin/GPTRegent/release/GPTRegent.dll" -Destination "$test/GPTRegent" -Force
}finally{Pop-Location}
