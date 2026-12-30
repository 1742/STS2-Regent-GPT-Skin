#if VOID_LORD
using Godot;
using V=Godot.Vector2;
using static System.MathF;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    sealed partial class LivePlot {
        static readonly V[] seeds=[new(441,144),new(649,222),new(908,163),new(1162,211),new(521,426),new(637,552),new(920,588),new(1224,486),new(817,406),new(1026,427)];
        static V Paper(V p)=>new(4+p.X/1280,p.Y/720);
        static V[] Clip(V p){
            List<V> poly=[new(0,57),new(1280,57),new(1280,559),new(0,559)];
            foreach(V q in seeds){
                if(q==p)continue;
                V m=(p+q)/2;
                List<V> next=[];
                for(int j=0;j<poly.Count;j++){
                    V a=poly[j],b=poly[(j+1)%poly.Count];
                    float x=(a-m).Dot(q-p),y=(b-m).Dot(q-p);
                    if(x<=0)next.Add(a);
                    if((x>0)!=(y>0))next.Add(a.Lerp(b,x/(x-y)));
                }
                poly=next;
            }
            return poly.ToArray();
        }
        static readonly Lazy<V[][]> cells=new(()=>seeds.Select(Clip).ToArray());
        void Cells(float f){
            float q=S(f,31,55),b=S(f,48,68)*(1-S(f,71,79)),k=S(f,65,78);
            for(int i=0;i<10&&q>0;i++){
                V p=seeds[i];bool active=i>=8;
                V[] ps=cells.Value[i].Select(x=>p.Lerp(x,q)).ToArray();
                if(b>0){
                    V offset=new(Cos(i*5)*41*b,Sin(i*5)*36*b);
                    Fill(ps,Colors.White,v=>Paper(p+(v-p).Rotated((i%2==0?1:-1)*b*.083f)-offset));
                }
                Fill(ps,new Color(active?"a9203214":i%2!=0?"2c24390f":"fffff82b"));
                Path(ps,active?K:G,active?3:1.3f,true);
                if(active){
                    Path(ps.Select(x=>x.Lerp(p,k)).ToArray(),R,3.1f,true);
                    foreach(V v in ps){Line(p,v,G,1,5);Dot(v,3,K);}
                }
                Pin(p,active?R:K,active?8:4);
            }
            Line(P,P.Lerp(T,S(f,25,56)),G,1.4f);Line(P,P.Lerp(U,S(f,25,56)),G,1.4f);
        }
        void Power(string id,float f){
            float t=S(f,34,73),release=S(f,82,112);
            alpha=S(f,32,50)*(1-.84f*release);
            if(id=="Basis"){
                V x=D(-.41f*t),y=x*.64f*t+new V(-x.Y,x.X);
                V A(float i,float j)=>O+x*i+y*j;
                V B(float i,float j)=>A((i-O.X)*(1+.42f*t),(j-O.Y)*(1+.42f*t));
                Quad(B(0,0),B(1280,0),B(1280,720),B(0,720),Colors.White,new(4,0),new(5,0),new(5,1),new(4,1));
                for(int i=-14;i<=14;i++){
                    float q=i*58,w=i==0?2.7f:1,d=i%4==0?0:6;Color c=i==0?K:G;
                    Line(A(q,-720),A(q,720),c,w,d);Line(A(-1360,q),A(1360,q),c,w,d);
                }
                for(int i=1;i<=3;i++){
                    float q=i*58;V[] ps=[O,A(q,0),A(q,-q),A(0,-q)];
                    Fill(ps,new Color(i==3?"c40e311d":"fbf8f571"));Path(ps,i==3?R:K,i==3?3:1.35f,true);
                    foreach(V p in ps)Pin(p,K,4);
                }
                foreach(V p in new[]{A(255,0),A(0,-205)}){
                    float a=(p-O).Angle();Line(O,p,R,3.2f);
                    Fill([p,At(p,-20,a-.34f),At(p,-20,a+.34f)],R);
                    Label(p+new V(10,13),p==A(255,0)?"e₁′":"e₂′",R);
                }
                for(int i=-8;i<=8;i++)for(int j=-5;j<=5;j++)Dot(A(i*58,j*58),i%3==0?2.45f:1.85f,K);
            }else if(id=="Symmetry"){
                float a=.22f*S(f,38,74)-.12f,unit=1.36f-.6f*t;
                for(int i=-4;i<=4;i++)for(int j=-2;j<=2;j++){
                    float d=Sqrt(i*i+j*j),u=S(f,32+d*5,58+d*5);
                    if(u<=0)continue;
                    V p=O+new V(i,j).Rotated(a)*264*unit;
                    V x=D(a+(1-u)*PI/4)*132*unit*u,y=new(-x.Y,x.X);
                    Quad(p-x-y,p+x-y,p+x+y,p-x+y,Colors.White,new(11,-1),new(13,-1),new(13,1),new(11,1));
                    if(i==0&&j==0){
                        V[] ps=[p-x-y,p+x-y,p+x+y,p-x+y];Path(ps,R,4*unit*u,true);
                        foreach(V v in ps)Pin(v,R,8*u*unit);
                    }
                }
                Fill([new(90,162),new(526,162),new(526,574),new(90,574)],W,_=>new(16,0));
            }else Disk(t,f);
            Pin(O,R);Line(P,O,K,1.8f,7);Star(P,12,.18f);
            alpha=Sin(PI*release);
            for(int i=0;i<10&&alpha>0;i++){
                V p=At(O,id=="Basis"?174:id=="Symmetry"?142:227,Tau*i/10),v=p.Lerp(seeds[i],release);
                Line(p,v,G,1.5f);Pin(v,i%3==0?R:K,4);
            }
        }
        record struct Tile(V[] Points,V Center,int Level);
        static List<Tile> Tessellate(){
            // Keep mirror construction in double precision near the rim.
            double r=Math.Sqrt(Math.Cos(Math.PI/5+Math.PI/4)/Math.Cos(Math.PI/5-Math.PI/4));
            var queue=new Queue<(System.Numerics.Complex[] points,System.Numerics.Complex center,int level)>();
            queue.Enqueue((Enumerable.Range(0,5).Select(i=>System.Numerics.Complex.FromPolarCoordinates(r,-Math.PI/2+i*Math.Tau/5)).ToArray(),0,0));
            HashSet<(int,int)> seen=[];List<Tile> result=[];
            static V ToV(System.Numerics.Complex x)=>new((float)x.Real,(float)x.Imaginary);
            while(queue.TryDequeue(out var cell)){
                var (v,c,l)=cell;
                if(c.Magnitude>.986||!seen.Add(((int)Math.Round(c.Real*1e5),(int)Math.Round(c.Imaginary*1e5))))continue;
                result.Add(new(v.Select(ToV).ToArray(),ToV(c),l));
                for(int i=0;i<5;i++){
                    var a=v[i];var b=v[(i+1)%5];
                    double m=(1+a.Magnitude*a.Magnitude)/2,n=(1+b.Magnitude*b.Magnitude)/2,d=a.Real*b.Imaginary-b.Real*a.Imaginary;
                    var o=new System.Numerics.Complex((m*b.Imaginary-n*a.Imaginary)/d,(n*a.Real-m*b.Real)/d);
                    double r2=o.Magnitude*o.Magnitude-1;
                    System.Numerics.Complex Reflect(System.Numerics.Complex p)=>o+r2/System.Numerics.Complex.Conjugate(p-o);
                    queue.Enqueue((v.Select(Reflect).ToArray(),Reflect(c),l+1));
                }
            }
            return result;
        }
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Disk(float t,float f){
            float r=77+150*t,h=.53f*Sin(PI*S(f,40,97)),a=.49f*S(f,36,91);
            PrepareDisk();
            diskMaterial!.SetShaderParameter("motion",new Vector4(r,h,a,1+(f-34)*.23f));
            diskMaterial.SetShaderParameter("opacity",alpha);
            Arc(O,r,K,4);Arc(O,r+8,R,2,0,Tau,23);
            for(int j=0;j<48;j++){
                float v=j*Tau/48-a;Line(At(O,r+12,v),At(O,r+(j%4==0?37:18),v),K,1.4f);
            }
            for(int i=0;i<4;i++)Pin(At(O,r+8,a+i*PI/2),R);
        }
    }
}
#endif
