using Godot;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private sealed class StarDrop:MeteorCast
    {
        private readonly Node2D art;
        private readonly NCreature victim;
        private static readonly Color Honey=new("ffad32"),Gold=new("ffdc69"),Ivory=new("fff6c2"),
            White=new("fffff6");
        private const float Arrival=.175f,Radius=23;
        private static ImageTexture? instrumentStar;
        private Vector2 end,launch,head;
        private float age,contact=-1;
        private bool resolved;

        internal StarDrop(BattleEffects host,NCreature victim):base(host){
            this.victim=victim;
            instrumentStar??=MakeInstrumentStar();
            SetupLight(new(1,.85f,.57f),new(1,.74f,.37f));
            art=Add(host.front,new Node2D{Name="StarDrop",ZIndex=1});
            art.Draw+=Draw;
            ShowBars();
            Step(0);
            Trace("star drop entry "+art.GetGlobalTransformWithCanvas()*launch);
        }
        private void Aim(NCreature target){
            end=art.ToLocal(target.VfxSpawnPosition);
            // Calculate the vertical in screen space, including encounter zoom and facing.
            var canvas=art.GetGlobalTransformWithCanvas();
            var entry=new Vector2((canvas*end).X,art.GetViewportRect().Position.Y-90*canvas.Y.Length());
            launch=canvas.AffineInverse()*entry;
        }
        internal void Hit(Creature actual){
            if(resolved||!Live(art))return;
            resolved=true;
            if(NCombatRoom.Instance?.GetCreatureNodeIncludingDying(actual) is {} target&&Live(target))Aim(target);
            Trace("hit "+end+" lead="+age);
            Step(0);
        }
        public override bool Step(float delta){
            age+=delta*Rate;
            if(!Live(art)||age>1.8f||contact>=0&&age-contact>.77f)return false;
            if(!resolved){
                if(!Live(victim)||age>.84f)return false;
                Aim(victim);
            }
            if(resolved&&contact<0&&age>=Arrival-.0001f){
                contact=age;
                Trace("star drop contact "+art.GetGlobalTransformWithCanvas()*end+" age="+age);
            }
            float q=Ramp(age,0,Arrival),u=contact<0?0:age-contact;
            var up=(launch-end).Normalized();
            head=launch.Lerp(end+up*16,q*(.68f+.32f*q))-up*(14*Ramp(u,0,.044f));
            UpdateLight(contact<0?265*q:270+u*1600,head,end,new(.54f,.22f,.36f));
            art.QueueRedraw();
            return true;
        }
        private static float Rand(int i){
            float n=MathF.Sin(i*187.31f+3.75f)*13421;
            return n-MathF.Floor(n);
        }
        private void Gleam(Vector2 p,float size,float a,float tilt=0){
            if(size<.4f||a<=0)return;
            var x=Vector2.FromAngle(tilt)*size;
            var y=x.Orthogonal()*1.34f;
            art.DrawColoredPolygon([p+x,p+(x+y)*.18f,p+y,p+(y-x)*.18f,p-x,p-(x+y)*.18f,p-y,p+(x-y)*.18f],
                new(Ivory,a));
            art.DrawLine(p-y*.73f,p+y*.73f,new(White,a),1.4f,true);
        }
        private void Glow(Vector2 p,float radius,float alpha){
            if(alpha<=0)return;
            for(int i=1;i<=16;i++)
                art.DrawCircle(p,radius*i/16,new(Honey,alpha*(17-i)*.0074f));
        }
        private void Streak(Vector2 p,Vector2 tail,float w,Color color,float alpha){
            if(alpha<=0||w<=.04f||p.DistanceSquaredTo(tail)<1)return;
            var normal=(tail-p).Normalized().Orthogonal()*w;
            art.DrawPolygon([p-normal,p+normal,tail],
                [new(color,alpha),new(color,alpha),new(color,0)]);
        }
        private static ImageTexture MakeInstrumentStar(){
            // Use the palm instrument's painter, including its gold falloff and ivory core.
            const int size=224;
            var canvas=new AstraStudy.Canvas(new AstraStudy.Rig(),size,size,2);
            var center=new System.Numerics.Vector2(size*.5f-canvas.Origin.X,canvas.Origin.Y-size*.5f)/canvas.Scale;
            canvas.Star(center,Radius,Mathf.Pi/2);
            using var image=Image.CreateFromData(size,size,false,Image.Format.Rgba8,canvas.Finish());
            return ImageTexture.CreateFromImage(image);
        }
        private void DrawStar(float q,float u){
            float alpha=1-Ramp(u,.025f,.054f);
            if(alpha<=0)return;
            var spin=-.67f+q*.92f+Math.Max(0,u)*2;
            var half=instrumentStar!.GetSize()*.25f;
            art.DrawSetTransform(head,spin,Vector2.One);
            art.DrawTextureRect(instrumentStar,new Rect2(-half,half*2),false,new Color(1,1,1,alpha));
            art.DrawSetTransform(Vector2.Zero,0,Vector2.One);
        }
        private void Wake(float u){
            // Sample the path at birth. Each mote lingers at its own height,
            // with independent drift and scintillation after the star passes.
            Streak(head,head+Vector2.Up*51,4,Gold,.45f*(1-Ramp(u,0,.05f)));
            for(int i=0;i<93;i++){
                float k=(i+Rand(i+27))/93;
                float t=age-k*Arrival,life=.31f+.41f*Rand(i+142);
                if(t<0||t>=life)continue;
                float seed=Rand(i+68),phase=seed*Mathf.Tau;
                float w=Rand(i+246)*2-1;
                float drift=1-MathF.Exp(-t*4);
                var p=launch.Lerp(end,k*(.68f+.32f*k));
                p+=new Vector2(w*(13+27*drift)+6*MathF.Sin(k*19+phase+t*6),
                    (Rand(i+375)-.5f)*t*32-7*drift);
                float f=Ramp(t,0,.025f)*(1-Ramp(t,life*.29f,life));
                float spark=.5f+.5f*MathF.Sin(phase+t*(15+seed*14));
                float light=f*(.32f+.68f*spark*spark);
                float size=.64f+Rand(i+105)*1.12f;
                Color tint=i%5==0?new("e6d5ff"):i%3==1?Gold:White;
                if(i%4==0){
                    art.DrawCircle(p,6*size,new(Honey,light*.085f));
                    art.DrawCircle(p,3*size,new(Gold,light*.17f));
                    Gleam(p,(1.9f+3.6f*spark)*size*.81f,light,.21f*MathF.Sin(phase+t*3));
                }else{
                    art.DrawCircle(p,size*2,new(tint,light*.19f));
                    art.DrawCircle(p,size,new(tint,light),true,-1,true);
                }
            }
        }
        private void Burst(float u){
            float flash=1-Ramp(u,.033f,.125f);
            Glow(end,62,flash*.64f);
            Gleam(end,32*flash,flash,.09f);
            float t=Ramp(u,.013f,.167f),open=1-(1-t)*(1-t);
            if(t>0&&t<1){
                // Broken lip seen in perspective, with a quick outward spray.
                art.DrawSetTransform(end,0,new(1,.26f));
                for(int i=0;i<5;i++){
                    float a=i*Mathf.Tau/5-.3f;
                    art.DrawArc(Vector2.Zero,9+68*open,a,a+1.19f-.65f*t,19,new(Gold,1-t),6*(1-t),true);
                    art.DrawArc(Vector2.Zero,11+68*open,a,a+1.19f-.65f*t,19,new(White,1-t),2.5f*(1-t),true);
                }
                art.DrawSetTransform(Vector2.Zero,0,Vector2.One);
                for(int i=0;i<10;i++){
                    float angle=Rand(i+21)*1.67f-.34f;
                    var d=new Vector2((i%2==0?1:-1)*MathF.Cos(angle),-MathF.Sin(angle));
                    float r=(38+Rand(i+43)*47)*open;
                    var p=end+d*(r*t);
                    Streak(p,end+d*r,(1-t)*7,Gold,1-t);
                    Streak(p,end+d*r,(1-t)*3,White,1-t);
                }
            }
            for(int i=0;i<19;i++){
                float s=u-.023f-Rand(i+19)*.042f;
                if(s<=0)continue;
                float f=1-Ramp(s,.06f,.22f+Rand(i+15)*.19f);
                if(f<.09f)continue;
                float vx=(i%2==0?1:-1)*(155+Rand(i+5)*246);
                var v=new Vector2(vx,-(100+Rand(i+42)*316));
                var p=end+v*(.041f+s/(1+s*1.9f))+Vector2.Down*(465*s*s);
                if(i%3==0)Gleam(p,f*(3+Rand(i+12)*5),f,s*2);
                else{
                    var d=Vector2.FromAngle(i*1.42f+s*11)*(3+Rand(i)*5)*f;
                    var n=d.Orthogonal()*.33f;
                    art.DrawColoredPolygon([p+d,p+n,p-d,p-n],new(i%2==0?Gold:Ivory,f));
                    art.DrawColoredPolygon([p+d,p-n,p-d],new(Honey,f));
                }
            }
        }
        private void Draw(){
            float u=contact<0?-1:age-contact;
            Wake(u);
            DrawStar(Ramp(age,0,Arrival),u);
            if(u>=0)Burst(u);
        }
    }
}
