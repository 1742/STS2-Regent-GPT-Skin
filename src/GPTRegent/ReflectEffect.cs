using Godot;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private void ShowReflection(Creature? attacker){
        // The card may spend stars and start a passive sphere before it grants block.
        for(int i=playing.Count-1;i>=0;i--){
            if(playing[i] is not (Guard or CrystalWall))continue;
            playing[i].Free();
            playing.RemoveAt(i);
        }
        var mirror=playing.OfType<Mirror>().FirstOrDefault();
        if(mirror==null)playing.Add(mirror=new Mirror(this));
        mirror.Start(attacker);
    }

    // E, 碎镜留影. One live portrait sampled across nine independently moving panes.
    private sealed class Mirror:LitCast
    {
        private static readonly Color Ink=new("322539"),Plum=new("392f5a"),Blue=new("585592"),
            Violet=new("ad92ca"),Cream=new("ffe6bd"),Ice=new("8deaff"),Lilac=new("c3aff4"),
            White=new("fffaf0"),Gold=new("ffc65b");
        private const float Tilt=.145f;
        private static readonly Vector2[][] Pieces=[
            [new(-43,-77),new(4,-124),new(45,-79),new(-10,-19)],
            [new(-46,-76),new(-11,-18),new(-52,3)],
            [new(-8,-18),new(48,-78),new(49,-7),new(23,8),new(-52,4)],
            [new(51,-65),new(73,-33),new(51,-8)],
            [new(-51,6),new(22,10),new(-35,74)],
            [new(25,10),new(48,-4),new(41,55),new(12,83),new(-33,76)],
            [new(-33,79),new(10,86),new(-3,116)],
            [new(-49,19),new(-38,71),new(-60,46)],
            [new(43,57),new(35,83),new(15,85)]
        ];
        private readonly Node2D glass,ray;
        private readonly Vector2[][] uvs=Pieces.Select(p=>new Vector2[p.Length]).ToArray();
        private readonly Color[][] tints=Pieces.Select(p=>new Color[p.Length]).ToArray();
        private float clock,start;
        private bool hit;
        internal Mirror(BattleEffects host):base(host){
            glass=Add(host.back,new Node2D{Name="ReflectGlass"});
            SetupLight(new(.78f,.51f,1),new(1,.69f,.32f),wall:true);
            ray=Add(host.front,new Node2D{Name="ReflectRay"});
            glass.Draw+=DrawGlass;
            ray.Draw+=DrawRay;
        }
        internal void Start(Creature? attacker){
            hit=attacker!=null;
            start=clock;
            if(attacker!=null){
                var target=NCombatRoom.Instance?.GetCreatureNodeIncludingDying(attacker);
                if(Live(target))Dust.ReturnFromMirror(host,Contact(0),ray.ToLocal(target!.VfxSpawnPosition));
            }
            Trace(hit?"reflect return":"reflect E");
        }
        private static float Out(float f)=>1-(1-f)*(1-f)*(1-f);
        private static float Bell(float t)=>MathF.Exp(-t*t);
        private static float Rand(int i){
            var x=Math.Sin(173.541*i+23.64)*47253.87;
            return (float)(x-Math.Floor(x));
        }
        private static Vector2 CenterAt(float t,bool hit)=>new(150-(hit?9*Bell((t-.05f)/.052f):0),-124);
        private static Vector2 Contact(float t)=>CenterAt(t,true)+new Vector2(44,8);
        public override bool Step(float delta){
            clock+=delta*Rate;
            float t=clock-start;
            if(host.death!=null||t>(hit?.44f:.80f))return false;
            float light=hit?Bell((t-.023f)/.105f):Mathf.SmoothStep(.02f,.184f,t)*
                (.56f+.44f*Bell((t-.21f)/.085f))*(1-Mathf.SmoothStep(.35f,.72f,t));
            if(!hit&&host.motions.GuardPose==null)light=0;
            Illuminate(host.motions.GuardPose,new Vector2(1,-.1f).Normalized(),
                hit?new(0,0,light):new(0,light,0),light,.35f,reflect:true);
            glass.QueueRedraw();ray.QueueRedraw();
            return true;
        }
        private static void Star(Node2D node,Vector2 p,float r,float alpha,float angle){
            if(alpha<.01f||r<.1f)return;
            var x=Vector2.FromAngle(angle)*r;
            var y=x.Orthogonal()*.86f;
            for(int j=1;j<=8;j++)node.DrawCircle(p,r*j*.21f,new(Cream,.019f*(9-j)*alpha));
            void Face(float s,Color c){
                var u=x*s;var v=y*s;
                node.DrawColoredPolygon([p+u*1.24f,p+(u+v)*.21f,p+v,p+(v-u)*.2f,p-u,
                    p-(u+v)*.19f,p-v,p+(u-v)*.2f],new(c,alpha));
            }
            Face(1.14f,White);Face(1.04f,Ink);Face(.9f,Gold);Face(.72f,White);
        }
        private void DrawGlass(){
            float t=clock-start,age=t+(hit?.096f:0);
            float release=Mathf.SmoothStep(hit?.225f:.416f,hit?.514f:.795f,age);
            float travel=Ramp(age,.025f,hit?.385f:.622f);
            float alpha=Mathf.SmoothStep(0,.49f,Out(Ramp(age,0,hit?.107f:.2f))*(1-release));
            if(alpha<.01f)return;
            float heat=hit?Bell((t-.034f)/.07f):Bell((t-.2f)/.076f);
            var center=CenterAt(t,hit);
            for(int i=0;i<Pieces.Length;i++){
                var p=Pieces[i];
                var c=Vector2.Zero;
                foreach(var vertex in p)c+=vertex;
                c/=p.Length;
                float side=MathF.Sign(c.X);
                float f=Out(Ramp(age,.013f*Rand(i),hit?.09f:.144f+.089f*Rand(i+9)));
                float opacity=f*(1-release*.52f)*alpha;
                if(opacity<.01f)continue;
                float gap=1-f+release,drift=gap+(hit?.35f*Out(Ramp(t,.035f,.268f)):0);
                float turn=side*(.43f*drift+.026f*MathF.Sin(9*age+i));
                var d=new Vector2(side*((17+31*Rand(i))*drift+2.4f+.92f*MathF.Sin(i*21+15*age)),
                    c.Y*(drift*.54f+.046f)+3*MathF.Sin(7*age+i));
                var matrix=new Transform2D(Tilt+turn,new(Math.Max(.03f,1-.91f*gap),1),0,
                    center+(c+d).Rotated(Tilt)).TranslatedLocal(-c);
                glass.DrawSetTransformMatrix(matrix);
                glass.DrawColoredPolygon(p,new(Plum,opacity));
                glass.DrawColoredPolygon(p,new(i%3!=0?Blue:Violet,.6f*opacity));
                var uv=uvs[i];
                var colors=tints[i];
                var texture=Portrait;
                if(texture!=null){
                    // Keep the eyes in the crown pane even as the mirror splits apart.
                    var offset=i==0?new Vector2(0,-2):new Vector2(4-d.X*.71f,9-d.Y*.68f);
                    for(int j=0;j<p.Length;j++){
                        var local=(p[j]-offset).Rotated(Tilt+(i==0?0:turn))/new Vector2(-.94f,.97f);
                        uv[j]=(PortraitOrigin+(local+new Vector2(0,-106))*Scale)/texture.GetSize();
                        colors[j]=new(Colors.White,opacity*.87f);
                    }
                    glass.DrawPolygon(p,colors,uv,texture);
                }
                glass.DrawColoredPolygon(p,new(new Color("553e84"),.29f*opacity));
                glass.DrawColoredPolygon([p[0],p[1],c],new(Lilac,.18f*opacity));
                float band=157-312*travel+14*MathF.Sin(i*7);
                // A diagonal glint clipped to each convex pane, never across a gap.
                for(int s=0;s<2;s++){
                    float cut=band+s*9;
                    Vector2 first=default;
                    bool found=false;
                    for(int j=0;j<p.Length;j++){
                        var l=p[j];var r=p[(j+1)%p.Length];
                        float from=l.Y+.47f*l.X,to=r.Y+.47f*r.X;
                        if((from<cut)==(to<cut))continue;
                        var point=l.Lerp(r,(cut-from)/(to-from));
                        if(found){
                            if(point.DistanceSquaredTo(first)>1)
                                glass.DrawLine(first,point,new(White,opacity*(s==0?.24f:.51f)),s==0?8f:1.5f,true);
                            break;
                        }
                        first=point;found=true;
                    }
                }
                for(int j=0;j<p.Length;j++){
                    var l=p[j];var r=p[(j+1)%p.Length];
                    float inset=j==0?.1f:.036f;
                    glass.DrawLine(l,r,new(Ink,opacity),3.2f,true);
                    var hue=j==0?Cream:j%2==1?Lilac:Ice;
                    glass.DrawColoredPolygon([l,r,r.Lerp(c,inset),l.Lerp(c,inset)],new(hue,opacity));
                    glass.DrawLine(l,r,new(hue,.82f*opacity),.8f,true);
                    float shine=Bell((l.Y+.47f*l.X-band)/28);
                    if(shine>.01f)glass.DrawLine(l,r,new(White,shine*opacity),1.4f,true);
                }
                if(i%3==0)Star(glass,p[1],6+4*heat,opacity,.21f*i);
            }
            glass.DrawSetTransformMatrix(Transform2D.Identity);
        }
        private void DrawRay(){
            if(hit){
                float t=clock-start;
                var p=Contact(t);
                Star(ray,p,37,Bell((t-.034f)/.07f),.25f);
                for(int j=0;j<21;j++){
                    float u=Ramp(t,0,.235f+.17f*Rand(51+j));
                    if(u>.96f)continue;
                    var dir=Vector2.FromAngle(Rand(j+19)*Mathf.Tau);
                    var pos=p+dir*(Out(u)*(27+Rand(j+81)*64))+new Vector2(0,11*u*u);
                    ray.DrawLine(pos,pos+dir*(17*(1-u)),new(j%2==0?Gold:White,1-u),1.8f,true);
                }
            }
        }
    }
}
