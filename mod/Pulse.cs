using Godot;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Nodes.Vfx.Utilities;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private Pulse? StartPulse(CardPlay play){
        if(!Pulse.Ready||death!=null)return null;
        var enemies=NCombatRoom.Instance?.CreatureNodes.Where(n=>n.Entity.IsEnemy&&n.Entity.IsAlive).ToArray();
        if(enemies is not {Length:>0})return null;
        var fx=new Pulse(this,play,enemies);
        playing.Add(fx);
        return fx;
    }

    private sealed class Pulse:LayeredEffect
    {
        // Read the live battle below the artwork and HUD. The two bands bend
        // light in opposite directions, with no displacement outside the rim.
        private const string LensCode="""
            shader_type canvas_item;
            render_mode unshaded;
            uniform sampler2D scene : hint_screen_texture, repeat_disable, filter_linear;
            uniform vec2 bx;
            uniform vec2 by;
            uniform float radius;
            uniform float strength;
            varying vec2 pos;
            void vertex(){pos=VERTEX;}
            void fragment(){
                float d=length(pos);
                float z=(d-radius)/66.0;
                if(z < -0.9 || z > 1.0) discard;
                float offset=24.0*(1.0-smoothstep(0.0,1.0,abs(z-0.19)*1.45))
                    -9.0*(1.0-smoothstep(0.0,1.0,abs(z+0.55)*3.0));
                if(abs(offset)<0.01) discard;
                vec2 dir=(bx*pos.x+by*pos.y)/max(1.0,d);
                COLOR=vec4(textureLod(scene,SCREEN_UV-dir*SCREEN_PIXEL_SIZE*offset*strength,0.0).rgb,1.0);
            }
            """;
        // Soft, bounded copies of the enemy image work for both Spine and
        // sprite enemies. No duplicate gameplay nodes or viewport readbacks.
        private const string EchoCode="""
            shader_type canvas_item;
            render_mode unshaded;
            uniform sampler2D scene : hint_screen_texture, repeat_disable, filter_linear;
            uniform vec2 shift;
            uniform float opacity;
            varying vec2 pos;
            void vertex(){pos=VERTEX;}
            void fragment(){
                float mask=1.0-smoothstep(0.65,1.0,length(pos));
                vec3 c=textureLod(scene,SCREEN_UV-shift*SCREEN_PIXEL_SIZE,0.0).rgb;
                float l=max(c.r,max(c.g,c.b));
                COLOR=vec4(mix(c,vec3(0.70,0.76,0.88)*l,0.38)*1.48,mask*opacity*smoothstep(0.09,0.34,l));
            }
            """;
        private const string TrailCode="""
            shader_type canvas_item;
            uniform vec2 direction;
            uniform float front;
            varying float along;
            void vertex(){along=dot(VERTEX,direction);}
            void fragment(){
                COLOR.rgb=mix(COLOR.rgb,vec3(0.76,0.83,0.90),0.36);
                COLOR.a*=1.0-smoothstep(front-21.0,front+13.0,along);
            }
            """;
        private static Shader? lensShader,echoShader,trailShader;
        private static Dictionary<(bool,int),FrameData> frames=new();
        internal static bool Ready=>frames.Count!=0;
        internal static void Load(){
            if(Ready)return;
            var data=ReadFrames("pulse");
            foreach(var (start,count) in new[]{(0,48),(100,17),(200,16),(300,38),(400,25),(500,25),(600,3),(700,120)})
                for(int i=start;i<start+count;i++)if(!data.ContainsKey((false,i)))throw new IOException("Missing pulse frame "+i);
            lensShader=new Shader{Code=LensCode};echoShader=new Shader{Code=EchoCode};trailShader=new Shader{Code=TrailCode};
            frames=data;
        }
        private static float Out(float x)=>1-MathF.Pow(1-x,3);
        private static Vector2[] Box(float s)=>new[]{new Vector2(-s,-s),new Vector2(s,-s),new Vector2(s,s),new Vector2(-s,s)};
        private static Color Alpha(float a)=>new(1,1,1,Math.Clamp(a,0,1));
        private static void Art(Sprite2D node,int frame,Vector2 pos,Vector2 scale,float alpha=1){
            node.Visible=alpha>.001f;
            if(!node.Visible)return;
            var f=frames[(false,frame)];
            node.Texture=f.Texture;node.Offset=f.Offset;node.Position=pos;node.Scale=scale;node.Modulate=Alpha(alpha);
        }
        private Sprite2D Sprite(string name)=>Add(host.front,new Sprite2D{Name=name,Centered=false,ZIndex=1,Visible=false});
        private Polygon2D Screen(Shader shader,float size)=>Add(host.front,new Polygon2D{
            Polygon=Box(size),Material=new ShaderMaterial{Shader=shader},ZIndex=1,Visible=false});
        private readonly BattleEffects host;
        internal readonly CardPlay Play;
        private readonly Vector2 center,floor;
        private readonly float width,lead;
        private readonly Sprite2D seed,sun,flare,dust,tail,spill,rim;
        private readonly Polygon2D sky;
        private readonly BackBufferCopy copy;
        private readonly List<Wave> waves=new();
        private int launched;
        private float age;
        private sealed record Pose(float Time,Texture2D Texture,Rect2 Region,Vector2 Offset,Vector2 Scale);
        private readonly Queue<Pose> poses=new();
        private sealed record Victim(Vector2 Point,Vector2 Extent,Polygon2D[] Echo,Node2D Sparks);
        private sealed class Wave(float start){
            public readonly float Start=start;
            public float Contact=-1;
            public required Polygon2D Lens;
            public required Sprite2D Shell,Ground;
            public required Sprite2D[] Ghost;
            public readonly List<Victim> Targets=new();
            public bool Swept;
            // The first actual target anchors the whole wave. Do not restart it
            // for subsequent enemies in the same damage command.
            public float Time(float now)=>Contact<0?Math.Min(60,now-Start):62+now-Contact;
        }
        public Pulse(BattleEffects host,CardPlay play,NCreature[] enemies){
            this.host=host;Play=play;lead=play.Card is DyingStar?267:122;
            var points=enemies.Select(n=>host.front.ToLocal(n.VfxSpawnPosition)).ToArray();
            float left=points.Min(v=>v.X),right=points.Max(v=>v.X);
            floor=new((left+right)/2,enemies.Average(n=>host.front.ToLocal(n.GlobalPosition).Y)-16);
            center=new(floor.X,Math.Min(floor.Y-200,points.Min(v=>v.Y)-142));
            width=Math.Clamp((right-left+390)/600,.72f,1.65f);
            ShowBars(true);
            sky=Add(host.front,new Polygon2D{Name="PulseSky",Polygon=Box(5000),ZIndex=1,Color=Colors.Transparent});
            rim=Add(host.front,new Sprite2D{Centered=false,RegionEnabled=true,RegionFilterClipEnabled=true,ZIndex=1,
                Visible=false,Material=new CanvasItemMaterial{BlendMode=CanvasItemMaterial.BlendModeEnum.Add}});
            copy=Add(host.front,new BackBufferCopy{ZIndex=1,Visible=false,CopyMode=BackBufferCopy.CopyModeEnum.Viewport});
            seed=Sprite("PulseSeed");spill=Sprite("PulseLight");dust=Sprite("PulseInfall");
            sun=Sprite("PulseSun");flare=Sprite("PulseFlare");tail=Sprite("PulseTail");
            Trace($"pulse start {play.Card.GetType().Name} center={center}");
        }
        public void Begin(){
            var wave=new Wave(waves.Count==0?lead:age+103){
                Lens=Screen(lensShader!,1150),Shell=Sprite("PulseShell"),Ground=Sprite("PulseGround"),
                Ghost=Enumerable.Range(0,2).Select(_=>Add(host.back,new Sprite2D{Name="PulseTrail",Centered=false,
                    RegionEnabled=true,RegionFilterClipEnabled=true,Visible=false,Material=new ShaderMaterial{Shader=trailShader}})).ToArray()
            };
            // The screen copy precedes the art. Draw all lenses immediately
            // afterwards, or their sampled background erases the sun and its glow.
            host.front.MoveChild(wave.Lens,copy.GetIndex()+1);
            foreach(var sprite in new[]{dust,sun,flare,tail})host.front.MoveChild(sprite,-1);
            wave.Lens.Position=center;
            waves.Add(wave);
            if(Play.Card is AstralPulse or Radiate)host.motions.SustainVolley();
            launched++;
            Trace("pulse windup "+launched);
        }
        public void Hit(Creature target){
            if(waves.Count==0)Begin();
            var w=waves[^1];
            if(w.Contact<0){
                w.Contact=age;
                if(Play.Card is DyingStar)ReplacedDyingStars.GetValue(Play,_=>new object());
                NGame.Instance?.ScreenShake(ShakeStrength.Weak,ShakeDuration.Short);
                Trace($"pulse impact {launched} age={age}");
            }
            var node=NCombatRoom.Instance?.GetCreatureNodeIncludingDying(target);
            if(!Live(node))return;
            var point=host.front.ToLocal(node!.VfxSpawnPosition);
            var size=node.Hitbox.GetGlobalRect().Size;
            var half=host.front.GlobalTransform.AffineInverse().BasisXform(size).Abs()*.61f;
            var sparks=Add(host.front,new Node2D{Position=point,ZIndex=1});
            for(int i=0;i<16;i++){
                float len=4+(i*13%17);
                sparks.AddChild(new Polygon2D{Rotation=i*2.4f,Color=new Color(i%2==0?"fffdf4":"f4ce86"),
                    Polygon=new[]{new Vector2(-len,0),new Vector2(0,-1.5f),new Vector2(len,0),new Vector2(0,1.5f)}});
            }
            w.Targets.Add(new(point,new(Math.Max(70,half.X),Math.Max(60,half.Y)),
                new[]{Screen(echoShader!,1),Screen(echoShader!,1)},sparks));
            Trace("pulse target "+point);
        }
        private void Enemy(Victim victim,float t){
            float k=Out(Ramp(t,-15,202)),f=Ramp(t,-15,25)*(1-Ramp(t,70,267));
            var dir=victim.Point-center;
            dir=new Vector2(Math.Clamp(dir.X/100,-1,1),.29f);
            for(int n=1;n<=2;n++){
                var echo=victim.Echo[n-1];
                echo.Visible=f>.001f;
                if(!echo.Visible)continue;
                var offset=dir*(35*k*n);
                echo.Position=victim.Point+offset;echo.Scale=victim.Extent;
                var mat=(ShaderMaterial)echo.Material;
                mat.SetShaderParameter("shift",host.front.GetGlobalTransformWithCanvas().BasisXform(offset));
                mat.SetShaderParameter("opacity",f*(n==1 ? .58f : .30f));
            }
            victim.Sparks.Modulate=Alpha(f);
            for(int i=0;i<16;i++)victim.Sparks.GetChild<Node2D>(i).Position=Vector2.FromAngle(i*2.4f)*(24+k*(25+i*29%59));
        }
        private void Trail(Wave w,float radius){
            var body=new Vector2(7,-107);
            var dir=(body-center).Normalized();
            float passed=radius-body.DistanceTo(center);
            for(int n=1;n<=2;n++){
                var ghost=w.Ghost[n-1];float q=passed-12*(n-1);
                float alpha=Ramp(q,-83,42)*(1-Mathf.SmoothStep(116,392,q));
                ghost.Visible=alpha>.001f&&poses.Count>0;
                if(!ghost.Visible)continue;
                var pose=poses.LastOrDefault(p=>p.Time<=age-18*n)??poses.Peek();
                ghost.Texture=pose.Texture;ghost.RegionRect=pose.Region;ghost.Offset=pose.Offset;
                ghost.Scale=pose.Scale;ghost.Position=dir*(39*n*Out(Ramp(q,-68,222)));
                ghost.Modulate=Alpha(alpha*(n==1 ? .58f : .30f));
                var mat=(ShaderMaterial)ghost.Material;
                mat.SetShaderParameter("direction",dir*pose.Scale);
                mat.SetShaderParameter("front",q+body.Dot(dir));
                if(!w.Swept){Trace("pulse caster trail");w.Swept=true;}
            }
        }
        private bool DrawWave(Wave w){
            float u=w.Time(age),v=u-Math.Clamp(u-62,0,26),t=u-62;
            float radius=42+2.39f*v-.0011f*v*v,f=u<0?0:1-Mathf.SmoothStep(100,485,v);
            w.Lens.Visible=f>.001f;
            if(w.Lens.Visible){
                var mat=(ShaderMaterial)w.Lens.Material;
                var tr=host.front.GetGlobalTransformWithCanvas();
                mat.SetShaderParameter("bx",tr.X);mat.SetShaderParameter("by",tr.Y);
                mat.SetShaderParameter("radius",radius);mat.SetShaderParameter("strength",f);
            }
            Art(w.Shell,100+Math.Clamp(Mathf.RoundToInt(v/30),0,16),center,Vector2.One*(radius/360),f);
            Art(w.Ground,300+Math.Clamp(Mathf.RoundToInt(t*.06f),0,37),floor,new(width,1),t>=0&&t<620?1:0);
            foreach(var target in w.Targets)Enemy(target,t);
            Trail(w,u<0?0:radius);
            return w.Lens.Visible||t>=0&&t<267;
        }
        // Long volleys only need the overlapping tails and the latest wave.
        private void Retire(Wave w){
            void Drop(Node n){nodes.Remove(n);n.QueueFree();}
            Drop(w.Lens);Drop(w.Shell);Drop(w.Ground);
            foreach(var ghost in w.Ghost)Drop(ghost);
            foreach(var victim in w.Targets){
                Drop(victim.Sparks);
                foreach(var echo in victim.Echo)Drop(echo);
            }
            waves.RemoveAt(0);
        }
        public override bool Step(float delta){
            age+=delta*1000*Rate;
            if(age>(waves.LastOrDefault()?.Start??lead)+1100)return false;
            if(host.motions.StrikePose is {} pose)
                poses.Enqueue(new(age,pose.Texture,pose.RegionRect,pose.Offset,pose.Scale/Scale));
            while(poses.Count>1&&poses.Peek().Time<age-80)poses.Dequeue();
            bool capture=false;
            while(waves.Count>1&&waves[0].Time(age)>682)Retire(waves[0]);
            foreach(var w in waves)capture|=DrawWave(w);
            copy.Visible=capture;
            var current=waves.LastOrDefault(w=>w.Start<=age||w.Contact>=0);
            float u=current?.Time(age)??age-lead;
            float next=waves.LastOrDefault() is {} pending&&pending!=current?age-pending.Start:float.PositiveInfinity;
            float flash=Ramp(u,0,28)*(1-Ramp(u,90,235));
            float linger=Play.Card is Radiate||Play.Card is AstralPulse&&waves.Count==1?115:0;
            float end=next<0?1:1-Mathf.SmoothStep(185,426,u-linger);
            float size=u<0?48*Out(Ramp(u,-78,-36))*(1-.65f*Mathf.SmoothStep(-43,-3,u)):
                (19+77*Out(Ramp(u,0,49))-50*Mathf.SmoothStep(84,241,u))*(1-.65f*Mathf.SmoothStep(-65,-4,next));
            float night=Ramp(age,18,lead)*(1-Ramp(u,180,670));
            sky.Color=new Color(.035f,.051f,.086f,.48f*night);
            Light=.65f*flash;
            var active=host.motions.StrikePose;
            rim.Visible=active!=null&&night>0;
            if(active!=null&&rim.Visible){
                rim.Texture=active.Texture;rim.RegionRect=active.RegionRect;rim.Offset=active.Offset;
                rim.Scale=active.Scale/Scale;
                rim.Modulate=new Color(1,.95f,.86f,.39f*night+.21f*flash);
            }
            var origin=new Vector2(40,-158);
            int seedFrame=Math.Clamp(Mathf.RoundToInt(age*24/(lead+35)),0,24);
            Art(seed,(lead>200?500:400)+seedFrame,(origin+center)/2,Vector2.One,age<lead+35?1:0);
            seed.Transform=new Transform2D((center-origin+Vector2.Down*80)/568,Vector2.Down,(origin+center)/2);
            Art(spill,601,floor+Vector2.Up*30,new(width,1),flash);
            float infall=next<0?next:u;
            Art(dust,200+Math.Clamp(Mathf.RoundToInt((infall+225)/16),0,15),center,Vector2.One,
                infall>=-225&&infall<15?Ramp(age,lead-100,lead-60):0);
            if(Play.Card is Radiate){
                int phase=(int)(age*.0067f*40/Mathf.Tau)%40;
                int level=Mathf.RoundToInt(flash*2);
                Art(sun,700+40*level+phase,center,Vector2.One*MathF.Pow(size*end/96,.77f),end);
            }else{
                Art(sun,(int)(age/25)%48,center,Vector2.One*(size*end/96),end);
                Art(flare,600,center,Vector2.One*(size/70),flash);
            }
            Art(tail,602,center,Vector2.One,next<0?0:Ramp(u-linger,308,404)*(1-Ramp(u-linger,404,603)));
            return true;
        }
    }
}
