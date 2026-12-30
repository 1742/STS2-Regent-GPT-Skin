using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Combat.History.Entries;
using MegaCrit.Sts2.Core.Commands.Builders;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Models.Powers;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Saves;
using MegaCrit.Sts2.Core.Settings;
using MegaCrit.Sts2.Core.ValueProps;

namespace GPTRegent;

// Coordinates below use the preview's 720p units. Godot applies encounter zoom,
// viewport scaling and camera motion to the entire creature subtree.
internal sealed partial class BattleEffects
{
    private const float Scale = 1.5f;
    private static readonly Dictionary<Creature,BattleEffects> Active = new();
    private static readonly Dictionary<string,ImageTexture> Sheets = new();
    private readonly Node2D layer,body,back,front;
    private readonly List<Animation> playing = new();
    private readonly Creature owner;
    private Motions motions;
#if C1_LOCAL
    private Node2D Artwork=>motions.Artwork;
#else
    private Node2D Artwork=>body;
#endif
    private readonly bool useEffects=SkinSettings.Enabled(SkinSettings.Effects);
#if VOID_LORD
    private bool effectsEnabled=>useEffects && form==null;
#else
    private bool effectsEnabled=>useEffects;
#endif
    private VoidWings? wings;
    private CardPlayStartedEntry? lastPlay;
    private bool hurting,closingEyes;
    private Sprite2D? death;
    private static float DeathDuration=>Motions.Duration("death");
    private DamageReceivedEntry? lastDamage;
    private static bool Live(Node? n) => GodotObject.IsInstanceValid(n) && n!.IsInsideTree() && !n.IsQueuedForDeletion();
    private static FastModeType Speed => SaveManager.Instance.PrefsSave.FastMode;
    private static float Rate => Speed switch { FastModeType.Fast=>1.55f,FastModeType.Instant=>2.4f,_=>1f };

    public static void Init()
    {
        try{HitPlans.Install();Execution.CanForecast=true;}
        catch(Exception e){GD.PushError("[GPTRegent] attack count hook ",e);}
        try{
            // Mirror before attack effects convert their targets to local coordinates.
            new Harmony("gpt.regent.cosmetic.facing").Patch(
                AccessTools.Method(typeof(SurroundedPower),"FaceDirection"),
                postfix:new HarmonyMethod(typeof(BattleEffects),nameof(OnFacing)));
        }catch(Exception e){GD.PushError("[GPTRegent] facing hook ",e);}
        try{Dot.Install();}catch(Exception e){GD.PushError("[GPTRegent] keeping original minions ",e);}
        try{Blades.Install();}catch(Exception e){GD.PushError("[GPTRegent] blade hooks ",e);}
        try
        {
            var hooks=new Harmony("gpt.regent.cosmetic.death");
            hooks.Patch(AccessTools.Method(typeof(NCreature),nameof(NCreature.StartDeathAnim)),
                postfix:new HarmonyMethod(typeof(BattleEffects),nameof(OnDeath)));
            hooks.Patch(AccessTools.Method(typeof(NCreature),nameof(NCreature.StartReviveAnim)),
                postfix:new HarmonyMethod(typeof(BattleEffects),nameof(OnRevive)));
        }
        catch(Exception e){GD.PushError("[GPTRegent] death hooks ",e);}
        try
        {
            new Harmony("gpt.regent.cosmetic.strike").Patch(
                AccessTools.Method(typeof(AttackCommand),nameof(AttackCommand.WithHitFx)),
                prefix:new HarmonyMethod(typeof(BattleEffects),nameof(ReplaceImpact)));
            try{PatchCrush();}catch(Exception e){GD.PushError("[GPTRegent] keeping original Crush Under ",e);}
        }
        catch(Exception e){ GD.PushError("[GPTRegent] keeping original attack FX ",e); }
        try{PatchMissile(typeof(Bombardment));}catch(Exception e){GD.PushError("[GPTRegent] keeping original Bombardment ",e);}
        try{PatchMissile(typeof(GuidingStar));}catch(Exception e){GD.PushError("[GPTRegent] keeping original Guiding Star ",e);}
        try{PatchDyingStar();}catch(Exception e){GD.PushError("[GPTRegent] keeping original Dying Star slash ",e);}
        try{PatchComet();}catch(Exception e){GD.PushError("[GPTRegent] keeping original comet ",e);}
    }

    private static void OnFacing(SurroundedPower __instance){
        if(Active.TryGetValue(__instance.Owner,out var host) && Live(host.layer))
            host.Face(__instance.Facing);
    }

    private void Face(SurroundedPower.Direction direction){
        // Reflect around the stock character origin, including the artwork offset.
        float x=direction==SurroundedPower.Direction.Left?-1:1;
        layer.Transform=new Transform2D(new Vector2(x,0),Vector2.Down,new Vector2(-8*x,-6));
    }

    public static void Attach(NCreature actor,Node2D layer,Node2D body)
    {
        try
        {
            foreach(var name in new[]{"guard_back","guard_front"})
            {
                if(Sheets.ContainsKey(name))continue;
                Sheets.Add(name,LoadEffectSheet(name));
            }
            try{Breath.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping original breath cards ",e);}
            CrystalWall.Load();
            Mantle.Load();
            LoadWriting();
            try{Lance.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping original lance ",e);}
            try{Hammer.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping original hammer ",e);}
            try{Mass.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping original Supermassive ",e);}
            try{Lunar.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping original Lunar Blast ",e);}
            try{Seven.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping original Seven Stars ",e);}
            try{Pulse.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping original pulse ",e);}
            try{Rift.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping original cuts ",e);}
            try{Starlight.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping original stars ",e);}
            try{Strike.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping stock slash ",e);}
            try{Bombard.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping stock bombardment ",e);}
            try{Shower.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping original shower ",e);}
            try{Landing.Load();}catch(Exception e){GD.PushError("[GPTRegent] keeping original landing ",e);}
            Active[actor.Entity]=new BattleEffects(actor.Entity,layer,body);
            Execution.WarmUp(actor.Entity,layer);
            try{
                Blades.Load();
                if(AppearanceOwner.Managed)Blades.Restore(actor);
            }catch(Exception e){GD.PushError("[GPTRegent] keeping stock blades ",e);}
        }
        catch(Exception e){ GD.PushError("[GPTRegent] FX unavailable ",e); throw; }
    }

    private BattleEffects(Creature owner,Node2D layer,Node2D body)
    {
        this.owner=owner;this.layer=layer;this.body=body;
        Face(owner.GetPower<SurroundedPower>()?.Facing??SurroundedPower.Direction.Right);
        motions=new Motions(layer,body);
#if C1_LOCAL
        if(SkinSettings.Alternate)motions.EnableC1();
#if LORD_LOCAL
        else motions.EnableLord(layer);
#endif
#endif
#if WARDROBE
        PrepareSecond();
#endif
        try{if(effectsEnabled)wings=new VoidWings(owner,layer,body);}
        catch(Exception e){GD.PushError("[GPTRegent] keeping original Void Form ",e);}
        back=new Node2D{Name="SkyBack",Scale=Vector2.One*Scale};
        front=new Node2D{Name="SkyFront",Scale=Vector2.One*Scale};
        layer.AddChild(back);layer.MoveChild(back,body.GetIndex());layer.AddChild(front);
        var tree=layer.GetTree();
        var history=CombatManager.Instance.History;
        // The game adds this sprite immediately before recording positive block.
        // Match that exact frame, combat container and owner before hiding it.
        CardPlayStartedEntry? pendingGuard=null;
        BlockGainedEntry? lastBlock=null;
        Sprite2D? shield=null;
        ulong shieldFrame=0;
        void Added(Node node)
        {
            if(node is Sprite2D s && s.SceneFilePath=="res://scenes/vfx/vfx_block.tscn"){
                shield=s;shieldFrame=Engine.GetProcessFrames();
            }
        }
        void Changed()
        {
            try
            {
                var latest=history.Entries.LastOrDefault();
                if(latest is CardPlayStartedEntry play && play!=lastPlay && death==null && play.CardPlay.Player.Creature==owner){
                    lastPlay=play;
                    void StartVisuals(){
#if VOID_LORD
                        if(TryForm(play)){
                            pendingGuard=Motions.Select(play.CardPlay.Card)=="guard"&&!play.CardPlay.IsAutoPlay&&play.CardPlay.IsFirstInSeries ? play : null;
                            return;
                        }
#endif
                        if(play.CardPlay.Card is SovereignBlade && blades!=null){
                            if(!play.CardPlay.IsFirstInSeries){Trace("blade replay");return;}
                            blades.Launch(play.CardPlay.Target);
                        }
                        var clip=Motions.Select(play.CardPlay.Card);
                        // Wait for this exact manual play to grant positive block to its owner.
                        pendingGuard=clip=="guard"&&!play.CardPlay.IsAutoPlay&&play.CardPlay.IsFirstInSeries ? play : null;
                        if(clip!=null&&clip!="guard"){
                            transformed?.Release();
                            var card=play.CardPlay.Card;
                            if(clip=="skill" || (!effectsEnabled && clip=="attack")){motions.Commit(card);return;}
                            if(!effectsEnabled){motions.Play(clip);return;}
                            if(clip=="power"&&wings?.Cast(card is VoidForm)==true)clip="powerBody";
                            bool dragon=card is CrushUnder && crushPatched && StartLanding(play.CardPlay)!=null;
                            if(card is AstralPulse or DyingStar)StartPulse(play.CardPlay);
                            if(!dragon && (card is not Comet || !cometPatched || !Strike.Ready))
                            {
                                if(clip=="attack")motions.Commit(card);
                                else motions.Play(clip);
                            }
                            if(card is Supermassive)Mass.Start(this,play.CardPlay);
                            Trace("play "+(dragon?"landing":clip)+" "+card.GetType().Name);
                        }
                    }
                    if(!useEffects || !Execution.TakePlay(play.CardPlay,StartVisuals))StartVisuals();
                }
                if(latest is CardPlayFinishedEntry finished)Execution.Finished(finished.CardPlay);
                if(latest is CardPlayFinishedEntry lunarEnd && lunarEnd.CardPlay.Card is LunarBlast)
                    foreach(var fx in playing.OfType<Lunar>())if(fx.Play==lunarEnd.CardPlay)fx.Finish();
                if(latest is CardPlayFinishedEntry ended && ended.CardPlay.Card is SevenStars)
                    foreach(var fx in playing.OfType<Seven>())if(fx.Play==ended.CardPlay)fx.Finish();
                if(latest is CardPlayFinishedEntry done && done.CardPlay==pendingGuard?.CardPlay)pendingGuard=null;
#if COMBAT_TEST
                if(latest is DamageReceivedEntry hit && hit.Dealer==owner && playing.OfType<Mass>().Any(f=>f.Play.Target==hit.Receiver))
                    Trace("mass damage "+hit.Result.UnblockedDamage);
#endif
#if VOID_LORD
                if(form!=null && latest is DamageReceivedEntry impact && impact.Dealer==owner && impact.Receiver!=owner)
                    form.Impact(impact);
#endif
                if(latest is DamageReceivedEntry damage && damage.Receiver==owner && damage!=lastDamage)
                {
                    lastDamage=damage;
                    var result=damage.Result;
                    Trace($"damage hp={result.UnblockedDamage} blocked={result.BlockedDamage}");
                    if(death==null && owner.IsAlive && result.UnblockedDamage>0 && !result.WasFullyBlocked && damage.Dealer!=owner &&
                       !result.Props.HasFlag(ValueProp.SkipHurtAnim)){
#if VOID_LORD
                        if(form!=null)form.Hurt();else
#endif
                        PlayHurt();
                    }
                    if(effectsEnabled && death==null && result.BlockedDamage>0 && result.Props.IsPoweredAttack() &&
                       damage.Dealer is {} dealer && owner.GetPower<ReflectPower>()!=null)
                        ShowReflection(dealer);
                }
                // Delayed, passive and allied block may have no local card play.
                if(latest is BlockGainedEntry block && block!=lastBlock && block.Receiver==owner && block.Amount>0 && death==null)
                {
                    lastBlock=block;
                    bool manual=pendingGuard!=null&&block.CardPlay==pendingGuard.CardPlay;
#if VOID_LORD
                    if(form!=null){
                        if(manual)pendingGuard=null;
                        form.Block(manual);
                    }else
#endif
                    {
                        bool write=manual && effectsEnabled && writing!=null && block.CardPlay?.Card is CosmicIndifference;
                        if(manual){
                            pendingGuard=null;
                            transformed?.Release();
                            motions.Play(write?"writing":"guard");
                            Trace((write?"play writing ":"play guard ")+block.CardPlay!.Card.GetType().Name);
                        }
                        if(!effectsEnabled)return;
                        if(write){
                            if(playing.OfType<Guard>().FirstOrDefault() is {} sphere){sphere.Free();playing.Remove(sphere);}
                        }else ShowGuard(manual,block);
                    }
                    var actor=NCombatRoom.Instance?.GetCreatureNode(owner);
                    if(shieldFrame==Engine.GetProcessFrames() && Live(shield) && Live(actor) &&
                       shield!.GetParent()==owner.GetVfxContainer() &&
                       shield.GlobalPosition.DistanceSquaredTo(actor!.VfxSpawnPosition)<1){
                        shield.Hide();
                        shield=null;
                        Trace("matched block sprite");
                    }
                    Trace("guard");
                }
            }
            catch(Exception e){GD.PushError("[GPTRegent] combat feedback ",e);}
        }
        history.Changed+=Changed;
        tree.NodeAdded+=Added;
        tree.ProcessFrame+=Update;
        // Defeat reparents the layer, so it can leave the tree twice.
        layer.TreeExiting+=Detach;
        void Detach(){
            layer.TreeExiting-=Detach;
            history.Changed-=Changed;
            tree.NodeAdded-=Added;
            tree.ProcessFrame-=Update;
#if VOID_LORD
            EndForm();
#endif
            wings?.Hide(AppearanceOwner.Managed && death==null);
            if(Active.GetValueOrDefault(owner)==this)Active.Remove(owner);
            foreach(var fx in playing)fx.Free();
            playing.Clear();
            blades=null;
            if(Active.Count==0)FrameCache.Clear();
        }
    }

    // Only substitute the stock visual on the matching command. The engine calls
    // its custom hit factory after target resolution, immediately before damage.
    private static void ReplaceImpact(AttackCommand __instance,ref string? vfx,ref string? sfx,ref string? tmpSfx)
    {
        try
        {
            if(__instance.CardPlay is not {} play || __instance.ModelSource!=play.Card ||
               !Active.TryGetValue(play.Player.Creature,out var host) || !host.useEffects || !Live(host.layer))return;
            if(Execution.Waiting(play))return;
            if(Execution.Replacing(play)){vfx=sfx=tmpSfx=null;return;}
#if VOID_LORD
            if(host.form!=null){vfx=null;return;}
#endif
            if(play.Card is Supermassive && vfx=="vfx/vfx_attack_slash" && host.playing.OfType<Mass>().Any(f=>f.Play==play)){
                vfx=null;Trace("mass replace slash");return;
            }
            if(play.Card is Stardust && vfx=="vfx/vfx_starry_impact" && host.death==null){
                Dust.Bind(__instance,host);
                vfx=null;
                return;
            }
            if(play.Card is LunarBlast && vfx=="vfx/vfx_attack_blunt" && Lunar.Bind(__instance,host,play)){
                vfx=null;
                return;
            }
            if(play.Card is SevenStars && vfx=="vfx/vfx_starry_impact" && Seven.Bind(__instance,host,play)){
                vfx=null;
                return;
            }
            if(play.Card is MinionStrike && vfx=="vfx/vfx_attack_slash" && play.Target is {} dotTarget &&
               Dot.Launch(host,dotTarget,.20f) is {} dot){
                __instance.WithHitVfxNode(_=>{dot.Contact();return null;});
                vfx=null;
                return;
            }
            if(host.blades!=null && play.Card is SovereignBlade && vfx=="vfx/vfx_giant_horizontal_slash"){
                Trace("blade replace horizontal");
                vfx=null;
                return;
            }
            if(Breath.Ready && host.death==null && play.Card is Hegemony or Devastate &&
               vfx==(play.Card is Hegemony?"vfx/vfx_attack_slash":"vfx/vfx_attack_blunt") &&
               play.Target is {} breathTarget && NCombatRoom.Instance?.GetCreatureNode(breathTarget) is {} breathNode && Live(breathNode)){
                var breath=new Breath(host,breathNode);
                host.playing.Add(breath);
                __instance.WithHitVfxNode(_=>{breath.Damage();return null;});
                vfx=null;
                return;
            }
            if(Lance.Ready && play.Card is CrescentSpear or HeavenlyDrill &&
               vfx==(play.Card is CrescentSpear?"vfx/vfx_starry_impact":"vfx/vfx_giant_horizontal_slash") &&
               play.Target is {} lanceTarget && NCombatRoom.Instance?.GetCreatureNode(lanceTarget) is {} lanceNode && Live(lanceNode)){
                Lance.Bind(__instance,host,lanceNode,lanceTarget);
                vfx=null;
                return;
            }
            if(Hammer.Ready && play.Card is WroughtInWar or BeatIntoShape or HeirloomHammer &&
               vfx=="vfx/vfx_attack_blunt" && play.Target is {} hammerTarget &&
               NCombatRoom.Instance?.GetCreatureNode(hammerTarget) is {} victimNode && Live(victimNode)){
                var hammer=new Hammer(host,victimNode);
                host.playing.Add(hammer);
                __instance.WithHitVfxNode(_=>{
                    if(host.playing.Contains(hammer))hammer.Contact();
                    return null;
                });
                vfx=null;
                return;
            }
            if(play.Card is AstralPulse or DyingStar or Radiate && vfx=="vfx/vfx_starry_impact" && Pulse.Ready){
                // Radiate can resolve with zero attacks. Create its star only on a real windup.
                var pulse=host.playing.OfType<Pulse>().LastOrDefault(p=>p.Play==play);
                if(pulse==null && (play.Card is not Radiate || host.death!=null))return;
                __instance.WithAttackerFx(()=>{
                    try{
                        if(play.Card is Radiate && (pulse==null||!host.playing.Contains(pulse)))pulse=host.StartPulse(play);
                        if(pulse!=null&&host.playing.Contains(pulse))pulse.Begin();
                    }
                    catch(Exception e){GD.PushError("[GPTRegent] pulse launch ",e);}
                    return null;
                });
                __instance.WithHitVfxNode(actual=>{
                    try{if(pulse!=null&&host.playing.Contains(pulse))pulse.Hit(actual);}
                    catch(Exception e){GD.PushError("[GPTRegent] pulse impact ",e);}
                    return null;
                });
                vfx=null;
                return;
            }
            if(play.Card is Bombardment && vfx=="vfx/vfx_attack_blunt" &&
                host.playing.OfType<Bombard>().FirstOrDefault(f=>ReferenceEquals(f.Play,play)) is {} bomb){
                __instance.WithHitVfxNode(actual=>{
                    try{if(host.playing.Contains(bomb))bomb.Contact(actual);}
                    catch(Exception e){GD.PushError("[GPTRegent] bombardment impact ",e);}
                    return null;
                });
                vfx=null;
                Trace("bombardment blunt replaced");
                return;
            }
            if(Rift.Ready && play.Card is PhotonCut or GammaBlast &&
               vfx==(play.Card is PhotonCut?"vfx/vfx_attack_slash":"vfx/vfx_giant_horizontal_slash") &&
               play.Target is {} aim && NCombatRoom.Instance?.GetCreatureNode(aim) is {} foe && Live(foe)){
                var cut=new Rift(host,foe);
                host.playing.Add(cut);
                __instance.WithHitVfxNode(_=>{
                    try{if(host.playing.Contains(cut))cut.Contact();}
                    catch(Exception e){GD.PushError("[GPTRegent] rift contact ",e);}
                    return null;
                });
                vfx=null;
                return;
            }
            if(Starlight.Ready && play.Card is ShiningStrike or SolarStrike or MakeItSo or CelestialMight &&
               vfx==(play.Card is SolarStrike?"vfx/vfx_attack_slash":"vfx/vfx_starry_impact") &&
               play.Target is {} enemy && NCombatRoom.Instance?.GetCreatureNode(enemy) is {} node && Live(node)){
                Starlight? volley=null;
                __instance.WithAttackerFx(()=>{
                    try{
                        if(!Live(host.layer)||!Live(node))return null;
                        if(volley==null||!host.playing.Contains(volley)){
                            volley=new Starlight(host);
                            host.playing.Add(volley);
                        }
                        volley.Launch(node);
                    }catch(Exception e){GD.PushError("[GPTRegent] star launch ",e);}
                    return null;
                });
                vfx=null;
                return;
            }
            bool landingHit=play.Card switch {
                CrashLanding or CrushUnder => vfx=="vfx/vfx_heavy_blunt",
                KnockoutBlow => vfx=="vfx/vfx_attack_blunt",
                KinglyPunch or KinglyKick => vfx=="vfx/vfx_attack_slash",
                _ => false
            };
            if(landingHit){
                var landing=play.Card is CrushUnder ? host.LandingFor(play) : host.StartLanding(play);
                if(landing!=null){
                    __instance.WithHitVfxNode(_=>{
                        try{if(host.playing.Contains(landing))landing.Contact();}
                        catch(Exception e){GD.PushError("[GPTRegent] landing contact ",e);}
                        return null;
                    });
                    vfx=null;
                }
                return;
            }
            if(play.Card is MeteorShower && vfx=="vfx/vfx_attack_blunt" && Shower.Ready){
                var enemies=NCombatRoom.Instance?.CreatureNodes.Where(n=>n.Entity.IsEnemy&&n.Entity.IsAlive).ToArray();
                if(enemies is {Length:>0}){
                    host.playing.Add(new Shower(host,enemies));
                    vfx=null;
                }
                return;
            }
            if(play.Card is StrikeRegent && vfx=="vfx/vfx_attack_slash" &&
               play.Target is {} strikeTarget && NCombatRoom.Instance?.GetCreatureNode(strikeTarget) is {} strikeNode && Live(strikeNode)){
                void BindStrike(Animation effect,Action<Creature> hit){
                    host.playing.Add(effect);
                    __instance.WithHitVfxNode(actual=>{
                        try{if(host.playing.Contains(effect))hit(actual);}
                        catch(Exception e){GD.PushError("[GPTRegent] strike impact ",e);}
                        return null;
                    });
                }
                Trace("launch");
                var drop=new StarDrop(host,strikeNode);
                BindStrike(drop,drop.Hit);vfx=null;return;
            }
            string? stock=play.Card switch {
                FallingStar=>"vfx/vfx_starry_impact",
                CollisionCourse=>"vfx/vfx_attack_blunt",
                _=>null
            };
            if(!Strike.Ready || stock==null || vfx!=stock || play.Target is not {} target)return;
            var victim=NCombatRoom.Instance?.GetCreatureNode(target);
            if(!Live(victim))return;
            var fx=new Strike(host,victim!);
            host.playing.Add(fx);
            __instance.WithHitVfxNode(actual=>{
                try { if(host.playing.Contains(fx))fx.Hit(actual); }
                catch(Exception e){ GD.PushError("[GPTRegent] impact ",e); }
                return null;
            });
            vfx=null;
            // 0.114 passes this loose MP3 as an FMOD event on Falling Star.
            if(play.Card is FallingStar && sfx=="blunt_attack.mp3" && tmpSfx==null){
                tmpSfx=sfx;sfx=null;
            }
            Trace("launch");

        }
        catch(Exception e){ GD.PushError("[GPTRegent] strike ",e); }
    }

#if COMBAT_TEST
    internal static readonly List<(string Name,ulong Time)> Events=new();
#endif
    [System.Diagnostics.Conditional("COMBAT_TEST")]
    private static void Trace(string name)
    {
#if COMBAT_TEST
        var now=Time.GetTicksMsec();
        Events.Add((name,now));
        GD.Print("[fx] ",name," ",now);
#endif
    }

    private void PlayHurt()
    {
        if(!Live(body))return;
        var state=body.Call("get_animation_state").AsGodotObject();
        var previous=hurting?state.Call("get_current",2).AsGodotObject():null;
        double time=previous?.Call("get_track_time").AsDouble()??1;
        transformed?.Release();
        motions.Impact();
        const string clip="hurt";
        state.Call("set_animation",clip,false,2);
        var entry=state.Call("get_current",2).AsGodotObject();
        if(entry.HasMethod("set_mix_blend"))entry.Call("set_mix_blend",3);
        entry.Call("set_time_scale",Rate);
        entry.Call("set_mix_duration",time < .75 ? .065f : 0f);
        hurting=true;
        state.Call("set_animation","hurt_eyes",false,3);
        var eyes=state.Call("get_current",3).AsGodotObject();
        eyes.Call("set_mix_duration",0f);
        eyes.Call("set_time_scale",Rate);
        closingEyes=true;
        Trace(clip);
    }

    private static void Finish(GodotObject state,int track,ref bool active)
    {
        if(!active)return;
        var entry=state.Call("get_current",track).AsGodotObject();
        if(entry!=null && !entry.Call("is_complete").AsBool())return;
        if(entry!=null)state.Call("clear_track",track);
        active=false;
        Trace("clear "+track);
    }

    private static void OnDeath(NCreature __instance)
    {
        if(!Active.TryGetValue(__instance.Entity,out var host)||!Live(host.body)||host.death!=null)return;
        try
        {
            host.transformed?.Release();
#if VOID_LORD
            host.EndForm();
#endif
            host.wings?.Hide();
            host.death=host.motions.StartDeath(host.layer);
            // The combat history is detached on defeat. Bind playback to the
            // sprite that travels with the character into the results screen.
            host.death.CreateTween().SetPauseMode(Tween.TweenPauseMode.Process)
                .TweenMethod(Callable.From<float>(host.UpdateDeath),0f,DeathDuration,DeathDuration/Rate);
            Trace("death begin");
        }
        catch(Exception e){host.Restore();GD.PushError("[GPTRegent] death ",e);}
    }

    private static void OnRevive(NCreature __instance)
    {
        if(Active.TryGetValue(__instance.Entity,out var host)&&Live(host.body)&&host.death!=null)host.Restore();
    }

    private void Restore()
    {
        death?.QueueFree();death=null;
        layer.GetNode<Polygon2D>("Shadow").Modulate=Colors.White;
        transformed?.Release();
        motions.Clear();
        Trace("death reset");
    }

    private void UpdateDeath(float deathTime)
    {
        if(!Live(death)||!death!.Visible)return;
        Motions.DeathFrame(death,deathTime);
#if C1_LOCAL
        motions.DeathC1(death,deathTime/DeathDuration);
#endif
        layer.GetNode<Polygon2D>("Shadow").Modulate=new Color(1,1,1,1-Mathf.SmoothStep(.26f,3.92f,deathTime));
        if(deathTime>=DeathDuration){death.Hide();Trace("death end");}
    }

    private void Update()
    {
        if(death!=null && owner.IsAlive)Restore();
        if(CombatManager.Instance.IsPaused || layer.GetTree().Paused)return;
#if VOID_LORD
        if(UpdateForm())return;
#endif
        if((hurting||closingEyes)&&Live(body)){
            var state=body.Call("get_animation_state").AsGodotObject();
            Finish(state,3,ref closingEyes);
            Finish(state,2,ref hurting);
        }
        if(death==null){
            float dt=(float)layer.GetProcessDeltaTime();
            motions.Step(dt,Rate);
            motions.Aim(owner,dt,Rate,hurting,effectsEnabled);
#if C1_LOCAL
            motions.StepC1(dt,hurting,Rate);
#endif
        }
        bool hadEffects=playing.Count!=0;
        float light=0;
        int mantleTick=-1;
        for(int i=playing.Count-1;i>=0;i--)
        {
            var fx=playing[i];
            try
            {
                if(fx.Step((float)layer.GetProcessDeltaTime())){
                    if(fx is Mantle mantle)mantleTick=mantle.VoidTick;
                    light=Math.Max(light,fx.Light);continue;
                }
            }
            catch(Exception e){GD.PushError("[GPTRegent] animation ",e);}
            fx.Free();playing.RemoveAt(i);
        }
        if(hadEffects)body.SelfModulate=new Color(1+light*.16f,1+light*.10f,1+light*.17f,1);
#if C1_LOCAL
        motions.TintC1(light);
#endif
        if(death==null&&wings!=null){
            try{wings.Step((float)layer.GetProcessDeltaTime(),Rate,motions,mantleTick);}
            catch(Exception e){wings.Hide(fallback:true);wings=null;GD.PushError("[GPTRegent] Void Form ",e);}
        }
    }

    private abstract class Animation
    {
        protected readonly List<Node> nodes=new();
        public float Light {get;protected set;}
        public abstract bool Step(float delta);
        public virtual void Free(){foreach(var n in nodes)if(Live(n))n.QueueFree();}
        protected Sprite2D Sprite(Node2D parent,string name,Vector2 position)
        {
            var s=new Sprite2D{Texture=Sheets[name],RegionEnabled=true,RegionFilterClipEnabled=true,
                Position=position,Visible=false,TextureFilter=CanvasItem.TextureFilterEnum.Linear};
            nodes.Add(s);parent.AddChild(s);return s;
        }
        protected static void Frame(Sprite2D s,float frame,int count)
        {
            if(!Live(s))return;
            int i=Mathf.RoundToInt(frame);
            s.Visible=i>=0&&i<count;
            if(!s.Visible)return;
            int size=s.Texture.GetWidth()/8;
            s.RegionRect=new Rect2(i%8*size,i/8*size,size,size);
        }
    }

    private static ImageTexture LoadEffectSheet(string name){
        using var image=new Image();
        var bytes=Godot.FileAccess.GetFileAsBytes("res://gpt_regent/"+name+".sheet");
        // The Workshop uses WebP Q90. Local H.264 builds still ship PNG.
        var error=bytes.AsSpan().StartsWith("RIFF"u8)
            ?image.LoadWebpFromBuffer(bytes)
            :image.LoadPngFromBuffer(bytes);
        if(error!=Error.Ok)throw new IOException(name);
        return ImageTexture.CreateFromImage(image);
    }

    private void ShowGuard(bool manual,BlockGainedEntry block){
        var sphere=playing.OfType<Guard>().FirstOrDefault();
        var crystal=playing.OfType<CrystalWall>().FirstOrDefault();
        var card=block.CardPlay?.Card;
        if(card is IAmInvincible && card.Owner.Creature==owner && Mantle.Ready){
            if(sphere!=null){sphere.Free();playing.Remove(sphere);}
            var guard=playing.OfType<Mantle>().FirstOrDefault();
            if(guard==null)playing.Add(new Mantle(this));
            else guard.Restart();
            Trace(block.CardPlay!.IsAutoPlay?"mantle automatic":"mantle manual");
            return;
        }
        if(card is Reflect && card.Owner.Creature==owner){
            ShowReflection(null);
            return;
        }
        if(playing.OfType<Mirror>().FirstOrDefault() is {} mirror){
            if(!manual && card is not (ParticleWall or Bulwark))return;
            mirror.Free();playing.Remove(mirror);
        }
        bool forged=card is Bulwark;
        if(card is ParticleWall or Bulwark && card.Owner.Creature==owner && CrystalWall.Ready(forged)){
            // Spending stars may already have started a passive shield on this actor.
            if(sphere!=null){sphere.Free();playing.Remove(sphere);}
            if(crystal!=null && crystal.Forged==forged)crystal.Restart();
            else{
                if(crystal!=null){crystal.Free();playing.Remove(crystal);}
                playing.Add(new CrystalWall(this,forged));
            }
            Trace(forged?"bulwark A2":"particle wall B");
            return;
        }
        if(crystal!=null){
            if(!manual)return;
            crystal.Free();playing.Remove(crystal);
        }
        if(sphere!=null)sphere.Refresh(manual);
        else playing.Add(new Guard(this,manual));
    }

    private sealed class CrystalWall:LitCast
    {
        private static Dictionary<(bool,int),FrameData>? particle,bulwark;
        internal static bool Ready(bool forged)=>(forged?bulwark:particle)!=null;
        internal static void Load(){
            particle??=LoadWall("particlewall",true);
            bulwark??=LoadWall("bulwark",false);
        }
        private static Dictionary<(bool,int),FrameData>? LoadWall(string name,bool layered){
            try{
                if(!Godot.FileAccess.FileExists($"res://gpt_regent/{name}.tsv"))return null;
                var loaded=ReadFrames(name);
                if(!loaded.ContainsKey((false,10)) || (layered && !loaded.ContainsKey((true,10))))
                    throw new IOException("Missing wall layer");
                return loaded;
            }catch(Exception e){GD.PushError($"[GPTRegent] using standard guard for {name} ",e);return null;}
        }
        internal bool Forged{get;}
        private readonly Dictionary<(bool,int),FrameData> frames;
        private readonly Sprite2D? rear;
        private readonly Sprite2D face;
        private float age;
        internal CrystalWall(BattleEffects host,bool forged):base(host){
            Forged=forged;
            frames=(forged?bulwark:particle)!;
            if(!forged)rear=Add(host.back,new Sprite2D{Name="ParticleWallBack",Centered=false,Visible=false});
            // The raised orrery is part of the action on Astra and a separate sprite on Lord.
            // Keep both wall layers behind it, with the crystal edge just beyond the palm.
            face=Add(host.back,new Sprite2D{Name=forged?"BulwarkFront":"ParticleWallFront",Centered=false,Visible=false});
            if(forged)SetupLight(new Vector3(1,.53f,.21f),new Vector3(1,.83f,.51f),wall:true);
            else SetupLight(new Vector3(.015f,.91f,1),new Vector3(.38f,1,.94f),wall:true);
        }
        internal void Restart(){age=0;}
        public override bool Step(float delta){
            age+=delta*Rate;
            int i=Mathf.RoundToInt(age*60);
            if(i>(Forged?63:48))return false;
            void Draw(Sprite2D sprite,bool back){
                if(!frames.TryGetValue((back,i),out var frame)){sprite.Hide();return;}
                sprite.Texture=frame.Texture;
                sprite.Position=Forged?frame.Offset:frame.Offset+new Vector2(28,0);
                sprite.Scale=Vector2.One*frame.Scale;
                sprite.Show();
            }
            if(rear!=null)Draw(rear,true);
            Draw(face,false);
            // Same clock as the 60 Hz wall, including fast mode and replay.
            if(Forged){
                float pulse=(age-.208f)/.094f;
                float flash=MathF.Exp(-pulse*pulse);
                float light=Mathf.SmoothStep(.028f,.208f,age)*(.52f+.48f*flash)*(1-Mathf.SmoothStep(.42f,.84f,age));
                Illuminate(host.motions.GuardPose,new Vector2(1,-.12f).Normalized(),
                    new Vector3(0,light,light*flash),light,.40f);
                return true;
            }
            float spill=Mathf.SmoothStep(.042f,.163f,age)*(1-Mathf.SmoothStep(.32f,.605f,age));
            float glint=Mathf.SmoothStep(.11f,.18f,age)*(1-Mathf.SmoothStep(.18f,.33f,age));
            Illuminate(host.motions.GuardPose,new Vector2(1,.10f).Normalized(),
                new Vector3(0,spill,glint),spill,.40f);
            return true;
        }
    }

    private sealed class Guard:Animation
    {
        private readonly Sprite2D rear,face;
        private float age;
        private float hold;
        private bool manual;
        public Guard(BattleEffects host,bool manual)
        {
            this.manual=manual;
            rear=Sprite(host.back,"guard_back",new(0,-106));
            face=Sprite(host.front,"guard_front",new(0,-106));
            rear.Name="GuardBack";face.Name="GuardFront";
            Step(0);
        }
        // Rapid gains renew the same sphere without stacking translucent layers.
        public void Refresh(bool direct){
            // A passive shield may already be visible when a star-cost card resolves.
            // Hold it at full brightness through the palm turn without rewinding it.
            if(direct){manual=true;age=Motions.GuardPeak;hold=Motions.GuardPeak;}
            else age=Math.Min(age,manual?Motions.GuardPeak:.12f);
            Step(0);Trace("guard refresh");
        }
        public override bool Step(float delta)
        {
            // Block is granted immediately. Start on the first visible star and
            // compress the closing motion; never wait on the gameplay thread.
            float dt=delta*Rate,paused=Math.Min(hold,dt);
            hold-=paused;age+=dt-paused;
            float t=manual ? .04f+.22f*Motions.Ramp(age,0,Motions.GuardPeak)+Math.Max(0,age-Motions.GuardPeak)
                           : age<.12f?.04f+age*(.25f/.12f):.29f+age-.12f;
            Frame(rear,t*60,51);Frame(face,t*60,51);
            Light=Mathf.Clamp(1-Math.Abs(t-.26f)*3,0,1);
            return t<.84f;
        }
    }

}
