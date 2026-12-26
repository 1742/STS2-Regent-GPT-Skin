using Godot;
using MegaCrit.Sts2.Core.Commands.Builders;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Nodes.Vfx.Utilities;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private sealed class Lunar:LayeredEffect
    {
        private static Dictionary<(bool,int),FrameData> frames=new();
        internal static void Load(){
            if(frames.Count!=0)return;
            var data=ReadFrames("lunar");
#if LORD_PACKED
            const int last=2;
#else
            const int last=3;
#endif
            foreach(var (start,n) in new[]{(0,40),(100,24),(200,25),(230,25),(260,25),(300,last)})
                for(int i=0;i<n;i++)if(!data.ContainsKey((false,start+i)))throw new IOException("Missing lunar frame "+(start+i));
            frames=data;
        }
        internal static bool Bind(AttackCommand cmd,BattleEffects host,CardPlay play){
            if(frames.Count==0||host.death!=null||play.Target is not {} target||
               NCombatRoom.Instance?.GetCreatureNode(target) is not {} node||!Live(node))return false;
            var plan=HitPlans.Observe(cmd);
            Lunar? fx=null;
            // Zero hits never enter the attack loop. Do not summon a moon in that case.
            cmd.WithAttackerFx(()=>{
                try{
                    if(!Live(host.front)||!Live(node))return null;
                    if(fx==null){fx=new Lunar(host,play,node,plan.Count);host.playing.Add(fx);}
                    fx.Begin();
                }catch(Exception e){GD.PushError("[GPTRegent] lunar launch ",e);}
                return null;
            });
            cmd.WithHitVfxNode(_=>{
                try{if(fx!=null&&host.playing.Contains(fx))fx.Contact();}
                catch(Exception e){GD.PushError("[GPTRegent] lunar contact ",e);}
                return null;
            });
            return true;
        }
        internal readonly CardPlay Play;
        // Subtract the silhouette just inside each lit edge. Keep the dress shadows intact.
        private static readonly Shader Edge=new(){Code="""
            shader_type canvas_item;
            render_mode unshaded, blend_add;
            uniform vec2 inset;
            uniform vec2 strength;
            void fragment(){
                float a=texture(TEXTURE,UV).a;
                float moon=max(0.0,a-texture(TEXTURE,UV+inset).a);
                float hit=max(0.0,a-texture(TEXTURE,UV-vec2(inset.x,0.0)).a);
                vec3 light=vec3(.80,.71,1.)*moon*strength.x+vec3(1.,.88,.72)*hit*strength.y;
                COLOR=vec4(light,1.);
            }
            """};
        private readonly ShaderMaterial edge=new(){Shader=Edge};
        private readonly BattleEffects host;
        private readonly NCreature victim;
        private readonly int count;
        private readonly Node2D sky;
        private readonly Sprite2D moon,beam,spark,pool,flash,shade,floor,moonShadow,hitShadow,rim;
        private readonly List<(Sprite2D art,float time,int variant)> rings=new();
        private Vector2 target,feet;
        private float age,start,last=-1,finish=-1,lead=.16f,night;
        private int hits;
        private bool firing;
        private Sprite2D Art(Node parent,string name,int z=0)=>Add(parent,new Sprite2D{
            Name=name,Centered=false,ZIndex=z,Visible=false,RegionFilterClipEnabled=true});
        private Lunar(BattleEffects host,CardPlay play,NCreature node,int count){
            this.host=host;Play=play;victim=node;this.count=count;
            ShowBars(true);
            sky=Add(host.back,new Node2D{Name="LunarSky"});sky.Draw+=DrawSky;
            moon=Art(host.back,"Moon");floor=Art(host.back,"MoonFloor");
            pool=Art(host.back,"LunarPool");shade=Art(host.back,"LunarShade");
            moonShadow=Art(host.back,"MoonShadow");hitShadow=Art(host.back,"HitShadow");
            rim=Art(host.front,"LunarRim");rim.Material=edge;
            spark=Art(host.front,"LunarSpark");beam=Art(host.front,"LunarBeam",1);flash=Art(host.front,"LunarFlash",1);
            Aim();
            Trace($"lunar start count={count} target={target}");
        }
        private void Aim(){
            if(!Live(victim))return;
            target=host.front.ToLocal(victim.VfxSpawnPosition);
            feet=host.front.ToLocal(victim.GlobalPosition);
        }
        private void Begin(){start=age;firing=true;Trace("lunar launch "+(hits+1));}
        private void Contact(){
            Aim();lead=Math.Clamp(age-start,.08f,.55f);firing=false;last=age;
            var ring=Art(host.front,"LunarRing",1);
            ring.Position=target;
            ring.Rotation=(target-new Vector2(-108,-346)).Angle()-.4f;
            ring.Scale=Vector2.One*(++hits==count?1.22f:1);
            rings.Add((ring,age,(hits-1)%3));
            Trace($"lunar contact {hits}/{count} lead={lead:F3}");
            NGame.Instance?.ScreenShake(ShakeStrength.Weak,ShakeDuration.Short);
            if(hits>=count)Finish();
        }
        internal void Finish(){if(finish<0)finish=age;}
        private static void FrameArt(Sprite2D s,int id){
#if LORD_PACKED
            if(id==302&&!SkinSettings.Alternate){
                s.Texture=Motions.LordShadow;s.Offset=new Vector2(-325,-792);s.Show();return;
            }
#endif
#if C1_LOCAL
            if(id==302&&SkinSettings.Alternate){
                s.Texture=Motions.ShadowC1;s.Offset=new Vector2(-284,-751-7.5f/.4018f);s.Show();return;
            }
#endif
            var f=(id==302&&SkinSettings.Alternate?AlternateCasters:frames)[(false,id)];s.Texture=f.Texture;s.Offset=f.Offset;s.Visible=true;
        }
        private static void Glow(Sprite2D s,Vector2 p,float w,float h,Color c){
            FrameArt(s,300);s.Position=p;s.Scale=new(w/160,h/160);s.Modulate=c;
        }
        private void Illuminate(float power,float pulse){
            Glow(floor,new(0,-10),214,48,new(.79f,.70f,1,.46f*power));
            Glow(pool,feet+new Vector2(0,-12),265,72,new(.94f,.85f,1,.52f*pulse));
            Glow(shade,feet+new Vector2(75,-6),118,19,new(.11f,.08f,.18f,.82f*pulse));
            Glow(flash,target,174,142,new(1,.92f,.83f,.46f*pulse));
            Light=.38f*power+.66f*pulse;
            var pose=host.motions.StrikePose;
#if LORD_PACKED
            pose=null;
#elif C1_LOCAL
            if(SkinSettings.Alternate)pose=null;
#endif
            void Copy(Sprite2D s){
                s.RegionEnabled=pose!=null;
                if(pose==null)FrameArt(s,302);
                else{s.Texture=pose.Texture;s.RegionRect=pose.RegionRect;s.Offset=pose.Offset;s.Show();}
            }
            float k=pose==null?1:pose.Scale.X/Scale;
#if LORD_PACKED
            k=(SkinSettings.Alternate?.4018f:.41f)/Scale;
#elif C1_LOCAL
            if(SkinSettings.Alternate)k=.4018f/Scale;
#endif
            void Shadow(Sprite2D s,float slope,float opacity){
                Copy(s);s.Transform=new Transform2D(new(k,0),new(k*slope,-.21f*k),Vector2.Zero);
                s.Modulate=new(.09f,.065f,.14f,opacity);
            }
            Shadow(moonShadow,-.35f,power);Shadow(hitShadow,.77f,.74f*pulse);
            rim.Visible=pose!=null;
            if(pose!=null){
                Copy(rim);rim.Scale=Vector2.One*k;edge.SetShaderParameter("inset",new Vector2(3,3)/k/pose.Texture.GetSize());
                edge.SetShaderParameter("strength",new Vector2(.58f*power,.55f*pulse));
            }
        }
        public override bool Step(float delta){
            age+=delta*Rate;
            if(finish<0&&age-Math.Max(start,last)>1.5f)Finish();
            float tail=finish<0?0:age-finish;
            if(tail>.64f)return false;
            if(finish<0)Aim();
            float u=last<0?10:age-last,until=firing?Math.Max(0,lead-(age-start)):10;
            float pulse=MathF.Pow(1-Ramp(u,.02f,.205f),2);
            float kick=Math.Max(pulse,1-Ramp(until,0,.055f));
            night=Math.Max(Ramp(age,0,.15f),hits>0?1:0)*(1-Ramp(tail,.13f,.56f));
            sky.QueueRedraw();
            var center=new Vector2(-155,-377-111*MathF.Pow(1-night,3)-42*(1-night));
            var origin=center+new Vector2(47-6*kick,31-3*kick);
            float cycle=firing?.75f*Ramp(age-start,0,lead):.75f+.25f*Ramp(u,0,.16f);
            FrameArt(moon,Mathf.RoundToInt(cycle*40)%40);moon.Position=center;moon.Modulate=new(1,1,1,night);
            float z=Ramp(age,.035f,.166f);
            FrameArt(spark,301);spark.Position=new Vector2(40,-158).Lerp(origin,z)+Vector2.Right*38*MathF.Sin(z*MathF.PI);
            spark.Modulate=new(1,1,1,Ramp(z,0,.2f)*(1-Ramp(z,.88f,1)));
            // Anticipate only the short travelling pulse. The game callback anchors frame zero.
            float ms=until<.06f?-1000*until:u*1000;
            FrameArt(beam,100+Math.Clamp(Mathf.RoundToInt((ms+60)/10),0,23));
            beam.Visible=hits>0||until<.06f;
            beam.Position=origin;beam.Rotation=(target-origin).Angle();
            beam.Scale=new(origin.DistanceTo(target)/640,1);
            beam.Modulate=new(1,1,1,1-Ramp(tail,.094f,.252f));
            for(int i=rings.Count-1;i>=0;i--){
                var (art,time,v)=rings[i];float t=age-time;
                if(t>=.5f){art.QueueFree();nodes.Remove(art);rings.RemoveAt(i);continue;}
                FrameArt(art,200+30*v+Math.Min(24,(int)(t*50)));
            }
            Illuminate(.28f*night+.54f*kick,pulse);
            return true;
        }
        private void DrawSky(){
            var size=sky.GetViewportRect().Size;
            var inv=sky.GetGlobalTransformWithCanvas().AffineInverse();
            var top=new Color(.08f,.067f,.14f,.96f*night);
            var mid=new Color(.15f,.11f,.22f,.70f*night);
            void Band(float a,float b,Color c,Color d)=>sky.DrawPolygon(new[]{inv*new Vector2(0,a),inv*new Vector2(size.X,a),
                inv*new Vector2(size.X,b),inv*new Vector2(0,b)},new[]{c,c,d,d});
            Band(0,size.Y*.39f,top,mid);Band(size.Y*.39f,size.Y*.76f,mid,Colors.Transparent);
            for(int i=1;i<=82;i++)sky.DrawCircle(inv*(new Vector2(i*487%1280/1280f,(59+i*i*31%243)/720f)*size),
                i%13==0?2:.85f,new Color(.94f,.88f,1,.76f*night));
        }
        public override void Free(){
            if(GodotObject.IsInstanceValid(sky))sky.Draw-=DrawSky;
            base.Free();Trace("lunar cleanup");
        }
    }
}
