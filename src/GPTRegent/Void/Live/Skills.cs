#if VOID_LORD
using Godot;
using V=Godot.Vector2;
using static System.MathF;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    sealed partial class LivePlot {
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Skill(string id,float f){
            V m=Center(T);float radius=P.DistanceTo(m);
            void Pen(V p,float angle=0){Dot(p,7,W);Star(p,18,angle);Dot(p,2,K);}
            if(id=="Mobius"){
                float enter=S(f,33,48),u=S(f,41,87),c=Cos(u*PI/2),h=Sin(u*PI/2),r=radius+(153-radius)*enter;
                V o=m.Lerp(Hub,enter);
                V Map(V p){
                    float x=p.X,y=p.Y,d=(c-h*x)*(c-h*x)+h*h*y*y;
                    return o+new V((c*x+h)*(c-h*x)-c*h*y*y,y)*(r/d);
                }
                alpha=enter*(1-S(f,81,96));
                for(int i=0;i<12;i++){
                    V d=D(i*PI/12);
                    Curve(360,t=>Map(d*Tan((t-.5f)*3.139f)),i==0?K:G,i==0?1.8f:1,8);
                }
                for(int i=-6;i<=6;i++){
                    if(i==0)continue;
                    float v=Pow(1.32f,i);V Ring(float t)=>Map(D(t*Tau)*v);
                    Curve(360,Ring,i==-2?R:i%2==0?K:G,i==-2?2.8f:1.32f);
                    Dot(Ring(.33f+u*.39f),3.1f,i<0?R:K);
                }
                Pin(o,K);Label(o+new V(12,-15),"O");alpha=1;
                Curve(360,t=>Map(D(t*Tau)),K,3.3f);
                V pen=Map(D(2+u*2));Line(P,pen,R,1.65f,6);Pen(pen);
                alpha=enter;Label(new(842,174),"w = (az + b) / (−bz + a)");
            }else if(id=="Inverse"){
                float enter=S(f,32,50),u=S(f,46,87),r=radius+(200-radius)*enter;
                V o=m.Lerp(Hub,enter);alpha=enter;
                var ps=Enumerable.Range(0,160).Select(i=>At(o,r*enter,i*Tau/160)).ToArray();
                Fill(ps,Colors.White,p=>new V(8,0)+(p-o).Rotated(.42f*Sin(PI*u))/215);
                for(int j=0;j<80;j++){
                    float a=Tau*j/80+u*.35f;Line(At(o,r+3,a),At(o,r+(j%5==0?17:8),a),K,1.25f);
                }
                float theta=3.62f+2.48f*u,d=r*Pow(2,1.42f*(u*2-1));
                for(int i=-4;i<=4;i++){
                    float a=theta+i*.22f,z=d*(1+i*.086f),b=r*.172f,k=r*r/(z*z-b*b);
                    Arc(At(o,z,a),b,i==0?K:G,i==0?3:1.15f);
                    Arc(At(o,k*z,a),b*k,i==0?R:G,i==0?3.5f:1.3f);
                    Line(o,At(o,585,a),i==0?K:G,i==0?2:.8f,8);
                }
                Pin(At(o,d,theta),K);Pen(At(o,r*r/d,theta),theta);Pin(o,K);
                Label(o+new V(-9,33),"O");Label(new(825,156),"OP · OP′ = r²");Line(P,o,K,1.45f,5);
                alpha=1;Arc(o,r,K,3);Arc(o,r-6,R,3.4f,2.8f+u*Tau,4.15f+u*Tau);
            }else{
                float t=S(f,38,89),push=S(f,32,48);
                V[] ctrl=[P,new(481,82),new(937,468),new(898,106),new(558,125),new(623,390)];
                for(int i=0;i<6;i++)ctrl[i]=At(m,radius,2.95f+i*1.04f).Lerp(ctrl[i],push);
                static void Next(Span<V> ps,float a){
                    for(int i=0;i<ps.Length-1;i++)ps[i]=ps[i].Lerp(ps[i+1],a);
                }
                V Point(float u,bool tangent=false){
                    Span<V> ps=stackalloc V[6];ctrl.CopyTo(ps);
                    for(int k=6;k>=3;k--)Next(ps[..k],u);
                    if(tangent)Line(ps[0],ps[1],new Color(K,.32f),1.1f);
                    return ps[0].Lerp(ps[1],u);
                }
                for(int j=0;j<37*t;j++)Point(j/37f,true);
                Curve(115,u=>Point(u),G,1.7f,6);Curve(115,u=>Point(t*u),K,5.2f);
                Curve(30,u=>Point(t*(.74f+.26f*u)),R,3.8f);
                for(int i=0;i<5;i++){
                    var ps=ctrl.AsSpan(0,6-i);
                    Path(ps,i==4?R:i%2==0?K:G,i==4?2.7f:1.6f,false,i==0?8:0);
                    for(int j=0;j<ps.Length;j++){
                        Dot(ps[j],6-i*.45f,i==4?R:K);Dot(ps[j],4-i*.5f,W);
                        if(i==0&&j>0)Label(ps[j]+new V(8,20),"P"+"₀₁₂₃₄₅"[j]);
                    }
                    Next(ps,t);
                }
                Pen(ctrl[0]);Label(new(938,217),$"t = {t:F2}",R);
            }
        }
    }
}
#endif
