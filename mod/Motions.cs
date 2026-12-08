using Godot;
using System.Globalization;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Models;

namespace GPTRegent;

internal sealed class Motions
{
    // Explicit overrides match docs/10-card-motion.md, including generated cards.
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

    private record Frame(int Fps,int Page,Rect2 Region,Vector2 Offset,float Scale);
    private static readonly Dictionary<int,ImageTexture> Pages=new();
    private static readonly Dictionary<string,List<Frame>> Clips=new();
    private static void Load(){
        if(Clips.Count>0)return;
        var clips=new Dictionary<string,List<Frame>>();
        foreach(var line in Godot.FileAccess.GetFileAsString("res://gpt_regent/motion.tsv").Split('\n',StringSplitOptions.RemoveEmptyEntries)){
            var a=line.Split('\t');
            int I(int i)=>int.Parse(a[i],CultureInfo.InvariantCulture);
            float F(int i)=>float.Parse(a[i],CultureInfo.InvariantCulture);
            if(!clips.TryGetValue(a[0],out var frames))clips[a[0]]=frames=new();
            frames.Add(new(I(1),I(2),new(I(3),I(4),I(5),I(6)),new(F(7),F(8)),F(9)));
        }
        foreach(var name in new[]{"orb","attack","guard","skill","power","command","dispatch","sweep","death"})
            if(!clips.ContainsKey(name))throw new IOException("Missing motion "+name);
        foreach(var page in clips.Values.SelectMany(c=>c).Select(f=>f.Page).Distinct()){
            using var stream=Godot.FileAccess.OpenCompressed($"res://gpt_regent/motion{page}.sheet.bc7",
                Godot.FileAccess.ModeFlags.Read,Godot.FileAccess.CompressionMode.Zstd);
            if(stream==null||stream.GetLength()!=4194304)throw new IOException("Motion page "+page);
            using var image=Image.CreateFromData(2048,2048,false,Image.Format.BptcRgba,stream.GetBuffer(4194304));
            Pages[page]=ImageTexture.CreateFromImage(image);
        }
        foreach(var pair in clips)Clips.Add(pair.Key,pair.Value);
    }

    private readonly Node2D body;
    private readonly GodotObject palm;
    private readonly Sprite2D orb,action;
    private float clock,age,volleyHold,drillHold;
    private bool quickStrike,continuous;
    private string? current;
    // v029 aligns the palm rings at frame 20. Match that pose to the sphere peak.
    internal const float GuardPeak=.16f;
    internal static float Duration(string name)=>Clips[name].Count/(float)Clips[name][0].Fps;
    private static Sprite2D Sprite(string name)=>new(){Name=name,Centered=false,RegionEnabled=true,
        RegionFilterClipEnabled=true,TextureFilter=CanvasItem.TextureFilterEnum.Linear};
    private static void Show(Sprite2D sprite,string name,float t){
        var frames=Clips[name];
        var i=Math.Clamp((int)(t*frames[0].Fps),0,frames.Count-1);
        var f=frames[i];
        sprite.Texture=Pages[f.Page];sprite.RegionRect=f.Region;sprite.Offset=f.Offset;
        sprite.Scale=Vector2.One*(.41f/f.Scale);
        sprite.SetMeta("frame",i);
    }
    internal Motions(Node2D layer,Node2D body){
        Load();this.body=body;
        palm=body.Call("get_skeleton").AsGodotObject().Call("find_bone","orb_anchor").AsGodotObject();
        orb=Sprite("Orrery");action=Sprite("Action");
        layer.AddChild(orb);layer.AddChild(action);action.Hide();
        Step(0,0);
    }
    internal void Clear(){
        current=null;action.Hide();body.Show();orb.Show();
    }
    internal void Play(string name,bool strike,bool shower=false){
        drillHold=volleyHold=0;continuous=shower;
        current=name;age=0;quickStrike=strike;
        action.SetMeta("clip",name);Show(action,name,0);
        body.Hide();orb.Hide();action.Show();
    }
    // Renew on actual shots. Interrupted volleys naturally release the pose.
    internal void HoldDrill(bool active=true){if(current=="attack")drillHold=active?.85f:0;}
    internal void SustainVolley(){if(current=="attack")volleyHold=.48f;}
    internal void Step(float delta,float rate){
        clock=(clock+delta)%Duration("orb");
        if(current!=null){
            float dt=delta*rate;
            age+=age>=.26f&&volleyHold>0 ? dt*.12f : dt;
            if(drillHold>0){age=Math.Min(age,.30f);drillHold-=dt;}
            volleyHold=Math.Max(0,volleyHold-dt);
            float time=age;
            if(current=="guard")time=.40f*Ramp(age,0,GuardPeak)+Math.Max(0,age-GuardPeak);
            if(quickStrike){
                float t=continuous?age*1000:StrikeClock(age*1000);
                float frame=10*Ramp(t,0,15)+8*Ramp(t,15,45)+7*Ramp(t,45,70)+7*Ramp(t,70,270)+Math.Max(0,t-270)/20;
                time=(frame+.5f)/50;
            }
            if(time>=Duration(current))Clear();
            else Show(action,current,time);
        }
        // The native Spine runtime uses screen-space Y for the world transform.
        float x=palm.Call("get_world_x").AsSingle(),y=palm.Call("get_world_y").AsSingle();
        var target=new Vector2(x,-Math.Abs(y))*.205f+new Vector2(0,-32.53f+1.29f*MathF.Sin(clock*MathF.PI/2));
        orb.Position=delta==0?target:orb.Position.Lerp(target,1-MathF.Exp(-delta/.075f));
        if(current==null)Show(orb,"orb",clock);
    }
    internal static float Ramp(float t,float a,float b)=>Math.Clamp((t-a)/(b-a),0,1);
    internal static float StrikeClock(float t)=>t-Math.Clamp(t-280,0,62)*(1-Ramp(t,342,720));
    internal Sprite2D? StrikePose=>quickStrike&&current=="attack"?action:null;
    internal Sprite2D StartDeath(Node2D layer){
        current=null;action.Hide();body.Hide();orb.Hide();
        var sprite=Sprite("Death");layer.AddChild(sprite);Show(sprite,"death",0);return sprite;
    }
    internal static void DeathFrame(Sprite2D sprite,float t)=>Show(sprite,"death",t);
}
