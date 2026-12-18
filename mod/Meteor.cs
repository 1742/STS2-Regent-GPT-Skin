using Godot;
using System.Globalization;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private record FrameData(ImageTexture Texture,Vector2 Offset,float Scale,float Angle);
    private static Dictionary<(bool,int),FrameData>? alternateCasters;
    private static Dictionary<(bool,int),FrameData> AlternateCasters=>
        alternateCasters??=ReadFrames("caster","res://gpt_regent/alternate/");
    private static Dictionary<(bool,int),FrameData> ReadFrames(string name,string root="res://gpt_regent/"){
        var loaded=new Dictionary<(bool,int),FrameData>();
        foreach(var line in Godot.FileAccess.GetFileAsString(root+name+".tsv").Split('\n',StringSplitOptions.RemoveEmptyEntries)){
            var a=line.Split('\t');
            float F(int i)=>float.Parse(a[i],CultureInfo.InvariantCulture);
            int w=int.Parse(a[7]),h=int.Parse(a[8]);
            using var stream=Godot.FileAccess.OpenCompressed(root+a[2]+".bc7",Godot.FileAccess.ModeFlags.Read,Godot.FileAccess.CompressionMode.Zstd);
            if(stream==null||stream.GetLength()!=(ulong)(w*h))throw new IOException(a[2]);
            using var image=Image.CreateFromData(w,h,false,Image.Format.BptcRgba,stream.GetBuffer(w*h));
            loaded.Add((a[0]=="1",int.Parse(a[1])),new(ImageTexture.CreateFromImage(image),new(F(3),F(4)),F(5),F(6)));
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
    private sealed class Strike:LayeredEffect
    {
        private static Dictionary<(bool,int),FrameData> frames=new();
        internal static bool Ready=>frames.Count!=0;
        internal static void Load(){
            if(Ready)return;
            var loaded=ReadFrames("meteor");
            for(int i=-15;i<=57;i++)
                if(!loaded.ContainsKey((false,i))||i<=18&&!loaded.ContainsKey((true,i)))throw new IOException("Missing meteor frame "+i);
            frames=loaded;
        }

        private readonly BattleEffects host;
        private NCreature victim;
        private readonly Node2D sky;
        private readonly Sprite2D meteor,shadow,rim;
        private float age,t,axis,start,hit,sign;
        private bool resolved,landed,far;
        private Vector2 end;
        private static readonly Vector2 Center=new(0,-103);
        private const float Tilt=.4886922f,Ratio=.45f;
        public Strike(BattleEffects host,NCreature victim){
            this.host=host;this.victim=victim;
            sky=Add(host.back,new Node2D{Name="MeteorSky"});
            sky.Draw+=DrawSky;
            shadow=Add(host.back,new Sprite2D{Centered=false,RegionEnabled=true,RegionFilterClipEnabled=true});
            rim=Add(host.front,new Sprite2D{Centered=false,RegionEnabled=true,RegionFilterClipEnabled=true,
                Material=new CanvasItemMaterial{BlendMode=CanvasItemMaterial.BlendModeEnum.Add}});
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
            LightPose(head);
            meteor.Visible=t>=116;
            if(!meteor.Visible)return true;
            int index=landed?Math.Clamp(Mathf.RoundToInt((t-270)*.06f),0,57):Math.Clamp(Mathf.RoundToInt((t-270)/10),-15,-1);
            var f=frames[(far&&index<=18,index)];
            meteor.Texture=f.Texture;meteor.Offset=f.Offset/f.Scale;
            meteor.Position=landed?end:head;
            meteor.Scale=new(sign*f.Scale,f.Scale);
            meteor.Rotation=landed?0:sign*Mathf.Wrap(Tangent(a)-f.Angle,-Mathf.Pi,Mathf.Pi);
            return true;
        }
        private void LightPose(Vector2 head){
            var pose=host.motions.StrikePose;
            float u=age*1000-270,travel=Ramp(t,115,152)*MathF.Pow(1-Ramp(u,30,435),1.5f);
            shadow.Visible=rim.Visible=pose!=null&&travel>0;
            if(!rim.Visible||pose==null)return;
            foreach(var copy in new[]{shadow,rim}){
                copy.Texture=pose.Texture;copy.RegionRect=pose.RegionRect;copy.Offset=pose.Offset;
            }
            float scale=pose.Scale.X/Scale;
            var dir=(head-Center).Normalized();
            float slope=1.24f*MathF.Tanh(.85f*head.X/Math.Max(130,-head.Y));
            shadow.Transform=new Transform2D(new(scale,0),new(scale*slope,scale*(.27f-.14f*Ramp(head.Y,-458,-128))),Vector2.Zero);
            shadow.Modulate=new Color(.07f,.05f,.13f,.76f*travel);
            float flash=u<0?0:MathF.Pow(1-Ramp(u,48,340),2);
            rim.Scale=Vector2.One*scale;rim.Position=dir*1.6f;
            rim.Modulate=new Color(1,.82f,.64f,(host.motions.SoftRim?.135f:.29f)*(.36f*travel+.64f*flash));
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
