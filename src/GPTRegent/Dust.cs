using Godot;
using MegaCrit.Sts2.Core.Commands.Builders;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    // One short-lived shot per resolved target. No target prediction or game RNG.
    private sealed class Dust:LayeredEffect
    {
        internal static void Bind(AttackCommand cmd,BattleEffects host){
            int index=0,lane=0;
            int tint=Random.Shared.Next(5);
            Dust? pending=null;
            Dust Begin(){
                if(index%5==0)lane=Random.Shared.Next(5);
                var shot=new Dust(host,lane,(index+tint)%5,index+1);
                index++;lane=(lane+3)%5;
                host.playing.Add(shot);
                return shot;
            }
            // The engine starts each swing before rolling the enemy. Only the
            // common beginning of the curve is visible during this interval.
            cmd.WithAttackerFx(()=>{
                try{if(Live(host.front)&&host.death==null)pending=Begin();}
                catch(Exception e){GD.PushError("[GPTRegent] stardust launch ",e);}
                return null;
            });
            cmd.WithHitVfxNode(target=>{
                try{
                    if(!Live(host.front)||host.death!=null||
                       NCombatRoom.Instance?.GetCreatureNode(target) is not {} node||!Live(node))return null;
                    var shot=pending!=null&&host.playing.Contains(pending)?pending:Begin();
                    pending=null;
                    var at=host.front.ToLocal(node.VfxSpawnPosition);
                    shot.end=at+Jitter(42,30);
                    shot.aimed=true;
                    Trace($"dust target {index} x={at.X:F0} active={host.playing.OfType<Dust>().Count()}");
                }catch(Exception e){GD.PushError("[GPTRegent] stardust target ",e);}
                return null;
            });
        }

        const float Flight=.205f;
        static readonly Color Ink=new("30243f"),White=new("fffdf0"),Lilac=new("c3aff4");
        static readonly Vector2[] Shape=[new(1.26f,0),new(.22f,.18f),new(0,.85f),new(-.16f,.2f),
            new(-.98f,0),new(-.18f,-.17f),new(0,-.85f),new(.2f,-.19f)];
        static readonly Vector2[] Burst=[new(-92,0),new(-21,-10),new(-30,-38),new(-3,-17),new(36,-47),
            new(21,-9),new(89,-4),new(25,7),new(41,33),new(4,16),new(-20,47),new(-16,9)];
        static readonly ImageTexture Halo=MakeHalo();
        static ImageTexture MakeHalo(){
            using var img=Image.CreateEmpty(96,96,false,Image.Format.Rgba8);
            for(int y=0;y<96;y++)for(int x=0;x<96;x++){
                float a=Math.Max(0,1-new Vector2(x-47.5f,y-47.5f).Length()/48);
                img.SetPixel(x,y,new Color(1,1,1,a*a));
            }
            return ImageTexture.CreateFromImage(img);
        }
        static readonly Shader Edge=new(){Code="""
            shader_type canvas_item;
            render_mode unshaded, blend_add;
            void fragment(){
                vec4 tint=COLOR;
                float inside=texture(TEXTURE,UV-vec2(4.,2.)*TEXTURE_PIXEL_SIZE).a;
                COLOR=vec4(tint.rgb,max(0.,tint.a-inside));
            }
            """};
        readonly BattleEffects host;
        readonly Node2D back,front;
        readonly Sprite2D? rim;
        readonly bool reflected;
        readonly Vector2 p,a,b;
        static readonly Vector2 Guide=new(600,-80);
        Vector2 end=Guide;
        bool aimed,launched;
        float waiting;
        readonly Color face,side,edge;
        readonly int number;
        readonly float size=29+11*Rand(),spin=6*Rand();
        readonly (float birth,float life,float drift)[] dust=new (float,float,float)[76];
        readonly (Vector2 reach,float life)[] chips=new (Vector2,float)[37];
        float age;
        static float Rand()=>Random.Shared.NextSingle();
        static Vector2 Jitter(float w,float h)=>new((Rand()-.5f)*w,(Rand()-.5f)*h);
        internal static void ReturnFromMirror(BattleEffects host,Vector2 origin,Vector2 target){
            host.playing.Add(new Dust(host,0,0,0,(origin,target)));
        }
        Dust(BattleEffects host,int lane,int tint,int number,(Vector2 Origin,Vector2 Target)? reflection=null){
            this.host=host;this.number=number;
            if(reflection is {} bounce){
                // The attacking creature is already known. Leave the glass in a high
                // arc and descend directly to the attacker without target jitter.
                reflected=aimed=true;
                p=bounce.Origin;end=bounce.Target;
                float height=Math.Clamp(p.DistanceTo(end)*.41f,74,172);
                a=p.Lerp(end,.25f)+Vector2.Up*height;
                b=p.Lerp(end,.74f)+Vector2.Up*height*.92f;
            }else{
                (int x,int y,int ax,int ay,int bx,int by)=lane switch{
                    0=>(244,299,329,75,-134,111),1=>(212,405,110,244,-215,106),
                    2=>(227,355,431,506,-224,287),3=>(266,261,479,167,-190,462),
                    _=>(236,435,342,494,-148,211)};
                p=new Vector2(x-320,y-488)+Jitter(37,41);
                a=new Vector2(ax-320,ay-488)+Jitter(110,85);
                age=number==1?-.09f:0;
                b=new Vector2(end.X+bx,by-488)+Jitter(110,100);
            }
            (face,side,edge)=tint switch{
                0 or 2=>(new Color("ffd475"),new Color("bf764d"),new Color("fff3b6")),
                3=>(Lilac,new Color("8565ae"),new Color("f9eaff")),
                _=>(new Color("fff1cb"),new Color("bf8eb6"),White)};
            for(int i=0;i<dust.Length;i++)
                dust[i]=(Flight*(MathF.Sqrt(.2116f+2.16f*Rand())-.46f)/1.08f,.17f+.175f*Rand(),Rand()-.5f);
            for(int i=0;i<chips.Length;i++){
                var v=Vector2.FromAngle(Mathf.Tau*Rand());
                chips[i]=(new Vector2(v.X+.23f,v.Y*.74f)*(17+93*Rand()),.185f+.173f*Rand());
            }
            ShowBars(true);
            back=Add(host.back,new Node2D{Name="DustTrail"});back.Draw+=Trail;
            if(!reflected)rim=Add(host.front,new Sprite2D{Centered=false,RegionEnabled=true,Material=new ShaderMaterial{Shader=Edge}});
            front=Add(host.front,new Node2D{Name="DustImpact",ZIndex=1});front.Draw+=Impact;
        }
        public override bool Step(float delta){
            float previous=age,dt=delta*Rate;
            if(!aimed){
                waiting+=dt;
                if(waiting>1.5f)return false;
                // Ease toward the fork if an animation is unusually slow.
                age=Math.Min(.12f,age+dt*(1-.9f*Ramp(age,.085f,.12f)));
            }else age+=dt;
            if(age<0)return true;
            if(!launched){launched=true;Trace(reflected?"reflect star launch":$"dust launch {number}");}
            if(previous<Flight&&age>=Flight)Trace(reflected?"reflect star contact":$"dust contact {number}");
            if(age>Flight+.36f){Trace(reflected?"reflect star cleanup":$"dust cleanup {number}");return false;}
            back.QueueRedraw();front.QueueRedraw();
            if(rim==null)return true;
            var pose=host.motions.StrikePose;
            // The live rig has no frozen silhouette to use for the rim.
            Light=pose==null?.45f*(1-Ramp(age,.026f,.155f)):0;
            rim.Visible=pose!=null&&age<.155f;
            if(rim.Visible){
                rim.Texture=pose!.Texture;rim.RegionRect=pose.RegionRect;rim.Offset=pose.Offset;
                rim.Scale=pose.Scale/Scale;rim.Modulate=face*(.44f*(1-Ramp(age,.026f,.155f)));
                rim.Modulate=new Color(rim.Modulate,1);
            }
            return true;
        }
        Vector2 Point(float t)=>reflected?p.BezierInterpolate(a,b,end,t):
            p.BezierInterpolate(a,b,Guide,t)+(end-Guide)*Mathf.SmoothStep(Progress(.12f),1,t);
        Vector2 Dir(float t)=>(Point(t+.001f)-Point(t-.001f)).Normalized();
        static float Progress(float t){float f=Ramp(t,0,Flight);return f*(.46f+.54f*f);}
        static void Glow(Node2D n,Vector2 at,Vector2 r,Color c,float alpha)=>
            n.DrawTextureRect(Halo,new Rect2(at-r,2*r),false,new Color(c,alpha));
        static void Glint(Node2D n,Vector2 at,float s,Color c,float angle=0){
            var x=Vector2.FromAngle(angle)*s;var y=x.Orthogonal();
            n.DrawColoredPolygon([at+x,at+y*.17f,at-x,at-y*.17f],c);
            n.DrawColoredPolygon([at+y*.82f,at+x*.17f,at-y*.82f,at-x*.17f],c);
        }
        static readonly int[] StripIndices=Enumerable.Range(0,32)
            .SelectMany(j=>new[]{2*j,2*j+1,2*j+2,2*j+1,2*j+3,2*j+2}).ToArray();
        void Trail(){
            if(age<0)return;
            float head=Progress(age),tail=Progress(age-.218f),flash=1-Ramp(age,.026f,.155f);
            if(flash>0){
                Glow(back,p,new(102,103),face,.38f*flash);
                for(int i=0;i<8;i++)Glint(back,p+Vector2.FromAngle(i*Mathf.Pi/4)*(53-35*flash),3,new Color(edge,flash));
            }
            if(head>tail){
                float fade=1-Ramp(age,Flight+.005f,Flight+.214f);
                Strip(5,0,new Color(Ink,.69f*fade));Strip(3.9f,0,new Color(face,fade));
                Strip(1.8f,-1,new Color(White,fade));Strip(1.2f,12,new Color(Lilac,fade),.12f,.86f);
                Strip(.85f,-10,new Color(edge,fade),.34f,.97f);
                // Short quads also handle tight turns where a single outline intersects itself.
                void Strip(float width,float offset,Color c,float lo=0,float hi=1){
                    var points=new Vector2[66];
                    for(int j=0;j<=32;j++){
                        float f=Mathf.Lerp(lo,hi,j/32f),t=Mathf.Lerp(tail,head,f),s=Math.Max(0,MathF.Sin(Mathf.Pi*f));
                        var d=Dir(t);var normal=new Vector2(-d.Y,d.X);
                        var mid=Point(t)+normal*(offset*s);
                        var r=normal*(width*MathF.Pow(f,.73f)*(.19f+.81f*MathF.Pow(s,.6f)));
                        points[2*j]=mid+r;points[2*j+1]=mid-r;
                    }
                    RenderingServer.CanvasItemAddTriangleArray(back.GetCanvasItem(),StripIndices,points,[c]);
                }
            }
            for(int i=0;i<dust.Length;i++){
                var (birth,life,drift)=dust[i];float t=(age-birth)/life;
                if(t<=0||t>=1)continue;
                float d=drift*(13+t*72);
                var at=Point(Progress(birth))+new Vector2(d*.54f,d+t*t*21);
                var c=new Color(i%3==0?face:edge,1-t);
                if(i%6==0)Glint(back,at,7.5f-3*t,c,t);
                else back.DrawRect(new Rect2(at,2.8f*Vector2.One),c);
            }
            if(head>=1)return;
            if(Point(head).X<=75)Star(back,head);
        }
        void Star(Node2D n,float t){
            var pos=Point(t);
            Glow(n,pos,new(83,66),face,.42f);
            float angle=Dir(t).Angle()+.38f*MathF.Sin(t*5+spin)+.65f*(1-Ramp(age,0,.079f));
            float s=size*(.58f+.42f*Ramp(age,0,.026f));
            n.DrawSetTransform(pos,angle,Vector2.One*s);
            n.DrawColoredPolygon(Array.ConvertAll(Shape,v=>v*1.14f),edge);
            n.DrawColoredPolygon(Array.ConvertAll(Shape,v=>v*1.09f),Ink);
            Color[] facets=[side,face,edge,side,face,edge,face,edge];
            for(int i=0;i<8;i++)n.DrawColoredPolygon([Vector2.Zero,Shape[i]*.87f,Shape[(i+1)%8]*.87f],facets[i]);
            Glint(n,Vector2.Zero,.38f,White);
        }
        void Impact(){
            if(age<0)return;
            float u=age-Flight;
            if(u<0){float t=Progress(age);if(Point(t).X>75)Star(front,t);return;}
            Glow(front,end,new(131,119),face,.51f*(1-Ramp(u,0,.197f)));
            Glow(front,end+new Vector2(0,33),new(122,27),face,.29f*(1-Ramp(u,.005f,.205f)));
            float f=1-Ramp(u,.017f,.118f);
            if(f>0){
                front.DrawSetTransform(end,Dir(1).Angle(),Vector2.One*(.84f+.37f*Ramp(u,0,.079f)));
                front.DrawColoredPolygon(Burst,new Color(Ink,f));
                Glint(front,default,67,new Color(face,f),-.39f);Glint(front,default,79,new Color(White,f));
                Glint(front,default,39,new Color(edge,f),.86f);
                front.DrawSetTransform(Vector2.Zero,0,Vector2.One);
            }
            for(int i=0;i<chips.Length;i++){
                var (reach,life)=chips[i];float t=u/life;if(t>=1)continue;
                var pos=end+reach*(1-MathF.Pow(1-t,3))+Vector2.Down*(30*t*t);
                Glint(front,pos,i%4==0?10-6*t:6,new Color(i%4==0?edge:i%2==0?White:face,1-Ramp(t,.23f,1)),reach.Angle()+t);
            }
        }
    }
}
