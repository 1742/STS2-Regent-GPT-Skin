#if VOID_LORD
using Godot;
using V=Godot.Vector2;
using static System.MathF;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    sealed partial class LivePlot {
        internal void SpinVortex(string id,Transform2D map,float age,float phase,float since,float close,float opacity){
            node.Transform=map;node.Modulate=new Color(1,1,1,opacity);node.ZIndex=close>.18f?2:0;node.Show();
            if(disk.IsValid)RenderingServer.CanvasItemSetVisible(disk,false);
            if(sand.IsValid)RenderingServer.CanvasItemSetVisible(sand,false);
            last="SpinVortex";Clear();
            float pinch=since<0?0:S(since,0,.065f)*(1-S(since,.065f,.29f));
            Chain(id,Min(32,-15+age*59),phase,pinch,close);
            V target=id[^1]=='1'?U:T;
            if(close>.17f){
                alpha=S(close,.17f,.34f)*(1-S(close,.50f,.68f));
                float q=S(close,.34f,.56f);
                float r=29*(1-.86f*q);
                Dot(target,r+3,W);Dot(target,r,K);
                Arc(target,r+6,R,2.8f,-phase,-phase+4);
                if(close>.32f){
                    alpha*=1-q;
                    Star(target,47+35*q,-phase*.2f);
                    Dot(target,5,W);
                    Arc(target,35+89*q,K,1.6f);
                }
            }
            Submit();
        }
        static V Center(V t){
            V n=(t-P).Normalized().Rotated(PI/2);
            return (P+t)/2+n*((269-t.Y)/(2*n.Y));
        }
        void Compass(V t,V m,V second,float f,bool chord,float fade){
            V b=(P+t)/2,o=2*m-P,along=(t-P).Normalized(),n=new(-along.Y,along.X);
            float time=chord?f+27:f,up=S(time,-21,-13),extent=S(time,-13,-3),aux=S(time,-18,-4);
            alpha=up*fade;
            Line(new(o.X-275*up,269),new(o.X+202*up,269),G);
            Line(o,o.Lerp(t,aux),G,1.25f);Arc(o,o.DistanceTo(t),G,1.45f,n.Angle(),n.Angle()+Tau*aux,28);
            Dot(o,3,K);Label(o+new V(8,-11),"O");Line(P,P.Lerp(o,aux),G,.95f,9);
            Line(b-n*253*extent,b+n*134*extent,K,1.2f,17);
            for(int j=-23;j<=12&&extent>0;j++){
                V p=b+n*j*10*extent,v=new(j%5==0?7:3,0);Line(p-v,p+v,G,.9f);
            }
            Line(P,P.Lerp(t,extent),K,1.4f);
            foreach(float k in new[]{.25f,.75f})if(extent>k)for(int i=-2;i<=2;i+=4){
                V p=P.Lerp(t,k)+new V(i,0);Line(p-new V(3,-6),p+new V(3,-6),K,1.6f);
            }
            Path([b+15*along,b+15*(along-n),b-15*n],K,1.6f);
            for(int j=0;j<=(chord?1:0);j++){
                V c=j==0?m:second;
                float u=j==0?time:f,r=P.DistanceTo(c),from=(P-c).Angle(),draw=S(u,j==0?-17:-12,0);
                float turn=((t-c).Angle()-from+Tau)%Tau,end=from+turn*draw,back=from-(Tau-turn)*draw;
                float opacity=1-.73f*(j==0&&chord?S(u,12,20):S(u,9,18));
                alpha=up*fade*opacity;
                V center=m.Lerp(c,S(u,-15,-11));
                if(j>0)Line(m,center,R,2.4f);
                Dot(center,3,K);if(opacity>.65f)Label(center+new V(11,-9),"M");
                if(draw<=0)continue;
                Arc(c,r,K,1.65f,back,from);Arc(c,r,K,2.4f,from,end);
                Arc(c,r+4,G,.85f,from,Min(end,from+2.3f),5);
                if(end>from+.33f)Arc(c,r,K,3.6f,from+.33f,Min(end,from+1.38f));
                for(int i=0;i<40;i++){
                    float a=from+1.54f+i*.031f;if(a>end)break;
                    Line(At(c,r,a),At(c,r+(i%5==0?14:6),a),K,1.1f);
                }
                if(draw<1){
                    V p=At(c,r,end),q=At(c,r,back);
                    Line(c,q,G,1,6);Arc(c,r,K,3,back,Min(from,back+.21f));Dot(q,3.2f,K);
                    Line(c,p,G,1.25f);Arc(c,r,R,3.5f,Max(from,end-.56f),end);Star(p,14,end);Dot(p,3,W);
                }else{
                    Arc(c,r,R,2.5f,from+2.1f,from+2.64f);Line(c,P,G,1.1f,5);Line(c,t,G,1.1f,5);
                }
            }
            alpha=up*fade;Label(P+new V(10,-16),"P");Arc(P,9,R,1.6f);Star(P,10);
        }
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Chain(string id,float f,float? angle=null,float squeeze=0,float release=0){
            bool far=id[^1]=='1';
            V t=far?U:T,m=Center(t),b=(P+t)/2,n=b+(t-P).Normalized().Rotated(PI/2)*(far?-30:-101);
            if(id[0]=='C'){Compass(t,m,n,f,id[1]=='h',1);return;}
            float h=f+(id[0]=='H'?0:id[0]=='V'?27:54),u=h-27,v=id[0]=='S'?f:f-55;
            float bend=S(u,-15,-2),yaw=S(v,-18,-3),fall=S(v,-14,0);
            if(angle.HasValue){
                yaw=S(f,-2,29)*.14f+.86f*S(release,0,.32f);
                fall=S(release,.09f,.42f);
            }
            float opacity=1-.78f*S(h,-15,-4)-.22f*bend;
            if(opacity>.001f)Compass(t,m,n,h+27,true,opacity);
            V Pair(float y,int side)=>new(m.X+side*Sqrt(P.DistanceSquaredTo(m)-(y-m.Y)*(y-m.Y)),y);
            V Top(int side)=>(far?m:n).Lerp(b,S(h,-15,-10)).Lerp(Pair(m.Y-(far?177:187),side),S(h,-12,-4));
            V Bottom(int side)=>b.Lerp(m.Lerp(Pair(far?563:515,side),far?.83f:.79f),S(h,-9,-1));
            V[] above=[P,Top(-1),Top(1),t],below=[P,Bottom(-1),Bottom(1),t];
            V Point(int side,float x){
                var ps=side==0?above:below;int i=Math.Min(2,(int)(x*3));return ps[i].Lerp(ps[i+1],3*x-i);
            }
            if(bend<1){
                alpha=S(h,-15,-10)*(1-bend);
                V[] ps=[P,above[1],above[2],t,below[2],below[1]];
                Fill(ps,new Color(K,.045f));Path(ps,K,2.7f,true);
                for(int i=0;i<6;i++){
                    V p=ps[i],q=ps[(i+1)%6];Line(p.Lerp(q,-.065f),p.Lerp(q,1.065f),K);
                    Line(p,m,G,1.1f,7);Line(p,n,G,.85f);
                    if(i%2==0)Line(p,ps[(i+2)%6],G,.94f,13);
                    Dot(p,5,K);Dot(p,2.5f,W);Arc(p,9,R,1.55f);
                }
                Dot(m,5,R);Dot(n,5,R);Label(m+new V(9,16),"M₁");Label(n+new V(9,-6),"M₂");
                float run=S(h,-10,0);
                for(int j=0;j<2;j++){
                    for(int i=0;i<3;i++)Line(Point(j,i/3f),Point(j,Math.Clamp(run,i/3f,(i+1)/3f)),R,3);
                    Star(Point(j,run),12);
                }
            }
            if(bend<=0||fall>=1)return;
            alpha=S(bend,0,.3f);
            float twist=1.12f+1.32f*S(u,-14,3)+1.04f*yaw,spin=-(u+9)*.16f-.003f*Max(0,u)*Max(0,u)-2.1f*fall;
            float radius=111*(1-.21f*S(u,-5,2))*(1+.47f*yaw)*(1-fall),length=1-S(v,-16,-1);
            if(angle.HasValue){
                spin=-1.15f-angle.Value;
                radius*=1-.21f*squeeze;
                length=(1-S(release,.01f,.40f));
                twist+=.09f*squeeze+.09f*Sin(angle.Value*.47f);
            }
            V Coil(int j,float x,float off){
                float w=1-x,a=spin+j*PI+Tau*twist*(.74f*x+.26f*x*x)+off;
                float r=radius*(1-Exp(-x*17)*(1-(angle.HasValue?S(release,.01f,.3f):yaw)))*Pow(w,.72f);
                V p=t.Lerp(P,length*w)+new V(r*(.76f+.24f*yaw)*Cos(a),-Sin(PI*x)*60*length+r*Sin(a));
                return Point(j,x).Lerp(p,bend);
            }
            for(int j=0;j<2;j++)foreach(float off in new[]{0,.23f,-.27f,.53f,.68f,-.6f}){
                V p=Coil(j,0,off);
                for(int i=1;i<=160;i++){
                    float x=i/160f;
                    V q=Coil(j,x,off);
                    float w=(off==0?(j==0?12.8f:9.2f):3.6f)*(.1f+Pow(Max(0,Sin(PI*x)),.63f))*(.6f+.4f*Cos(x*14+spin))*(1-fall);
                    if(off==0||off==.23f)Line(p,q,off==0||j==1?K:R,Max(1.1f,w));
                    else if(off>0||i%5!=0)Line(p,q,G,off==.53f?1.35f:.95f);
                    p=q;
                }
            }
            uint seed=734;
            float Next()=>(seed=unchecked(1664525*seed+1013904223))/4294967296f;
            for(int i=0;i<65;i++){
                float x=(Next()-spin*.081f+1)%1,off=Next()*1.9f-1;
                Line(Coil(i%2,x,off),Coil(i%2,Min(1,x+.005f+Next()*.022f),off),i%6==0?R:K,.7f+Next()*2);
            }
        }
    }
}
#endif
