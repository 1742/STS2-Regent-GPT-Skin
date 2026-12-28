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
        "GatherLight" or "Glitterstream" or "ManifestAuthority" or
        "ParticleWall" or "Patter" or "Reflect" or "Equilibrium" or
        "Finesse" or "Intercept" or "Mimic" or "PanicButton" or
        "Rally" or "TheGambit" or "UltimateDefend"=>"guard",
        "TheBomb"=>"attack",
        "Debris" or "IAmInvincible"=>null,
        _=>card.Type switch {CardType.Attack=>"attack",CardType.Skill=>"skill",CardType.Power=>"power",_=>null}
    };

    private record Frame(string Root,int Fps,int Page,Rect2 Region,Vector2 Offset,float Scale);
    private static Dictionary<(string,int),ImageTexture> Pages=new();
    private static Dictionary<string,List<Frame>> Clips=new();
    private static string? loadedRoot;
    private static void Load(){
        #if C1_LOCAL
        // Both outfits share the same clip timing and orrery.
        const string root="res://gpt_regent/";
#else
        var root=SkinSettings.ActorRoot;
#endif
        if(root==loadedRoot)return;
        var pages=new Dictionary<(string,int),ImageTexture>();
        var clips=ReadClips(root);
        if(SkinSettings.Alternate&&root!="res://gpt_regent/")clips["orb"]=ReadClips("res://gpt_regent/")["orb"];
        foreach(var name in new[]{"orb","guard","power","powerBody","command","dispatch","sweep","death"})
            if(!clips.ContainsKey(name))throw new IOException("Missing motion "+name);
        foreach(var (folder,page) in clips.Values.SelectMany(c=>c).Where(f=>f.Page>=0).Select(f=>(f.Root,f.Page)).Distinct()){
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
#if LORD_PACKED
            // Body clips keep only timing. The orrery is the sole raster track.
            if(a.Length==3&&a[0]!="orb"){
                frames.AddRange(Enumerable.Repeat(new Frame(root,I(1),-1,default,default,1),I(2)));
                continue;
            }
#endif
            frames.Add(new(root,I(1),I(2),new(I(3),I(4),I(5),I(6)),new(F(7),F(8)),F(9)));
        }
        return clips;
    }

    private readonly Node2D body;
    private readonly GodotObject palm;
    private readonly Sprite2D orb,action;
    private float clock,age;
    private string? current;
    // v029 aligns the palm rings at frame 20. Match that pose to the sphere peak.
    internal const float GuardPeak=.16f;
    internal static float Duration(string name)=>name=="writing"?BattleEffects.WritingCount/60f:Clips[name].Count/(float)Clips[name][0].Fps;
    private static Sprite2D Sprite(string name)=>new(){Name=name,Centered=false,RegionEnabled=true,
        RegionFilterClipEnabled=true,TextureFilter=CanvasItem.TextureFilterEnum.Linear};
#if COMBAT_TEST
    internal static void Sample(Sprite2D sprite,string name,float t)=>Show(sprite,name,t);
#endif
    private static void Show(Sprite2D sprite,string name,float t){
        if(name=="writing"){BattleEffects.ShowWriting(sprite,t);return;}
        var frames=Clips[name];
        var i=Math.Clamp((int)(t*frames[0].Fps),0,frames.Count-1);
#if LORD_PACKED
        if(name!="orb"){
            sprite.SetMeta("frame",i);sprite.Texture=null;return;
        }
#elif LORD_LOCAL
        if(name!="orb"&&sprite.HasMeta("lord_live")){
            sprite.SetMeta("frame",i);sprite.Texture=null;return;
        }
#endif
#if C1_LOCAL
        if(SkinSettings.Alternate && name!="orb"){
            sprite.SetMeta("frame",i);
            sprite.Texture=null;
            return;
        }
#endif
        var f=frames[i];
        sprite.Texture=Pages[(f.Root,f.Page)];sprite.RegionRect=f.Region;sprite.Offset=f.Offset;
        sprite.Scale=Vector2.One*(.41f/f.Scale);
        // All card renders place the Spine origin two preview pixels below
        // the ground anchor stored in motion.tsv (also true for both powers).
        if(name is not ("orb" or "death"))sprite.Offset-=new Vector2(0,2*f.Scale);
        sprite.SetMeta("frame",i);
    }
    internal Motions(Node2D layer,Node2D body){
        Load();LoadAim(layer);this.body=body;
        palm=body.Call("get_skeleton").AsGodotObject().Call("find_bone","orb_anchor").AsGodotObject();
        orb=Sprite("Orrery");action=Sprite("Action");
        layer.AddChild(orb);layer.AddChild(action);action.Hide();
        Step(0,0);
    }
    private GodotObject State=>body.Call("get_animation_state").AsGodotObject();
    private void EndWriting(){
        if(current!="writing")return;
        BattleEffects.ClearWritingLayers(action);
        action.Texture=null;action.Offset=Vector2.Zero;action.Scale=Vector2.One;
#if C1_LOCAL
        Artwork.Show();
#endif
    }
    internal void Clear(){
        EndWriting();
        ResetAim();current=null;action.Hide();body.Show();orb.Show();
    }
    internal void Play(string name){
        EndWriting();
        ResetAim();current=name;age=0;
        action.SetMeta("clip",name);Show(action,name,0);
#if C1_LOCAL
        if(name=="writing")Artwork.Hide();
#endif
        body.Hide();orb.Hide();action.Show();
    }
    internal void Step(float delta,float rate){
        bool resumed=false;
        clock=(clock+delta)%Duration("orb");
        if(current!=null){
            age+=delta*rate;
            float time=age;
            if(current=="guard")time=.40f*Ramp(age,0,GuardPeak)+Math.Max(0,age-GuardPeak);
            if(time>=Duration(current)){
                // First source frame in tools/game/motions.mjs. The renders
                // and the orb loop both sample idle starting at eight seconds.
                int first=current switch {"writing"=>10,"sweep"=>28,"command" or "dispatch"=>30,_=>40};
                clock=first/50f+Duration(current);
#if C1_LOCAL
                if(current=="writing" && BattleEffects.SplitWriting){
                    // The body and orb share a clock on each live outfit. Match
                    // the sampled source time, including any fractional overrun.
                    clock=ResumeWritingIdle(time);
                }
#endif
                Clear();
#if LORD_LOCAL
                if(lord==null){
#endif
                State.Call("get_current",0).AsGodotObject().Call("set_track_time",8f+clock);
                body.Call("update_skeleton",0f);
#if LORD_LOCAL
                }
#endif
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
    internal Sprite2D? StrikePose=>DisplayStrike?action:null;
    internal Sprite2D? GuardPose=>current=="guard"&&action.Visible?action:null;
    internal Sprite2D StartDeath(Node2D layer){
        EndWriting();
        ResetAim();current=null;action.Hide();body.Hide();orb.Hide();
#if LORD_LOCAL
        if(lord!=null){
            var marker=Sprite("Death");layer.AddChild(marker);marker.SetMeta("lord_live",true);
            marker.SetMeta("frame",0);return marker;
        }
#endif
        return CreateDeath(layer);
    }
    internal static Sprite2D CreateDeath(Node2D layer){
        Load();
        var sprite=Sprite("Death");layer.AddChild(sprite);Show(sprite,"death",0);return sprite;
    }
    internal static void DeathFrame(Sprite2D sprite,float t)=>Show(sprite,"death",t);
}
