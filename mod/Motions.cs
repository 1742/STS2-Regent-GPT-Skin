using Godot;
using System.Globalization;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Models;

namespace GPTRegent;

internal sealed partial class Motions
{
    // Explicit overrides match docs/vfx/mapping.md, including generated cards.
    internal static string? Select(CardModel card) => card.GetType().Name switch
    {
        "SovereignBlade"=>"sweep",
        "Begone" or "Charge" or "Guards"=>"command",
        "MinionStrike" or "MinionDiveBomb" or "MinionSacrifice"=>"dispatch",
        "Bulwark" or "CloakOfStars" or "CosmicIndifference" or "DefendRegent" or
        "GatherLight" or "Glitterstream" or "IAmInvincible" or "ManifestAuthority" or
        "ParticleWall" or "Patter" or "Reflect" or "Equilibrium" or
        "Finesse" or "Intercept" or "Mimic" or "PanicButton" or
        "Rally" or "TheGambit" or "UltimateDefend"=>"guard",
        "TheBomb"=>"attack",
        "Debris"=>null,
        _=>card.Type switch {CardType.Attack=>"attack",CardType.Skill=>"skill",CardType.Power=>"power",_=>null}
    };

    private record Frame(string Root,int Fps,int Page,Rect2 Region,Vector2 Offset,float Scale);
    private static Dictionary<(string,int),ImageTexture> Pages=new();
    private static Dictionary<string,List<Frame>> Clips=new();
    private static string? loadedRoot;
    private static void Load(){
        var root=SkinSettings.ActorRoot;
        if(root==loadedRoot)return;
        var pages=new Dictionary<(string,int),ImageTexture>();
        var clips=ReadClips(root);
        if(SkinSettings.Alternate)clips["orb"]=ReadClips("res://gpt_regent/")["orb"];
        foreach(var name in new[]{"orb","attack","guard","skill","power","powerBody","command","dispatch","sweep","death"})
            if(!clips.ContainsKey(name))throw new IOException("Missing motion "+name);
        foreach(var (folder,page) in clips.Values.SelectMany(c=>c).Select(f=>(f.Root,f.Page)).Distinct()){
            using var stream=Godot.FileAccess.OpenCompressed($"{folder}motion{page}.sheet.bc7",
                Godot.FileAccess.ModeFlags.Read,Godot.FileAccess.CompressionMode.Zstd);
            if(stream==null||stream.GetLength()!=4194304)throw new IOException("Motion page "+page);
            using var image=Image.CreateFromData(2048,2048,false,Image.Format.BptcRgba,stream.GetBuffer(4194304));
            pages[(folder,page)]=ImageTexture.CreateFromImage(image);
        }
        Pages=pages;Clips=clips;loadedRoot=root;
    }
    private static Dictionary<string,List<Frame>> ReadClips(string root){
        var clips=new Dictionary<string,List<Frame>>();
        foreach(var line in Godot.FileAccess.GetFileAsString(root+"motion.tsv").Split('\n',StringSplitOptions.RemoveEmptyEntries)){
            var a=line.Split('\t');
            int I(int i)=>int.Parse(a[i],CultureInfo.InvariantCulture);
            float F(int i)=>float.Parse(a[i],CultureInfo.InvariantCulture);
            if(!clips.TryGetValue(a[0],out var frames))clips[a[0]]=frames=new();
            frames.Add(new(root,I(1),I(2),new(I(3),I(4),I(5),I(6)),new(F(7),F(8)),F(9)));
        }
        return clips;
    }

    private readonly Node2D body;
    private readonly GodotObject palm;
    private readonly Sprite2D orb,action;
    private float clock,age,volleyHold,drillHold;
    private bool quickStrike,continuous;
    private float massWindup;
    internal void MassWindup(float duration)=>massWindup=duration;
    private string? current;
    // v029 aligns the palm rings at frame 20. Match that pose to the sphere peak.
    internal const float GuardPeak=.16f;
    internal static float Duration(string name)=>Clips[name].Count/(float)Clips[name][0].Fps;
    private static Sprite2D Sprite(string name)=>new(){Name=name,Centered=false,RegionEnabled=true,
        RegionFilterClipEnabled=true,TextureFilter=CanvasItem.TextureFilterEnum.Linear};
#if COMBAT_TEST
    internal static void Sample(Sprite2D sprite,string name,float t)=>Show(sprite,name,t);
#endif
    private static void Show(Sprite2D sprite,string name,float t){
        var frames=Clips[name];
        var i=Math.Clamp((int)(t*frames[0].Fps),0,frames.Count-1);
        var f=frames[i];
        sprite.Texture=Pages[(f.Root,f.Page)];sprite.RegionRect=f.Region;sprite.Offset=f.Offset;
        sprite.Scale=Vector2.One*(.41f/f.Scale);
        // All card renders place the Spine origin two preview pixels below
        // the ground anchor stored in motion.tsv (also true for both powers).
        if(name is not ("orb" or "death"))sprite.Offset-=new Vector2(0,2*f.Scale);
        sprite.SetMeta("frame",i);
    }
    internal Motions(Node2D layer,Node2D body){
        Load();LoadAim();this.body=body;
        palm=body.Call("get_skeleton").AsGodotObject().Call("find_bone","orb_anchor").AsGodotObject();
        orb=Sprite("Orrery");action=Sprite("Action");
        layer.AddChild(orb);layer.AddChild(action);action.Hide();
        Step(0,0);
    }
    // Track 0 keeps its phase throughout the volley. Track 1 changes only
    // the casting arm and hand. Hurt and blink overrides own tracks 2 and 3.
    private GodotObject? grip;
    private float gripLife,release;
    private Color gripTint;
    private GodotObject State=>body.Call("get_animation_state").AsGodotObject();
    internal void HoldDust(bool repeat){
        if(current!="attack")return;
        if(!repeat){
            HoldDrill();
            // Hidden Spine sprites skip skeleton updates. Keep it processing
            // transparently until the first live frame is ready.
            gripTint=body.Modulate;
            body.Modulate=new Color(gripTint,0);body.Show();
            // Prime behind the opaque attack pose. v028 frame 33 samples
            // idle at 9.46 s. Align once, then let the rig run continuously.
            var state=State;
            state.Call("get_current",0).AsGodotObject().Call("set_track_time",9.10f);
            state.Call("set_animation","dust_grip",true,1);
            grip=state.Call("get_current",1).AsGodotObject();
            grip.Call("set_mix_duration",0f);
            grip.Call("set_track_time",9.10f);
            return;
        }
        if(grip==null)return;
        gripLife=.85f;release=0;
        liveGrip=true;
        action.Hide();body.Modulate=gripTint;
    }
    private bool liveGrip;
    internal void ReleaseDust(){
        gripLife=0;HoldDrill(false);
        if(!liveGrip)ResetGrip();
    }
    private void ResetGrip(){
        if(grip!=null){
            State.Call("clear_track",1);
            if(!liveGrip){body.Hide();body.Modulate=gripTint;}
        }
        grip=null;liveGrip=false;orb.Modulate=Colors.White;
    }
    private void StepGrip(float dt){
        gripLife=Math.Max(0,gripLife-dt);
        if(gripLife>0)return;
        release+=dt;
        if(grip!=null){
            grip.Call("set_alpha",1-Mathf.SmoothStep(0,.34f,release));
            if(release>=.29f){State.Call("clear_track",1);grip=null;}
        }
        if(release>.32f){
            orb.Show();Show(orb,"orb",clock);
            orb.Modulate=new Color(1,1,1,Ramp(release,.32f,.54f));
        }
        if(release>=.54f)Clear();
    }
    internal void Clear(){
        ResetGrip();
        ResetAim();current=null;action.Hide();body.Show();orb.Show();
    }
    internal void Play(string name,bool strike,bool shower=false){
        ResetAim();ResetGrip();drillHold=volleyHold=0;continuous=shower;
        massWindup=0;current=name;age=0;quickStrike=strike;
        action.SetMeta("clip",name);Show(action,name,0);
        body.Hide();orb.Hide();action.Show();
    }
    // Renew on actual shots. Interrupted volleys naturally release the pose.
    internal void HoldDrill(bool active=true){if(current=="attack")drillHold=active?.85f:0;}
    internal void SustainVolley(){if(current=="attack")volleyHold=.48f;}
    internal void Step(float delta,float rate){
        bool resumed=false;
        clock=(clock+delta)%Duration("orb");
        if(liveGrip)StepGrip(delta*rate);
        else if(current!=null){
            float dt=delta*rate;
            age+=age>=.26f&&volleyHold>0 ? dt*.12f : dt;
            if(drillHold>0){age=Math.Min(age,.30f);drillHold-=dt;}
            volleyHold=Math.Max(0,volleyHold-dt);
            float time=age;
            if(current=="guard")time=.40f*Ramp(age,0,GuardPeak)+Math.Max(0,age-GuardPeak);
            if(massWindup>0){
                float q=age/massWindup;
                float frame=11*Ramp(q,0,.256f)+6*Ramp(q,.256f,.756f)+9*Ramp(q,.756f,1)+Math.Max(0,age-massWindup-.055f)*62;
                time=(frame+.5f)/50;
            }else if(quickStrike){
                float t=continuous?age*1000:StrikeClock(age*1000);
                float frame=10*Ramp(t,0,15)+8*Ramp(t,15,45)+7*Ramp(t,45,70)+7*Ramp(t,70,270)+Math.Max(0,t-270)/20;
                time=(frame+.5f)/50;
            }
            if(time>=Duration(current)){
                // First source frame in tools/game/motions.mjs. The renders
                // and the orb loop both sample idle starting at eight seconds.
                int first=current switch {"sweep"=>28,"command" or "dispatch"=>30,_=>40};
                clock=first/50f+Duration(current);
                Clear();
                State.Call("get_current",0).AsGodotObject().Call("set_track_time",8f+clock);
                body.Call("update_skeleton",0f);
                resumed=true;
            }
            else Show(action,current,time);
        }
        // The native Spine runtime uses screen-space Y for the world transform.
        float x=palm.Call("get_world_x").AsSingle(),y=palm.Call("get_world_y").AsSingle();
        var target=new Vector2(x,-Math.Abs(y))*.205f+new Vector2(0,-32.53f+1.29f*MathF.Sin(clock*MathF.PI/2));
        orb.Position=delta==0||resumed?target:orb.Position.Lerp(target,1-MathF.Exp(-delta/.075f));
        if(current==null)Show(orb,"orb",clock);
    }
    internal static float Ramp(float t,float a,float b)=>Math.Clamp((t-a)/(b-a),0,1);
    internal static float StrikeClock(float t)=>t-Math.Clamp(t-280,0,62)*(1-Ramp(t,342,720));
    internal Sprite2D? StrikePose=>DisplayStrike||!liveGrip&&quickStrike&&current=="attack"?action:null;
    internal Sprite2D StartDeath(Node2D layer){
        ResetAim();ResetGrip();current=null;action.Hide();body.Hide();orb.Hide();
        return CreateDeath(layer);
    }
    internal static Sprite2D CreateDeath(Node2D layer){
        Load();
        var sprite=Sprite("Death");layer.AddChild(sprite);Show(sprite,"death",0);return sprite;
    }
    internal static void DeathFrame(Sprite2D sprite,float t)=>Show(sprite,"death",t);
}
