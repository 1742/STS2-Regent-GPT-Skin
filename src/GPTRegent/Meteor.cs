using Godot;
using System.Globalization;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private static Dictionary<(bool,int),FrameData>? alternateCasters;
    private static Dictionary<(bool,int),FrameData> AlternateCasters=>
        alternateCasters??=ReadFrames("caster","res://gpt_regent/alternate/");
    private static Dictionary<(bool,int),FrameData> ReadFrames(string name,string root="res://gpt_regent/"){
        var loaded=new Dictionary<(bool,int),FrameData>();
        foreach(var line in Godot.FileAccess.GetFileAsString(root+name+".tsv").Split('\n',StringSplitOptions.RemoveEmptyEntries)){
            var a=line.Split('\t');
            float F(int i)=>float.Parse(a[i],CultureInfo.InvariantCulture);
            int w=int.Parse(a[7]),h=int.Parse(a[8]);
            int position=int.Parse(a[10]),total=int.Parse(a[11]);
            if(w<=0 || h<=0 || position<0 || total>3145728 || (long)position+(long)w*h>total)
                throw new IOException("Invalid FX slice "+a[2]);
            string bank="res://"+a[9];
            if(position==0 && !Godot.FileAccess.FileExists(bank))throw new IOException(bank);
            loaded.Add((a[0]=="1",int.Parse(a[1])),new(bank,position,total,w,h,new(F(3),F(4)),F(5),F(6)));
        }
        return loaded;
    }
    private abstract class LayeredEffect:Animation
    {
        // Overlapping effects share the same temporary draw order. Restore
        // only values we still own, including on combat exit or interruption.
        private static readonly Dictionary<Control,(int Original,int Count)> raised=new();
        private readonly List<Control> bars=new();
        protected void ShowBars(bool intents=false){
            if(NCombatRoom.Instance is not {} room)return;
            foreach(var actor in room.CreatureNodes){
                Raise(actor.GetNodeOrNull<Control>("%HealthBar"));
                if(intents)Raise(actor.IntentContainer);
            }
            void Raise(Control? bar){
                if(!Live(bar)||bar!.ZIndex>2)return;
                var state=raised.GetValueOrDefault(bar,(bar.ZIndex,0));
                raised[bar]=(state.Item1,state.Item2+1);
                bars.Add(bar);bar.ZIndex=2;
            }
        }
        public override void Free(){
            foreach(var bar in bars){
                var state=raised[bar];
                if(state.Count>1)raised[bar]=(state.Original,state.Count-1);
                else{
                    raised.Remove(bar);
                    if(GodotObject.IsInstanceValid(bar)&&bar.ZIndex==2)bar.ZIndex=state.Original;
                }
            }
            bars.Clear();base.Free();
        }
        protected T Add<T>(Node parent,T node) where T:Node{
            nodes.Add(node);parent.AddChild(node);return node;
        }
    }
    private sealed class Strike:MeteorCast
    {
        private static Dictionary<(bool,int),FrameData> frames=new();
        private static Dictionary<(bool,int),FrameData>? cometFrames;
        private readonly bool useComet;
        internal static bool Ready=>frames.Count!=0;
        internal static void Load(){
            if(Ready)return;
            var loaded=ReadFrames("meteor");
            for(int i=-15;i<=57;i++)
                if(!loaded.ContainsKey((false,i))||i<=18&&!loaded.ContainsKey((true,i)))throw new IOException("Missing meteor frame "+i);
            frames=loaded;
            // Older packs only contain the base meteor. Keep all five cards usable.
            if(!Godot.FileAccess.FileExists("res://gpt_regent/comet.tsv"))return;
            var variant=ReadFrames("comet");
            for(int i=-15;i<=18;i++)
                if(!variant.ContainsKey((false,i))||!variant.ContainsKey((true,i)))throw new IOException("Missing comet frame "+i);
            cometFrames=variant;
        }

        private NCreature victim;
        private readonly Node2D sky;
        private readonly Sprite2D meteor;
        private float age,t,axis,start,hit,sign;
        private bool resolved,landed,far;
        private Vector2 end;
        private const float Tilt=.4886922f,Ratio=.45f;
        public Strike(BattleEffects host,NCreature victim,bool comet=false):base(host){
            this.victim=victim;
            useComet=comet && cometFrames!=null;
            if(useComet)Trace("comet v004");
            sky=Add(host.back,new Node2D{Name="MeteorSky"});
            sky.Draw+=DrawSky;
            if(useComet)SetupLight(new Vector3(.70f,.82f,1),new Vector3(.88f,.82f,1));
            else SetupLight();
            meteor=Add(host.front,new Sprite2D{Name="Meteor",Centered=false,ZIndex=1,Visible=false,
                TextureFilter=CanvasItem.TextureFilterEnum.Linear});
            Aim();Step(0);
        }
        public void Hit(Creature target){
            victim=NCombatRoom.Instance?.GetCreatureNodeIncludingDying(target)??victim;
            resolved=true;
            if(Live(victim)&&!landed)Aim();
            Trace("hit "+end+" lead="+age);
        }
        private Vector2 Mirror(Vector2 v)=>new(sign*v.X,v.Y);
        private Vector2 Point(float a)=>Center+Mirror(new Vector2(MathF.Cos(a),Ratio*MathF.Sin(a)).Rotated(Tilt)*axis);
        private float Tangent(float a)=>new Vector2(-MathF.Sin(a),Ratio*MathF.Cos(a)).Angle()+Tilt;
        private void Aim(){
            var p=host.front.ToLocal(victim.VfxSpawnPosition);
            var feet=host.front.ToLocal(victim.GlobalPosition);
            // Creature origins sit slightly below the visible foot contact.
            var target=new Vector2(p.X,feet.Y-48);
            if(target.DistanceSquaredTo(end)<.25f&&axis>0)return;
            end=target;sign=end.X<0?-1:1;far=Math.Abs(end.X)>595;
            var v=Mirror(end-Center).Rotated(-Tilt);v.Y/=Ratio;
            axis=Math.Max(1,v.Length());
            float stop=v.Angle();
            hit=stop;
            while(hit>stop-MathF.PI&&Point(hit).DistanceTo(end)<Math.Min(77,axis*.4f))hit-=.002f;
            start=stop;
            while(start>stop-MathF.PI&&Point(start).Y>-468&&MathF.Sin(Tangent(start))>0)start-=.003f;
            if(start>=hit)start=hit-.85f;
        }
        public override bool Step(float delta){
            age+=delta*Rate;
            if(!Live(host.front)||age>1.24f)return false;
            if(!landed&&Live(victim))Aim();
            else if(!landed&&!resolved)return false;
            t=StrikeClock(age*1000);
            if(t>=270&&!landed){landed=true;ShowBars();Trace("meteor contact "+end+" age="+age+" far="+far);}
            float q=Ramp(t,110,270),a=Mathf.Lerp(start,hit,.74f*q+.26f*q*q*q*q);
            var head=Point(a);
            sky.QueueRedraw();
            UpdateLight(t,head,end);
            meteor.Visible=t>=116;
            if(!meteor.Visible)return true;
            int index=landed?Math.Clamp(Mathf.RoundToInt((t-270)*.06f),0,57):Math.Clamp(Mathf.RoundToInt((t-270)/10),-15,-1);
            var bank=useComet && index<=18 ? cometFrames! : frames;
            var f=bank[(far&&index<=18,index)];
            meteor.Texture=f.Texture;meteor.Offset=f.Offset/f.Scale;
            meteor.Position=landed?end:head;
            meteor.Scale=new(sign*f.Scale,f.Scale);
            meteor.Rotation=landed?0:sign*Mathf.Wrap(Tangent(a)-f.Angle,-Mathf.Pi,Mathf.Pi);
            return true;
        }
        private static float Noise(int i){
            uint x=(uint)(i+11)*2654435761u;
            x=(x^(x>>16))*2246822519u;
            return (x>>8)/16777216f;
        }
        // Pick up the two edges as the baked tail opens. The ribbons keep
        // moving independently of the impact frames and the orbital markings.
        private void DrawCometThreads(float u){
            if(u<=88 || u>=760)return;
            const int count=36;
            var points=new Vector2[count];
            var colors=new Color[count];
            for(int i=0;i<16;i++){
                float side=i%2==0?1:-1;
                float lifetime=490+Noise(i+37)*260;
                float fade=Ramp(u,88,187)*(1-Ramp(u,lifetime-258,lifetime));
                if(fade<=0)continue;
                float phase=Noise(i+78)*Mathf.Tau;
                float width=1.2f+Noise(i+65)*1.55f;
                float offset=37+Noise(i+102)*66;
                float drift=Ramp(u,88,lifetime);
                float start=.04f+.16f*Noise(i+64)+.15f*drift*drift;
                float length=.35f+.4f*Noise(i+19);
                var tint=i%4<2?new Color(1,.87f,.62f):
                    side<0?new Color(.57f,.82f,1):new Color(.81f,.67f,1);
                for(int j=0;j<count;j++){
                    float s=(float)j/(count-1),f=start+s*length;
                    float a=hit-1.14f*f;
                    var normal=Mirror(Vector2.Right.Rotated(Tangent(a)).Orthogonal());
                    float wave=phase+f*11+drift*2.5f;
                    float y=side*(offset*(1-.45f*f)+drift*30)+
                        (12+10*f)*MathF.Sin(wave)+6*MathF.Cos(2.3f*wave);
                    points[j]=Point(a)+normal*y+Vector2.Up*(drift*drift*23);
                    float taper=Ramp(s,0,.18f)*(1-Ramp(s,.65f,1));
                    float glint=.65f+.29f*MathF.Cos(wave*1.8f-drift*6);
                    colors[j]=new Color(tint,taper*glint*fade);
                }
                sky.DrawPolylineColors(points,colors,width,true);
            }
        }
        // Fixed seeds keep the fragments attached to their own points at any speed.
        private void DrawCometDust(float u){
            if(u<32 || u>940)return;
            for(int i=0;i<180;i++){
                float f=.04f+.85f*Noise(i),side=i%2==0?1:-1;
                bool star=i%9==0;
                float delay=33+171*f+Noise(i+200)*62;
                // Keep the initial release brisk, then let bright particles coast.
                float duration=354+Noise(i+400)*236+(star?171:0);
                float elapsed=u-delay;
                float q=.32f*Ramp(elapsed,0,85)+.68f*Ramp(elapsed,85,Math.Min(duration,935-delay));
                if(q<=0||q>=1)continue;
                float a=hit-1.14f*f;
                var dir=Vector2.Right.Rotated(Tangent(a));
                float spread=side*((16+Noise(i+600)*70)*(1-.45f*f)+q*(18+Noise(i+800)*65));
                float drift=(1-(1-q)*(1-q))*(14+Noise(i+1000)*61);
                var p=Point(a)+Mirror(dir.Orthogonal()*spread-dir*drift)+Vector2.Up*(42*q*q);
                float flash=MathF.Sin(Mathf.Pi*MathF.Pow(q,.82f));
                var tint=i%3==0?new Color(1,.82f,.48f):new Color(.68f,.78f,1);
                if(!star){
                    float length=1+(1-q)*(1-q)*(7+Noise(i+1200)*36);
                    sky.DrawLine(p,p+Mirror(dir)*length,new Color(tint,flash),1+Noise(i+1400)*2,true);
                    continue;
                }
                float size=flash*(7+Noise(i+1600)*14);
                if(size<1)continue;
                var x=Vector2.Right.Rotated(side*(.16f+q*.39f))*size;
                var y=x.Orthogonal()*.8f;
                sky.DrawCircle(p,size*.58f,new Color(tint,.2f*flash));
                sky.DrawColoredPolygon([p+x,p+(x+y)*.14f,p+y,p+(y-x)*.14f,p-x,p-(x+y)*.14f,p-y,p+(x-y)*.14f],
                    new Color(tint.Lerp(Colors.White,.58f),flash));
            }
        }
        private void DrawSky(){
            float night=(1-MathF.Pow(1-Ramp(t,0,165),3))*(1-Ramp(t,370,850));
            var rect=sky.GetViewportRect();
            var inv=sky.GetGlobalTransformWithCanvas().AffineInverse();
            var top=new Color(.04f,.04f,.12f,.79f*night);
            var clear=new Color(.09f,.07f,.16f,0);
            var bottom=new Vector2(0,rect.Size.Y*.65f);
            sky.DrawPolygon(new[]{inv*Vector2.Zero,inv*new Vector2(rect.Size.X,0),inv*(bottom+new Vector2(rect.Size.X,0)),inv*bottom},
                new[]{top,top,clear,clear});
            if(useComet){
                DrawCometThreads(t-270);
                DrawCometDust(t-270);
            }
            float alpha=Ramp(t,78,111)*(1-Ramp(t,295,735));
            if(alpha<=0)return;
            var line=new Color(.957f,.937f,1,alpha);
            var path=new Vector2[241];
            for(int i=0;i<=240;i++)path[i]=Point(Mathf.Tau*i/240);
            sky.DrawPolyline(path,new Color(.13f,.09f,.17f,alpha),4,true);
            sky.DrawPolyline(path,line,1.8f,true);
            for(int i=0;i<240;i++){
                var d=(path[i+1]-path[i]).Normalized();var n=new Vector2(-d.Y,d.X)*sign;
                sky.DrawLine(path[i]+4*n,path[i]+(i%5==0?12:7)*n,new Color(1,1,1,alpha*(i%5==0?1:.5f)),1.2f,true);
                if(i%15==0)sky.DrawColoredPolygon(new[]{path[i]+8*d,path[i]+2*n,path[i]-8*d,path[i]-2*n},line);
            }
        }
    }
}
