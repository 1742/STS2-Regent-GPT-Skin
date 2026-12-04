using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Combat.History.Entries;
using MegaCrit.Sts2.Core.Commands.Builders;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Saves;
using MegaCrit.Sts2.Core.Settings;
using MegaCrit.Sts2.Core.ValueProps;

namespace GPTRegent;

// Coordinates below use the preview's 720p units. Godot applies encounter zoom,
// viewport scaling and camera motion to the entire creature subtree.
internal sealed class BattleEffects
{
    private const float Scale = 1.5f;
    private static readonly Dictionary<Creature,BattleEffects> Active = new();
    private static readonly Dictionary<string,ImageTexture> Sheets = new();
    private readonly Node2D layer,body,back,front;
    private readonly List<Animation> playing = new();
    private readonly Creature owner;
    private bool snapping;
    private bool hurting,closingEyes;
    private Sprite2D? death;
    private const float DeathDuration=120f/32f;
    private DamageReceivedEntry? lastDamage;
    private static bool Live(Node? n) => GodotObject.IsInstanceValid(n) && n!.IsInsideTree() && !n.IsQueuedForDeletion();
    private static FastModeType Speed => SaveManager.Instance.PrefsSave.FastMode;
    private static float Rate => Speed switch { FastModeType.Fast=>1.55f,FastModeType.Instant=>2.4f,_=>1f };

    public static void Init()
    {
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
                prefix:new HarmonyMethod(typeof(BattleEffects),nameof(ReplaceSlash)));
        }
        catch(Exception e){ GD.PushError("[GPTRegent] keeping original attack FX ",e); }
    }

    public static void Attach(NCreature actor,Node2D layer,Node2D body)
    {
        try
        {
            foreach(var name in new[]{"guard_back","guard_front","launch","star","impact","death0","death1","death2"})
            {
                if(Sheets.ContainsKey(name))continue;
                using var image=new Image();
                var bytes=Godot.FileAccess.GetFileAsBytes("res://gpt_regent/"+name+".sheet");
                if(image.LoadPngFromBuffer(bytes)!=Error.Ok)throw new IOException(name);
                Sheets.Add(name,ImageTexture.CreateFromImage(image));
            }
            Active[actor.Entity]=new BattleEffects(actor.Entity,layer,body);
        }
        catch(Exception e){ GD.PushError("[GPTRegent] FX unavailable ",e); }
    }

    private BattleEffects(Creature owner,Node2D layer,Node2D body)
    {
        this.owner=owner;this.layer=layer;this.body=body;
        back=new Node2D{Name="SkyBack",Scale=Vector2.One*Scale};
        front=new Node2D{Name="SkyFront",Scale=Vector2.One*Scale};
        layer.AddChild(back);layer.MoveChild(back,body.GetIndex());layer.AddChild(front);
        var tree=layer.GetTree();
        var history=CombatManager.Instance.History;
        // The game adds this sprite immediately before recording positive block.
        // Match that exact frame, combat container and owner before hiding it.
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
                if(latest is DamageReceivedEntry damage && damage.Receiver==owner && damage!=lastDamage)
                {
                    lastDamage=damage;
                    var result=damage.Result;
                    Trace($"damage hp={result.UnblockedDamage} blocked={result.BlockedDamage}");
                    if(death==null && owner.IsAlive && result.UnblockedDamage>0 && !result.WasFullyBlocked && damage.Dealer!=owner &&
                       !result.Props.HasFlag(ValueProp.SkipHurtAnim))PlayHurt();
                }
                if(latest is BlockGainedEntry {CardPlay.Card:DefendRegent} block &&
                   block.Receiver==owner && block.CardPlay.Player.Creature==owner)
                {
                    playing.Add(new Guard(this));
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
            if(Active.GetValueOrDefault(owner)==this)Active.Remove(owner);
            foreach(var fx in playing)fx.Free();
            playing.Clear();
        }
    }

    // Only substitute the stock slash on the matching command. The engine calls
    // its custom hit factory after target resolution, immediately before damage.
    private static void ReplaceSlash(AttackCommand __instance,ref string? vfx)
    {
        try
        {
            if(vfx!="vfx/vfx_attack_slash" || __instance.ModelSource is not StrikeRegent ||
               __instance.CardPlay is not {Target:{} target} play ||
               !Active.TryGetValue(play.Player.Creature,out var host) || !Live(host.layer))return;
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
            Trace("launch");
            host.PlaySnap();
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

    // The original attack still owns the hit. Only the skin's upper track
    // restarts on a second Strike, so breathing and blinking keep their phase.
    private void PlaySnap()
    {
        if(!Live(body))return;
        var state=body.Call("get_animation_state").AsGodotObject();
        state.Call("set_animation","snap",false,1);
        var entry=state.Call("get_current",1).AsGodotObject();
        if(entry==null)return;
        entry.Call("set_time_scale",Rate);
        snapping=true;
        Trace("snap");
    }

    private void PlayHurt()
    {
        if(!Live(body))return;
        var state=body.Call("get_animation_state").AsGodotObject();
        var previous=hurting?state.Call("get_current",2).AsGodotObject():null;
        double time=previous?.Call("get_track_time").AsDouble()??1;
        bool braced=time<.46;
        string clip=braced?"hurt_follow":"hurt";
        state.Call("set_animation",clip,false,2);
        var entry=state.Call("get_current",2).AsGodotObject();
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
            host.death=new Sprite2D{Name="Death",Texture=Sheets["death0"],Hframes=8,Vframes=5,
                Centered=false,Offset=new Vector2(-186.5f,-300.25f),Scale=Vector2.One*(.205f/.1875f),
                TextureFilter=CanvasItem.TextureFilterEnum.Linear};
            host.layer.AddChild(host.death);
            host.layer.MoveChild(host.death,host.body.GetIndex());
            host.body.Hide();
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
        body.Show();
        Trace("death reset");
    }

    private void UpdateDeath(float deathTime)
    {
        if(!Live(death)||!death!.Visible)return;
        int frame=Math.Min(119,(int)(deathTime*32));
        var sheet=Sheets[frame<40?"death0":frame<80?"death1":"death2"];
        if(death.Texture!=sheet){
            death.Texture=sheet;
            // Wider particle sheets share the standing sprite's foot anchor.
            death.Offset=new Vector2(-192,-340);
            death.Scale=Vector2.One*(.205f/(.375f*.375f));
            Trace("death page "+(frame/40+1));
        }
        death.Frame=frame%40;
        layer.GetNode<Polygon2D>("Shadow").Modulate=new Color(1,1,1,1-Mathf.SmoothStep(1.32f,2.18f,deathTime));
        if(deathTime>=DeathDuration){death.Hide();Trace("death end");}
    }

    private void Update()
    {
        if(death!=null && owner.IsAlive)Restore();
        if(CombatManager.Instance.IsPaused || layer.GetTree().Paused)return;
        if((hurting||closingEyes)&&Live(body)){
            var state=body.Call("get_animation_state").AsGodotObject();
            Finish(state,3,ref closingEyes);
            Finish(state,2,ref hurting);
        }
        if(snapping && Live(body)){
            var state=body.Call("get_animation_state").AsGodotObject();
            var entry=state.Call("get_current",1).AsGodotObject();
            if(entry==null || entry.Call("is_complete").AsBool()){
                if(entry!=null)state.Call("clear_track",1);
                snapping=false;
                Trace("snap end");
            }
        }
        if(playing.Count==0)return;
        float light=0;
        for(int i=playing.Count-1;i>=0;i--)
        {
            var fx=playing[i];
            try
            {
                if(fx.Step((float)layer.GetProcessDeltaTime())){
                    light=Math.Max(light,fx.Light);continue;
                }
            }
            catch(Exception e){GD.PushError("[GPTRegent] animation ",e);}
            fx.Free();playing.RemoveAt(i);
        }
        body.SelfModulate=new Color(1+light*.16f,1+light*.10f,1+light*.17f,1);
    }

    private abstract class Animation
    {
        protected readonly List<Node> nodes=new();
        public float Light {get;protected set;}
        public abstract bool Step(float delta);
        public void Free(){foreach(var n in nodes)if(Live(n))n.QueueFree();}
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

    private sealed class Guard:Animation
    {
        private readonly Sprite2D rear,face;
        private float age;
        public Guard(BattleEffects host)
        {
            rear=Sprite(host.back,"guard_back",new(0,-106));
            face=Sprite(host.front,"guard_front",new(0,-106));
            Step(0);
        }
        public override bool Step(float delta)
        {
            // Block is granted immediately. Start on the first visible star and
            // compress the closing motion; never wait on the gameplay thread.
            age+=delta*Rate;
            float t=age<.12f?.04f+age*(.25f/.12f):.29f+age-.12f;
            Frame(rear,t*60,51);Frame(face,t*60,51);
            Light=Mathf.Clamp(1-Math.Abs(t-.26f)*3,0,1);
            return t<.84f;
        }
    }

    private sealed class Strike:Animation
    {
        private readonly BattleEffects host;
        private NCreature victim;
        private readonly Sprite2D launch,star,impact;
        private readonly Node2D trail;
        private readonly float duration=Speed switch {FastModeType.Fast=>.075f,FastModeType.Instant=>0f,_=>.15f};
        private float age,phase,after=-1;
        private Vector2 end;
        private static readonly Vector2 Start=new(-73,-151);
        public Strike(BattleEffects host,NCreature victim)
        {
            this.host=host;this.victim=victim;
            trail=new Node2D();nodes.Add(trail);host.back.AddChild(trail);
            trail.Draw+=DrawTrail;
            launch=Sprite(host.back,"launch",Start);
            star=Sprite(host.back,"star",Start);
            impact=Sprite(host.front,"impact",Vector2.Zero);
            // Above creature art, below the floating combat UI.
            impact.ZIndex=1;
            Step(0);
        }
        public void Hit(Creature target)
        {
            victim=NCombatRoom.Instance?.GetCreatureNodeIncludingDying(target)??victim;
            after=0;Step(0);Trace("hit "+end+" lead="+age);
        }
        private Vector2 Point(float u)
        {
            // Match the near and far curves in the v005 preview, relative to
            // the caster's feet. Only unusually high targets need extra lift.
            float far=Mathf.SmoothStep(504,715,Math.Abs(end.X));
            float sign=end.X<0?-1:1;
            float lift=Math.Min(0,end.Y+185);
            var a=new Vector2(Start.X-16*sign,-390+lift);
            var b=new Vector2(end.X*Mathf.Lerp(183f/504,495f/715,far),Mathf.Lerp(-361,-378,far)+lift);
            return Start.BezierInterpolate(a,b,end,u);
        }
        public override bool Step(float delta)
        {
            age+=delta;
            if(Live(victim))end=host.front.ToLocal(victim.VfxSpawnPosition);
            else if(after<0)return false;
            if(after>=0)after+=delta*Rate;
            if(after>.53f||after<0&&age>2)return false;
            phase=after>=0?1:Math.Min(.97f,age/Math.Max(.01f,duration));
            float t=.07f+.53f*phase;
            Frame(launch,(.07f+.21f*phase+Math.Max(0,after)*1.5f)*60,31);
            Frame(impact,15+60*(after>=0?after:t-.60f),47);
            impact.Position=end;
            star.Position=Point(phase);
            Frame(star,t*60,37);
            star.Visible=after<0;
            Light=1-Mathf.SmoothStep(.12f,.55f,t);
            trail.QueueRedraw();
            return true;
        }
        private void DrawTrail()
        {
            if(phase<=0||after>=.22f)return;
            float fade=1-Mathf.SmoothStep(0,.215f,Math.Max(0,after));
            float start=Math.Max(0,phase-.51f*fade);
            var gold=new Color("e8c58e",fade*.65f);
            for(int i=0;i<36;i++){
                float q=i/36f;
                if(q>=phase)break;
                trail.DrawLine(Point(q),Point(Math.Min(phase,q+.018f)),gold,1,true);
            }
            // Continuous tapered ribbons avoid bright seams between segments.
            foreach(var (width,color) in new[]{(23f,new Color("bf94c1",fade*.24f)),(9f,new Color("d9bddc",fade)),(4f,new Color("fffef7",fade))}){
                const int n=48;
                var strip=new Vector2[2*n];
                for(int i=0;i<n;i++){
                    float f=(i+.001f)/n,q=Mathf.Lerp(start,phase,f);
                    var p=Point(q);
                    var normal=(Point(q+.001f)-p).Normalized().Orthogonal();
                    var offset=normal*(width*.5f*f*(width>10?f:1));
                    strip[i]=p+offset;strip[2*n-1-i]=p-offset;
                }
                if(phase-start>.003f)trail.DrawColoredPolygon(strip,color);
            }
            for(int i=1;i<=9;i++){
                float q=phase-i*.035f;
                if(q<start)break;
                var p=Point(q)+new Vector2(0,MathF.Sin(i*7)*i*1.6f);
                float r=i%3==0?3.4f:1.25f;
                trail.DrawLine(p-Vector2.Up*r,p+Vector2.Up*r,gold,1.4f,true);
                trail.DrawLine(p-Vector2.Right*r*.7f,p+Vector2.Right*r*.7f,gold,1.2f,true);
            }
        }
    }
}
