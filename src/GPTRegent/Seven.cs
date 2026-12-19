using Godot;
using MegaCrit.Sts2.Core.Commands.Builders;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private sealed class Seven:LayeredEffect
    {
        private static Dictionary<(bool,int),FrameData> frames=new();
        internal static void Load(){
            if(frames.Count!=0)return;
            var data=ReadFrames("seven");
            for(int i=0;i<7;i++)
                foreach(var (first,last) in new[]{(0,0),(10,27),(100,136),(200,210),(300,324)})
                    for(int j=first;j<=last;j++)
                        if(!data.ContainsKey((false,i*1000+j)))throw new IOException($"Missing Seven Stars {i}/{j}");
            frames=data;
        }
        internal static bool Bind(AttackCommand command,BattleEffects host,CardPlay play){
            if(frames.Count==0||host.death!=null)return false;
            var enemies=NCombatRoom.Instance?.CreatureNodes.Where(n=>n.Entity.IsEnemy&&n.Entity.IsAlive)
                .Select(n=>host.front.ToLocal(n.GlobalPosition)).ToArray();
            if(enemies is not {Length:>0})return false;
            var center=new Vector2((enemies.Min(p=>p.X)+enemies.Max(p=>p.X))/2,enemies.Average(p=>p.Y));
            var fx=new Seven(host,play,center);
            host.playing.Add(fx);
            command.WithAttackerFx(()=>{fx.Begin();return null;});
            command.WithHitVfxNode(_=>{fx.Contact();return null;});
            return true;
        }

        private sealed class Lane(Sprite2D orbit,Sprite2D rock,Sprite2D facets){
            internal readonly Sprite2D Orbit=orbit,Rock=rock,Facets=facets;
            internal float Start=-1,Hit=-1,Release=-1;
        }
        internal readonly CardPlay Play;
        private readonly Lane[] lanes;
        private readonly Node2D sky;
        private readonly Transform2D[] maps=new Transform2D[7];
        // v006 export coordinates relative to caster (310,490). The crystal
        // seam is 34 source pixels below the meteor contact, scaled per lane.
        private static readonly Vector2[] roots={
            new(485,-66+34*.65f*.54f),new(742,-46+34*.65f*.52f),
            new(581,-54+34*.65f*.49f),new(800,-62+34*.65f*.51f),
            new(444,-50+34*.65f*.50f),new(683,-71+34*.65f*.56f),
            new(614,-42+34*.65f*.76f)
        };
        private float age,last,finish=-1,night;
        private int index=-1;
        private Seven(BattleEffects host,CardPlay play,Vector2 center){
            Play=play;
            // Keep the caster fixed and map the preview's enemy midpoint to the live field.
            // Snapshot once so a defeat cannot move an already standing crystal.
            float width=Math.Clamp(center.X/614,.63f,1.55f);
            for(int i=0;i<roots.Length;i++){
                var root=roots[i];
                // Keep some of the original depth variation around the enemy foot line.
                float floor=center.Y-17+.65f*(root.Y+42);
                // Apply the same correction to orbit, flight, dust and facets.
                maps[i]=new Transform2D(new Vector2(width,(floor-root.Y)/root.X),Vector2.Down,Vector2.Zero);
                Trace($"seven floor {i+1} y={floor:F1} shift={floor-root.Y-center.Y*root.X/614:F1}");
            }
            sky=Add(host.back,new Node2D{Name="SevenSky"});
            sky.Draw+=DrawSky;
            Sprite2D Art(Node parent,string name)=>Add(parent,new Sprite2D{Name=name,Centered=false,Visible=false,ZIndex=parent==host.front?1:0});
            lanes=Enumerable.Range(0,7).Select(i=>new Lane(Art(host.back,"SevenOrbit"+i),
                Art(host.front,"SevenMeteor"+i),Art(host.front,"SevenCrystal"+i))).ToArray();
            ShowBars(true);
            Trace("seven start "+center);
        }
        private void Begin(){
            if(finish>=0||index>=6)return;
            lanes[++index].Start=last=age;
            Trace($"seven launch {index+1}");
        }
        private void Contact(){
            // The hit factory runs once per living enemy. Only the first call advances the field.
            if(finish>=0||index<0||lanes[index].Hit>=0)return;
            if(index>0){
                lanes[index-1].Release=age;
                Trace($"seven break {index}");
            }
            lanes[index].Hit=last=age;
            Trace($"seven contact {index+1} lead={age-lanes[index].Start:F3}");
            if(index==6)Finish();
        }
        internal void Finish(){
            if(finish>=0)return;
            finish=age;
            if(index>=0&&lanes[index].Hit>=0)lanes[index].Release=lanes[index].Hit+.235f;
            Trace($"seven finish {index+1}");
        }
        private void Show(Sprite2D sprite,int id,float alpha=1){
            if(alpha<=0){sprite.Hide();return;}
            var f=frames[(false,id)];
            sprite.Texture=f.Texture;sprite.Offset=f.Offset/f.Scale;
            sprite.Transform=maps[id/1000].ScaledLocal(Vector2.One*f.Scale);
            sprite.Modulate=new Color(1,1,1,alpha);sprite.Show();
        }
        public override bool Step(float delta){
            age+=delta*Rate;
            if(finish<0&&age-last>1.25f)Finish();
            float tail=finish<0?0:age-finish;
            if(tail>1.02f)return false;
            night=Ramp(age,0,.10f)*(1-Ramp(tail,.04f,.58f));
            sky.QueueRedraw();Light=0;
            for(int i=0;i<7;i++){
                var l=lanes[i];int id=1000*i;
                float hit=age-l.Hit,flight=age-l.Start;
                float fade=l.Hit>=0?1-Ramp(hit,0,.22f):1-Ramp(tail,0,.2f);
                Show(l.Orbit,id,fade*Ramp(age,.015f+i*.006f,.070f+i*.006f)*(l.Start<0 ? .47f : 1));
                if(l.Start<0)continue;
                if(l.Hit<0){
                    if(finish>=0){l.Rock.Hide();continue;}
                    float p=Ramp(flight,i==0 ? .025f : 0,.165f);
                    Show(l.Rock,id+10+Mathf.RoundToInt(17*p));
                    continue;
                }
                Light=Math.Max(Light,.36f*(1-Ramp(hit,0,.18f)));
                if(hit<.9f)Show(l.Rock,id+100+Mathf.RoundToInt(hit*40));else l.Rock.Hide();
                if(l.Release<0||age<l.Release)
                    Show(l.Facets,id+200+Math.Min(10,Mathf.RoundToInt(hit/.0205f)));
                else if(age-l.Release<.60f)
                    Show(l.Facets,id+300+Mathf.RoundToInt((age-l.Release)*40));
                else l.Facets.Hide();
            }
            return true;
        }
        private void DrawSky(){
            if(night<=0)return;
            var size=sky.GetViewportRect().Size;
            var inv=sky.GetGlobalTransformWithCanvas().AffineInverse();
            void Band(float a,float b,Color top,Color bottom){
                sky.DrawPolygon(new[]{inv*new Vector2(0,a),inv*new Vector2(size.X,a),
                    inv*new Vector2(size.X,b),inv*new Vector2(0,b)},new[]{top,top,bottom,bottom});
            }
            var mid=new Color(.16f,.125f,.26f,.75f*night);
            Band(0,size.Y*.39f,new Color(.075f,.055f,.18f,.96f*night),mid);
            Band(size.Y*.39f,size.Y*.76f,mid,Colors.Transparent);
            for(int i=1;i<=92;i++)sky.DrawCircle(inv*(new Vector2(i*487%1280/1280f,(59+i*i*31%243)/720f)*size),
                i%13==0?2:.85f,new Color(.94f,.88f,1,.76f*night));
        }
        public override void Free(){
            if(GodotObject.IsInstanceValid(sky))sky.Draw-=DrawSky;
            base.Free();Trace("seven cleanup");
        }
    }
}
