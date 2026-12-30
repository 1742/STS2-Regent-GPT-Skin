#if VOID_LORD
using Godot;
using V=Godot.Vector2;
using static System.MathF;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    sealed partial class LivePlot {
        readonly record struct State(double X,double Y,double Z){
            internal State F()=>new(10*(Y-X),X*(28-Z)-Y,X*Y-8.0/3*Z);
            internal State Step(State v,double a)=>new(X+a*.007*v.X,Y+a*.007*v.Y,Z+a*.007*v.Z);
        }
        static readonly Lazy<V[]> orbit=new(()=>{
            V[] path=new V[42000];State p=new(1,1,1);
            static double Next(double x,double a,double b,double c,double d)=>x+.007*(a+2*b+2*c+d)/6;
            for(int i=0;i<path.Length;i++){
                State a=p.F(),b=p.Step(a,.5).F(),c=p.Step(b,.5).F(),d=p.Step(c,1).F();
                p=new(Next(p.X,a.X,b.X,c.X,d.X),Next(p.Y,a.Y,b.Y,c.Y,d.Y),Next(p.Z,a.Z,b.Z,c.Z,d.Z));
                path[i]=new((float)(774+16.2*p.X+2.4*p.Y),(float)(444-7.7*p.Z+1.12*p.X));
            }
            return path;
        });
        void Stroke(V p,V q,float t,Color c,float w){
            if(t<=0)return;
            V b=p.Lerp(q,Min(1,t));Line(p,b,c,w);if(t<1)Star(b,12);
        }
        // Keep the 1,680-point tail in bounds even after two minutes of one card.
        static int OrbitIndex(int f)=>4725+(Math.Max(0,f-17)%3727)*10;
        internal static (V,V) Tangent(int f){
            int k=OrbitIndex(f);
            return (orbit.Value[k],orbit.Value[k+1]);
        }
        void Multi(string id,int f){
            if(id=="Lorenz"){
                V[] points=orbit.Value;
                int k=OrbitIndex(f),tail=Math.Clamp((f-19)*10,0,660);
                Line(P,P.Lerp(points[4745],S(f,17,25)),K,1.65f);
                alpha=.75f*S(f,18,39);Path(points.AsSpan(k-1680,1681),G,1.1f);alpha=1;
                for(int i=tail;i>0;i-=12){
                    float w=1-i/660f;
                    Path(points.AsSpan(k-i,Math.Min(i,12)+1),K,.9f+2.25f*w*w);
                }
                if(tail>0){
                    int n=Math.Min(tail,46);
                    Path(points.AsSpan(k-n,n+1),R,3.3f);Star(points[k],15,.08f);Dot(points[k],2.2f,W);
                }
            }else if(id=="Ellipse"){
                V m=(P+T)/2;
                float a=Sqrt(P.DistanceSquaredTo(T)/4+358*358),phi=(T-P).Angle(),open=S(f,19,36);
                V E(float q)=>m+new V(a*Cos(q),358*Sin(q)).Rotated(phi);
                Curve(180,t=>E(PI+Tau*t*open),K,2.5f);alpha=open;
                Line(P,T,G,1,10);Line(E(PI/2),E(PI*1.5f),G,1,9);
                Pin(m,K);Label(m+new V(10,-10),"O");Label(new(394,352),"F₁");Label(new(863,370),"F₂");
                for(int i=0;i<100;i++){V v=E(Tau*i/100);Line(v,v.Lerp(m,i%5==0?-.05f:-.018f),K);}
                ReadOnlySpan<float> mirrors=[4.01f,5.66f,3.48f,5.22f];
                // Retain the four illustrated bounces, then advance by the golden angle.
                int newest=(f-32)/20;
                for(int i=Math.Max(0,newest-16);i<=newest;i++){
                    float u=f-48-i*20;if(u< -16)continue;
                    float angle=i<4?mirrors[i]:4.01f+i*2.39996323f;
                    V q=E(angle);
                    if(u>=24){
                        alpha=.34f*(1-S(u,22,318));
                        Path([P,q,T],K,1.8f);Pin(q,R,3);
                        continue;
                    }
                    float l=P.DistanceTo(q),t=S(u,-15,0)*2*a;
                    alpha=1-.74f*S(u,3,9);
                    V dir=((P-q).Normalized()+(T-q).Normalized()).Normalized(),v=new V(-dir.Y,dir.X)*39;
                    Line(q-v,q+v,K,1.7f);Line(q,q+dir*62,G,1,5);Pin(q,R);
                    Stroke(P,q,t/l,K,3.3f);Stroke(q,T,(t-l)/(2*a-l),R,3.5f);
                    if(Abs(t-l)<76)Star(q,23,dir.Angle());
                }
                alpha=S(f,103,108)*(1-S(f,110,118));
                foreach(float angle in mirrors)Path([P,E(angle),T],R,2.8f);
            }else{
                const float k=1.245f;float open=S(f,17,35),x=-1;
                V B(float t)=>new(817+361*t,230);
                V A(float t)=>B(t)+new V(0,124*Atan(k*t)/Atan(k));
                Line(B(-1.22f),B(-1.22f).Lerp(B(1.09f),open),K,1.6f);
                Curve(145,t=>A(-1.12f+2.2f*t*open),K,3.3f);
                alpha=open;Line(P,A(-1),G,1.7f,6);
                for(int j=-11;j<=10;j++)Line(B(j/10f)-new V(0,4),B(j/10f)+new V(0,4),K,1.3f);
                Label(new(478,102),"f (x)");Label(new(1198,215),"x");Line(new(817,95),T,G,1,6);
                Pin(B(0),R);Label(new(797,211),"0");
                for(int i=0;i<4;i++){
                    float u=f-48-i*20;if(u< -16)continue;if(u< -16)break;
                    V p=B(x),q=A(x);x-=(1+k*k*x*x)*Atan(k*x)/k;V v=B(x);
                    alpha=1-.61f*S(u,4,12);Stroke(p,q,S(u,-16,-11),K,2.2f);
                    Pin(p,K);Label(p-new V(8,16),"x"+"₀₁₂₃"[i]);
                    if(u>=-11){Line(q.Lerp(v,-.09f),q.Lerp(v,1.09f),G,1,5);Stroke(q,v,S(u,-11,-3),R,3.4f);Pin(q,R);}
                    if(u>=-4){Pin(v,R);Stroke(v,T,S(u,-4,0),K,3.5f);}
                }
            }
        }
    }
}
#endif
