using System.Globalization;
using Godot;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Commands.Builders;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Models.Powers;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Saves;
using MegaCrit.Sts2.Core.Settings;

namespace GPTRegent;

// Compiled into Smoke only. All times below are seconds of visual playback.
// No gameplay queue waits, input cancellation or damage hooks in this controller.
internal sealed partial class DuetTest
{
    internal static DuetTest? Active;
    readonly Creature hero;
    readonly Node2D layer;
    readonly Node2D stage=new(){Name="D2Probe",ZIndex=5};
    readonly Sprite2D art=new(){Centered=false,TextureFilter=CanvasItem.TextureFilterEnum.Linear};
    readonly List<(ImageTexture tex,float[] row)> poses=new();
    readonly List<(Vector2 point,float start,int kind)> sparks=new();
    readonly List<(Vector2 a,Vector2 b,float start,int blade)> edges=new();
    readonly List<int> sequence=new();
    enum Phase { Home, Wind, Follow, Withdraw, Blink, Settle }
    Phase phase;
    CardPlay? play;
    Creature? target;
    int number,cel,contacts,attacks,swings,aborts,relinks,returns;
    float age,clock,x,from,dest,duration;
    bool enabled,marked;
    const float Size=.41f;
    readonly Color violet=new("b15bff"),shine=new("f5dcff");
    readonly StreamWriter timeline;
    float Gap=>SaveManager.Instance.PrefsSave.FastMode switch { FastModeType.Fast=>.30f,FastModeType.Instant=>.18f,_=>.43f };
    float Lead=>SaveManager.Instance.PrefsSave.FastMode switch { FastModeType.Fast=>.085f,FastModeType.Instant=>.018f,_=>.158f };
    int Contact=>number==1?76:number==2?105:150;
    int End=>number==1?91:number==2?114:165;
    readonly Control display=NCombatRoom.Instance!.Ui.PlayContainer;
    readonly Vector2 displayOrigin;
    static float Ease(float t)=>Mathf.SmoothStep(0f,1f,t);
    static int Frame(int a,int b,float t)=>Mathf.RoundToInt(Mathf.Lerp((float)a,b,Mathf.Clamp(t,0,1)));
    void Note(string name){
        var s=FormattableString.Invariant($"{Time.GetTicksMsec()},{Engine.GetProcessFrames()},{clock:F4},{name},{phase},{number},{cel},{x:F1},{age:F3}");
        timeline.WriteLine(s);GD.Print("[duet] ",s);
    }
    DuetTest(Creature owner,Node2D node,string folder,string path){
        hero=owner;layer=node;displayOrigin=display.Position;
        foreach(var line in File.ReadLines(Path.Combine(folder,"poses.csv"))){
            var row=line.Split(',').Select(v=>float.Parse(v,CultureInfo.InvariantCulture)).ToArray();
            using var im=Image.LoadFromFile(Path.Combine(folder,poses.Count+".png"));
            if(im==null||im.IsEmpty())throw new IOException("D2 frame "+poses.Count);
            poses.Add((ImageTexture.CreateFromImage(im),row));
        }
        timeline=new StreamWriter(Path.Combine(path,"timeline.csv")){AutoFlush=true};
        timeline.WriteLine("ms,frame,clock,event,state,stage,cel,x,age");
        stage.Visible=false;stage.Scale=Vector2.One*1.5f;
        layer.GetParent().AddChild(stage);stage.AddChild(art);
        stage.Position=layer.Position;
        stage.Draw+=Draw;
        layer.GetTree().ProcessFrame+=Tick;
    }
    void Dispose(){
        if(GodotObject.IsInstanceValid(display))display.Position=displayOrigin;
        layer.GetTree().ProcessFrame-=Tick;
        stage.Draw-=Draw;stage.QueueFree();layer.Show();
        Active=null;timeline.Dispose();
    }
    Vector2 Point(Creature? victim){
        var n=victim==null?null:NCombatRoom.Instance?.GetCreatureNodeIncludingDying(victim);
        return GodotObject.IsInstanceValid(n)?stage.ToLocal(n!.VfxSpawnPosition):new Vector2(480,-94);
    }
    bool Matches(CardPlay p)=>enabled&&p.Player.Creature==hero&&p.Card is StrikeRegent or SevenStars or Stardust;
    internal bool Bind(AttackCommand cmd,CardPlay p){
        if(!Matches(p))return false;
        cmd.WithHitVfxNode(actual=>{Hit(p,actual);return null;});return true;
    }
    internal bool Start(CardPlay p){
        if(!enabled||p.Player.Creature!=hero)return false;
        if(!Matches(p)){
            if(phase!=Phase.Home){
                aborts++;Note("cancel-"+p.Card.GetType().Name);
                edges.Clear();GoHome();
            }
            play=null;target=null;
            return false;
        }
        bool near=phase is Phase.Follow or Phase.Withdraw;
        bool same=near&&p.Target!=null&&p.Target==target;
        if(same&&phase==Phase.Withdraw){relinks++;Note("relink");}
        if(near&&!same)Note("retarget");
        from=x;play=p;target=p.Target;
        number=same&&number<3?number+1:1;
        sequence.Add(number);attacks++;
        var leadTarget=target??CombatManager.Instance.DebugOnlyGetState()?.HittableEnemies.FirstOrDefault();
        dest=Point(leadTarget).X-(1110-poses[Contact].row[0])*Size;
        age=0;phase=Phase.Wind;marked=false;duration=Lead;
        edges.Clear();Note("start-"+p.Card.GetType().Name);
        return true;
    }
    void Hit(CardPlay p,Creature actual){
        if(p!=play||!enabled)return;
        var at=Point(actual);
        contacts++;
        if(!marked){
            marked=true;swings++;target=actual;
            dest=at.X-(1110-poses[Contact].row[0])*Size;
            age=0;phase=Phase.Follow;
            Show(Contact,dest);Note("hit");
        }else Note("extra");
        sparks.Add((at,clock,number));
        stage.QueueRedraw();
    }
    void GoHome(){
        from=x;age=0;phase=Phase.Blink;art.Visible=false;Note("return");
    }
    void Show(int f,float horizontal){
        cel=f;x=horizontal;
        (var tex,var row)=poses[f];
        art.Texture=tex;art.Scale=Vector2.One*(Size/.6f);
        art.Position=new Vector2(x,0)+new Vector2(row[1],row[2])*(Size/.6f);
        if((phase==Phase.Wind&&age>duration*.55f||phase==Phase.Follow&&age<.095f)&&art.Visible){
            for(int i=0;i<2;i++){
                if(number!=3&&number==i+1)continue;
                int j=3+i*4;
                edges.Add((new Vector2(x,0)+new Vector2(row[j],row[j+1])*Size,
                    new Vector2(x,0)+new Vector2(row[j+2],row[j+3])*Size,clock,i));
            }
        }
    }
    void Tick(){
        if(CombatManager.Instance.IsPaused||layer.GetTree().Paused)return;
        var dt=(float)layer.GetProcessDeltaTime();
        clock+=dt;
        bool show=hero.IsAlive&&hero.GetPower<VoidFormPower>()!=null&&CombatManager.Instance.IsInProgress;
        if(show!=enabled){
            enabled=show;stage.Visible=show;layer.Visible=!show;
            display.Position=displayOrigin+(show?display.Size*new Vector2(-.184f,-.063f):Vector2.Zero);
            phase=Phase.Home;play=null;target=null;age=0;x=0;number=0;
            edges.Clear();sparks.Clear();Note(show?"form":"off");
        }
        if(!enabled)return;
        age+=dt;art.Visible=true;
        sparks.RemoveAll(s=>clock-s.start>.19f);
        edges.RemoveAll(s=>clock-s.start>.082f);
        switch(phase){
            case Phase.Home:Show((int)(19-19*MathF.Cos(age*3)),0);break;
            case Phase.Wind:{
                float u=Mathf.Min(1,age/duration);
                bool travel=MathF.Abs(dest-from)>94;
                if(travel&&u<.36f){
                    Show(Frame(53,62,u/.36f),from+u*20);
                }else{
                    int f=number switch{
                        1=>Frame(67,75,(u-.36f)/.64f),
                        2=>Frame(91,104,u),
                        _=>Frame(114,149,u)
                    };
                    float offset=(poses[f].row[0]-poses[Contact].row[0])*Size;
                    Show(f,travel?dest+offset:Mathf.Lerp(from,dest+offset,Ease(u*2.8f)));
                }
                if(age>.8f){Note("miss");GoHome();}
                break;
            }
            case Phase.Follow:{
                float t=Mathf.Clamp(age/Gap,0,1);
                int f=Frame(Contact,End,t*(1.7f-.7f*t));
                Show(f,dest+(poses[f].row[0]-poses[Contact].row[0])*Size);
                if(age>=Gap){
                    phase=Phase.Withdraw;age=0;from=x;Note("withdraw");
                }
                break;
            }
            case Phase.Withdraw:{
                float u=Ease(age/.205f);
                int f=number switch{1=>Frame(260,279,u),2=>Frame(280,300,u),_=>Frame(165,188,u)};
                Show(f,from-19*u);
                if(age>=.205f)GoHome();
                break;
            }
            case Phase.Blink:
                art.Visible=false;
                if(age>.044f){
                    age=0;phase=Phase.Settle;art.Visible=true;Show(199,6);returns++;Note("home");
                }
                break;
            case Phase.Settle:
                Show(Frame(199,233,age/.36f),6*(1-Ease(age/.17f)));
                if(age>=.36f){age=0;phase=Phase.Home;number=0;Note("idle");}
                break;
        }
        stage.QueueRedraw();
    }
    void Draw(){
        if(!enabled)return;
        if(art.Visible){
            stage.DrawSetTransform(new Vector2(x,0),0,new Vector2(1,.135f));
            stage.DrawCircle(Vector2.Zero,38,new Color(0,0,0,.25f));
            stage.DrawSetTransform(Vector2.Zero);
        }
        if(phase==Phase.Blink||phase==Phase.Wind&&age<.10f&&MathF.Abs(dest-from)>94){
            float s=phase==Phase.Blink?1-age/.07f:MathF.Sin(age*30);
            foreach(float px in new[]{from,phase==Phase.Blink?0:dest}){
                var v=new Vector2(px,-100);var r=new Vector2(39,-108)*s;
                stage.DrawLine(v-r,v+r,violet,3,true);stage.DrawLine(v-r,v+r,shine,1,true);
            }
        }
        for(int j=0;j<2;j++){
            Vector2? point=null;
            foreach(var e in edges.Where(e=>e.blade==j)){
                float k=1-(clock-e.start)/.083f;
                if(point is Vector2 prior&&prior.DistanceTo(e.b)<134&&MathF.Abs((e.b-prior).Cross(e.a-e.b))>1){
                    stage.DrawColoredPolygon(new[]{prior,e.b,e.a.Lerp(e.b,.46f)},new Color(violet,.35f*k));
                    stage.DrawLine(prior,e.b,new Color(shine,k),1.65f,true);
                }
                point=e.b;
            }
        }
        foreach(var s in sparks){
            var a=(clock-s.start)/.19f;
            for(int j=0;j<8;j++){
                var v=Vector2.Right.Rotated((s.kind==2?-.52f:.34f)+j*MathF.PI/4);
                stage.DrawLine(s.point+v*(a*44),s.point+v*((j%4==0?86:j%2==0?38:21)+a*27),
                    new Color(j%2==0?shine:violet,1-a),MathF.Max(1,(1-a)*4),true);
            }
        }
    }
}
