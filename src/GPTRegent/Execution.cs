using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Hooks;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Bindings.MegaSpine;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Commands;
using MegaCrit.Sts2.Core.Commands.Builders;
using MegaCrit.Sts2.Core.Localization.DynamicVars;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Audio;
using MegaCrit.Sts2.Core.Audio.Debug;
using MegaCrit.Sts2.Core.ValueProps;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Localization;
using MegaCrit.Sts2.Core.Models.Characters;
using MegaCrit.Sts2.Core.Multiplayer.Game;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Rooms;
using MegaCrit.Sts2.Core.Runs;

namespace GPTRegent;

internal static partial class Execution
{
#if LORD_MARQUEE
#if (!FFMPEG_A && !THEORA_C) || DAV1D_B
#error Lord Marquee requires the bundled H.264 decoder or Theora
#endif
    internal const int LordIntro=243, LordLoop=96, LordSlots=436;
    private const string LordPanel="marquee_panel";
#else
    internal const int LordIntro=420, LordLoop=168, LordSlots=649;
    private const string LordPanel="lord_panel";
#endif
    private static CanvasLayer? layer;
    private static SceneTree tree=null!;
    private static readonly Dictionary<string,GDScript> scripts=new();
    private const string Prefix="GPTRegent.Execution.";
    private static Stream Open(string name)=>typeof(Execution).Assembly.GetManifestResourceStream(Prefix+name)
        ??throw new InvalidOperationException("Missing execution media: "+name);
    private static string Text(string name){
        using var file=new StreamReader(Open(name));
        return file.ReadToEnd();
    }
    private static byte[] Audio(string name){
        using var file=Open(name+".wav");
        var bytes=new byte[file.Length];
        file.ReadExactly(bytes);
        return bytes;
    }
    private static GDScript Script(string name){
        if(scripts.TryGetValue(name,out var script))return script;
#if WORKSHOP
        script=GD.Load<GDScript>("res://gpt_regent/execution/"+name+".gd")
            ??throw new InvalidOperationException("Missing execution script "+name);
#else
        script=new GDScript{SourceCode=Text(name+".gd")};
        if(script.Reload()!=Error.Ok)throw new InvalidOperationException("Cannot compile "+name);
#endif
        scripts.Add(name,script);
        return script;
    }

    // Fetch only the current frame's compressed bytes from the embedded movie.
    private sealed class Media : IDisposable
    {
        private readonly Stream file;
        private readonly long[] offsets;
        internal readonly bool Lord;
        public readonly FilmQueue Video;
        internal Media(bool lord){
            Lord=lord;
            file=Open(lord?"lord.bin":"astra.bin");
            offsets=new long[1+(lord?LordSlots:353)];
            using var reader=new BinaryReader(file,System.Text.Encoding.UTF8,true);
            offsets[0]=(offsets.Length-1)*4;
            for(int i=1;i<offsets.Length;i++)offsets[i]=offsets[i-1]+reader.ReadUInt32();
            if(offsets[^1]!=file.Length)throw new InvalidDataException("Execution index");
            // Only nonzero picture slots before the loop are original JPEG inserts.
            int count=lord?LordIntro:240;
            var original=new bool[count];
            for(int f=0;f<count;f++){
                int i=lord?f:f+Math.Min(f,27)+Math.Clamp(f-159,0,30);
                original[f]=offsets[i+1]!=offsets[i];
            }
            Video=new FilmQueue(lord,original);
        }
        public byte[] Read(int i){
            file.Position=offsets[i];
            var buf=new byte[offsets[i+1]-offsets[i]];
            file.ReadExactly(buf);
            return buf;
        }
        public void Dispose(){Video.Dispose();file.Dispose();}
    }

    internal static bool CanForecast;
    private static readonly Dictionary<CardPlay,Action> waiting=new();
    private static CardPlay? replacing;
    private static Creature? subject;
    private static Godot.Collections.Array? totals;
    private static bool confirmed;

    internal static bool Waiting(CardPlay play)=>waiting.ContainsKey(play);
    internal static bool Replacing(CardPlay play)=>ReferenceEquals(play,replacing);
    internal static bool ReplacingCard(CardModel? card)=>card!=null && replacing?.Card==card;
    internal static bool ReplacingDive(Creature owner,Creature target)=>replacing?.Card is MinionDiveBomb &&
        replacing.Player.Creature==owner && replacing.Target==target;

    internal static void Init(SceneTree scene){
        tree=scene;
        var manager=CombatManager.Instance;
        manager.CombatSetUp+=_=>{waiting.Clear();Close();};
        manager.TurnStarted+=_=>{waiting.Clear();if(!confirmed && layer!=null)Close();};
        manager.CombatWon+=_=>{
            waiting.Clear();
            confirmed=watchedRun==null || localLethal;
        };
        manager.CombatEnded+=_=>{waiting.Clear();if(!confirmed)Close();else DiscardPrepared();};
        RunManager.Instance.RoomExited+=LeaveCoop;
        try{
            new Harmony("gpt.regent.cosmetic.execution").Patch(AccessTools.Method(typeof(Hook),nameof(Hook.AfterDamageGiven)),
                prefix:new HarmonyMethod(typeof(Execution),nameof(Observe)));
        }catch(Exception e){CanForecast=false;GD.PushWarning("[GPTRegent] execution hook "+e);}
        try{
            var sound=new Harmony("gpt.regent.cosmetic.execution.audio");
            sound.Patch(AccessTools.Method(typeof(NAudioManager),nameof(NAudioManager.PlayOneShot),
                new[]{typeof(string),typeof(Dictionary<string,float>),typeof(float)}),
                prefix:new HarmonyMethod(typeof(Execution),nameof(AllowSound)));
            sound.Patch(AccessTools.Method(typeof(NDebugAudioManager),nameof(NDebugAudioManager.Play)),
                prefix:new HarmonyMethod(typeof(Execution),nameof(AllowSound)));
        }catch(Exception e){GD.PushWarning("[GPTRegent] execution audio hook "+e);}
    }

    // The engine generates additional hit, block and death sounds even when
    // AttackCommand.HitSfx is null. Do not mute the UI, ambient loops or master.
    internal static bool CombatSound(string path)=>
        path.StartsWith("event:/sfx/enemy/",StringComparison.Ordinal) ||
        path.StartsWith("event:/sfx/characters/",StringComparison.Ordinal) ||
        path.StartsWith("event:/sfx/block_",StringComparison.Ordinal) ||
        path is "victory.mp3" or "slash_attack.mp3" or "blunt_attack.mp3" or "heavy_attack.mp3";

    private static bool AllowSound(string __0){
        if(replacing==null || !CombatSound(__0))return true;
#if COMBAT_TEST
        GD.Print("[test] suppressed ",__0);
#endif
        return false;
    }

    // Prepare the first frames and static materials without adding a layer to the tree.
    private static CanvasLayer? prepared;
    private static Media? preparedMedia;
    internal static void WarmUp(Creature owner,Node host){
        if(!CanForecast || !FilmQueue.Available || SkinSettings.Animation==SkinSettings.Never ||
           !SkinSettings.Enabled(SkinSettings.Effects) ||
           !(Solo(owner) || LocalCoop(owner)))return;
        Prepare();
        var queued=prepared;
        host.TreeExiting+=()=>{if(ReferenceEquals(queued,prepared))DiscardPrepared();};
    }

    private static void Prepare(CardModel? card=null){
        if(!FilmQueue.Available){DiscardPrepared();return;}
        try{
            bool lord=SkinSettings.LordFilm(card);
            if(prepared!=null && preparedMedia?.Lord==lord)return;
            DiscardPrepared();
#if COMBAT_TEST
            GD.Print("[test] prepare execution ",Time.GetTicksMsec());
#endif
            preparedMedia=new Media(lord);
            prepared=Script("player").Call("new").As<CanvasLayer>();
#if THEORA_C
            var video=Callable.From<int,Texture2D?>(preparedMedia.Video.Frame);
#else
            var video=Callable.From<int,Image?>(preparedMedia.Video.Frame);
#endif
            if(!prepared.Call("prepare",Callable.From<int,byte[]>(preparedMedia.Read),video,Script(lord?LordPanel:"panel"),
                Script("gaze"),Text(lord?"lord_card.gdshader":"foil.gdshader"),
                Text(lord?"lord_projection.gdshader":"projection.gdshader"),
                Script("departure"),Text("fold.gdshader"),Audio(lord?"dawn":"sky"),Audio("return"),lord, LordIntro).AsBool())
                throw new InvalidOperationException("Film preparation failed");
        }catch(Exception e){DiscardPrepared();GD.PushWarning("[GPTRegent] execution preparation "+e);}
    }

    private static void DiscardPrepared(){
        if(GodotObject.IsInstanceValid(prepared)){
            prepared!.Call("discard");
            prepared.Free();
        }
        prepared=null;
        preparedMedia?.Dispose();
        preparedMedia=null;
    }

    // Only defer our own animation factories, never the card or its damage.
    internal static bool TakePlay(CardPlay play,Action ordinary){
        try{
            var card=play.Card;
            var dealer=play.Player.Creature;
#if VOID_LORD
            if(BattleEffects.InForm(dealer))return false;
#endif
            if(!CanForecast || !FilmQueue.Available || play.IsAutoPlay || !play.IsFirstInSeries || SkinSettings.Animation==SkinSettings.Never ||
               card.Type!=CardType.Attack || play.Player.Character is not Regent ||
               card.Owner!=play.Player || dealer.CombatState is not {} state ||
               !SkinSettings.Enabled(SkinSettings.Effects) ||
               GodotObject.IsInstanceValid(layer) || state.RunState.CurrentRoom is not CombatRoom)return false;
            // CardPlayStarted is raised by the executor, after earlier queued
            // actions have resolved. Never forecast on drag or network enqueue.
            if(!Solo(dealer) && !LocalCoop(dealer))return false;
            if(play.Target!=null && state.Enemies.Any(e=>e.IsAlive && e.IsPrimaryEnemy && e!=play.Target))return false;
            // These five start a cast/projectile before constructing their single-hit attack.
            if(card is Comet or GuidingStar or Bombardment or CrushUnder or DyingStar)
                return Forecast(state,play,play.Target,card.TargetType==TargetType.AllEnemies,false,
                    card.DynamicVars.Damage.BaseValue,ValueProp.Move,1);
            waiting[play]=ordinary;
            return true;
        }catch(Exception e){GD.PushWarning("[GPTRegent] execution play "+e);return false;}
    }

    // Called after BeforeAttack and the game's own hit-count hooks, before the first VFX.
    internal static void BeforeHits(ICombatState state,AttackCommand command,decimal count){
        if(command.CardPlay is not {} play || command.ModelSource!=play.Card || command.Attacker!=play.Player.Creature)return;
        try{
            if(waiting.Remove(play,out var ordinary)){
                bool predicted=false;
                try{
                    // 0.115 exposes SingleTarget, 0.114 stores the target privately.
                    var single=command.IsSingleTargeted
                        ? Traverse.Create(command).Property("SingleTarget").GetValue<Creature>()??play.Target
                        : null;
                    var calc=Traverse.Create(command).Field("_calculatedDamageVar").GetValue<CalculatedDamageVar>();
                    decimal damage=calc?.Calculate(single)??Traverse.Create(command).Field("_damagePerHit").GetValue<decimal>();
                    predicted=Forecast(state,play,single,command.IsMultiTargeted,command.IsRandomlyTargeted,
                        damage,command.DamageProps,(int)Math.Clamp(decimal.Ceiling(count),0,int.MaxValue));
                }catch(Exception e){GD.PushWarning("[GPTRegent] execution forecast "+e);}
                if(!predicted){
                    ordinary();
                    // Bind the regular mod factories now, before any launch or damage.
                    if(command.HitVfx!=null)command.WithHitFx(command.HitVfx,command.HitSfx,command.TmpHitSfx);
                    return;
                }
            }
            if(!Replacing(play))return;
            command.WithAttackerFx(vfx:null).WithHitFx();
            // Keep timings, before-damage callbacks and game logic intact.
            // Preserve the game's animation wait on both network peers.
            if(watchedRun==null && play.Card is SovereignBlade)command.WithNoAttackerAnim();
        }catch(Exception e){GD.PushWarning("[GPTRegent] execution visuals "+e);}
    }

    // 0.115 added the timing argument. Resolve it on demand so a 0.114 install
    // can still use the seven-argument preview without loading a newer enum.
    private static class DamagePreview
    {
        private static readonly System.Reflection.MethodInfo method=AccessTools.Method(typeof(CreatureCmd),nameof(CreatureCmd.GetDamageResultsPreview));
        private static readonly object? timing=method.GetParameters() is {Length:8} args
            ? Enum.Parse(args[7].ParameterType,"Immediate") : null;
        internal static List<DamageResult> Read(ICombatState state,Creature enemy,decimal amount,ValueProp props,Creature dealer,CardModel card){
            object[] args=timing==null ? [state.RunState,state,enemy,amount,props,dealer,card]
                : [state.RunState,state,enemy,amount,props,dealer,card,timing];
            return (List<DamageResult>)method.Invoke(null,args)!;
        }
    }

    private static bool Forecast(ICombatState state,CardPlay play,Creature? single,bool multi,bool random,
        decimal damage,ValueProp props,int count){
#if COMBAT_TEST
        GD.Print("[test] forecast start ",Time.GetTicksMsec()," prepared=",prepared!=null);
#endif
        if(count<=0 || damage<0 || GodotObject.IsInstanceValid(layer) || Hook.ShouldStopCombatFromEnding(state))return false;
        var dealer=play.Player.Creature;
        var run=state.RunState;
        var living=state.Enemies.Where(e=>e.IsAlive).ToArray();
        if(random && living.Length!=1)return false; // never consume target RNG
        Creature? last=null;
        int latestHit=0;
        long lastDamage=0;
        foreach(var enemy in living.Where(e=>e.IsPrimaryEnemy)){
            if((!multi && single!=enemy) || !enemy.IsHittable || !Hook.ShouldDie(run,state,enemy,out _))return false;
            decimal amount=Hook.ModifyDamage(run,state,enemy,dealer,damage,props,play.Card,play,
                ModifyDamageHookType.All,CardPreviewMode.Normal,out _);
            // Preview in isolation. Spend block once across hits, without writing HP or block.
            int hp=enemy.CurrentHp,spent=0;
            long total=0;
            for(int hit=1;hit<=count && hp>0;hit++){
                var preview=DamagePreview.Read(state,enemy,amount+spent,props,dealer,play.Card);
                if(preview.Count!=1 || preview[0].Receiver!=enemy)return false;
                var result=preview[0];
                if(result.BlockedDamage==spent && result.UnblockedDamage==0)return false;
                spent=result.BlockedDamage;
                // Match the poster: include overkill, exclude block and hits after death.
                total+=(long)result.UnblockedDamage+result.OverkillDamage;
                hp-=result.UnblockedDamage;
                if(hp<=0 && hit>=latestHit){last=enemy;latestHit=hit;lastDamage=total;}
            }
            if(hp>0)return false;
        }
        if(last==null || lastDamage<SkinSettings.MinimumDamage)return false;
        var layers=CaptureEnemy(last);
        if(layers==null)return false;
        var stats=new Godot.Collections.Array{play.Card.Title,"",0,0,0,state.RoundNumber};
        var runNode=LocalCoop(dealer)?NRun.Instance:null;
        if(runNode==null && !Solo(dealer))return false;
        if(!Present(play.Card,stats,layers))return false;
        if(runNode!=null)WatchCoop(runNode);
        replacing=play;
        subject=last;
        totals=stats;
        confirmed=false;
        GD.Print($"[GPTRegent] execution forecast card={play.Card.Title} target={last.Monster?.Id.Entry} hp={last.CurrentHp} hit={latestHit}");
        return true;
    }

    private static Godot.Collections.Array? CaptureEnemy(Creature last){
        var actor=NCombatRoom.Instance?.GetCreatureNode(last);
        if(actor==null || !actor.Body.IsClass("SpineSprite"))return null;
        // Frame the copy in a transparent viewport, without touching the original.
        var bounds=actor.Visuals.Bounds;
        var toBox=bounds.GetGlobalTransform().AffineInverse()*actor.Body.GlobalTransform;
        float zoom=340f/Math.Max(1f,Math.Max(bounds.Size.X,bounds.Size.Y));
        var pose=new Transform2D(0,Vector2.One*256).ScaledLocal(Vector2.One*zoom)
            *new Transform2D(0,-bounds.Size*.5f)*toBox;
        var layers=new Godot.Collections.Array();
        foreach(var part in actor.Body.FindChildren("*","SpineSprite",true,false).OfType<Node2D>().Prepend(actor.Body)){
            if(!part.IsVisibleInTree())continue;
            var resource=part.Call("get_skeleton_data_res");
            if(resource.AsGodotObject()==null)continue;
            var skel=part.Call("get_skeleton").AsGodotObject();
            var skin=skel.HasMethod("get_skin")?skel.Call("get_skin"):default;
            var anim=new MegaSprite(part).TryGetAnimationState()?.GetCurrentAnimationName()??"";
            var transform=pose*actor.Body.GlobalTransform.AffineInverse()*part.GlobalTransform;
            layers.Add(new Godot.Collections.Array{resource,skin,transform,anim});
#if COMBAT_TEST
            GD.Print("[test] capture ",part.Name," ",skin," ",anim," ",transform);
#endif
        }
        return layers.Count==0?null:layers;
    }

    private static bool Present(CardModel card,Godot.Collections.Array stats,Godot.Collections.Array layers){
        Prepare(card);
        if(prepared is not {} player || preparedMedia is not {} media || !media.Video.Ready)return false;
        prepared=null;
        preparedMedia=null;
        layer=player;
        try{
            player.Name=media.Lord?"LordExecution":"AstraExecution";
            player.TreeExited+=()=>{
                media.Dispose();
                if(ReferenceEquals(layer,player))Reset();
            };
            tree.Root.AddChild(player);
#if COMBAT_TEST
            GD.Print("[test] begin execution ",Time.GetTicksMsec());
#endif
            bool english=LocManager.Instance?.Language is not ("zhs" or "zht");
            // Skin Changer 1.0.47 applies its selection to Portrait and the
            // inspect node, while BigPortrait still returns the stock PNG.
            var getter=AccessTools.PropertyGetter(typeof(CardModel),nameof(CardModel.Portrait));
            var managed=Harmony.GetPatchInfo(getter)?.Owners.Contains("Gurio.SkinChanger")==true;
            bool ok=player.Call("begin",stats,managed?card.Portrait:card.BigPortrait,english,layers).AsBool();
            if(!ok)throw new InvalidOperationException("Film setup failed");
            MuteMusic();
#if COMBAT_TEST
            GD.Print("[test] execution ready ",Time.GetTicksMsec());
#endif
            tree.CreateTimer(media.Lord?34:26).Timeout+=()=>{if(ReferenceEquals(layer,player))Close();};
            return true;
        }catch(Exception e){Close();GD.PushWarning("[GPTRegent] execution playback "+e);return false;}
    }

    // Only real damage results drive the poster. A lethal hit can be absent from History.
    private static void Observe(Creature? dealer,DamageResult results,CardModel? cardSource){
        try{
            if(replacing==null || totals==null || dealer!=replacing.Player.Creature ||
               cardSource!=replacing.Card || results.Receiver!=subject)return;
            totals[2]=totals[2].AsInt32()+results.UnblockedDamage+results.OverkillDamage;
            totals[3]=totals[3].AsInt32()+1;
            totals[4]=results.OverkillDamage;
            if(results.WasTargetKilled){
                localLethal=totals[2].AsInt32()>=SkinSettings.MinimumDamage;
                GD.Print($"[GPTRegent] execution result damage={totals[2]} hits={totals[3]} excess={totals[4]}");
            }
        }catch(Exception e){GD.PushWarning("[GPTRegent] execution result "+e);}
    }

    internal static void Finished(CardPlay play){
        waiting.Remove(play);
        if(Replacing(play) && !confirmed && ((watchedRun!=null && !localLethal) || !CombatManager.Instance.IsOverOrEnding)){
            GD.Print("[GPTRegent] execution cancelled: forecast not confirmed");
            Close();
        }
    }

    // The FMOD music bus uses linear gain. Keep the exact live value, including zero.
    private static GodotObject? music;
    private static float gain;
    internal static GodotObject? MusicBus=>NAudioManager.Instance?.GetNodeOrNull<Node>("Proxy")?.Get("bgm_bus").AsGodotObject();
    private static void MuteMusic(){
        try{
            var bus=MusicBus;
            if(bus==null)return;
            gain=bus.Get("volume").AsSingle();
            music=bus;
            bus.Set("volume",0f);
        }catch(Exception e){GD.PushWarning("[GPTRegent] music mute "+e);}
    }

    private static void Reset(){
        UnwatchRun();
        layer=null;
        replacing=null;
        subject=null;
        totals=null;
        confirmed=false;
        var bus=music;
        music=null;
        try{
            if(GodotObject.IsInstanceValid(bus))bus!.Set("volume",gain);
        }catch(Exception e){GD.PushWarning("[GPTRegent] music restore "+e);}
    }

    private static void Close(){
        DiscardPrepared();
        if(GodotObject.IsInstanceValid(layer))layer!.QueueFree();
        Reset();
    }
}
