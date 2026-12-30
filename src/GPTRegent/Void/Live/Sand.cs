#if VOID_LORD
using Godot;
using V=Godot.Vector2;
using static System.MathF;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    sealed partial class LivePlot {
        Rid sand;
        const int Count=7600;
        static readonly (int m,int n,int sign)[] modes=[
            (1,2,-1),(1,3,1),(2,3,-1),(1,4,-1),
            (3,5,1),(2,6,-1),(4,7,1),(3,4,1),
            (3,7,-1),(4,6,-1),(2,5,1),(1,5,-1),
            (1,7,1),(5,7,-1),(4,8,1),(3,8,-1),
            (2,8,-1),(2,4,1),(2,7,1),(5,6,-1),
            (5,8,1),(6,8,-1),(4,7,-1),(1,6,1),
            (2,6,1),(3,6,-1),(3,5,-1),(1,3,-1),
            (1,4,1),(3,4,-1),(2,3,1),(1,2,1)
        ];
        static readonly V[] cloud=new V[Count*(modes.Length+3)];
        static Task? prepare;
        internal static void Warm(){
            prepare??=Task.Run(()=>{
#if COMBAT_TEST
                var clock=System.Diagnostics.Stopwatch.StartNew();
#endif
                // JIT just the drawing routines on the worker. No RenderingServer
                // calls or scene mutations are allowed off the main thread.
                foreach(var method in typeof(LivePlot).GetMethods(System.Reflection.BindingFlags.NonPublic|
                        System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.Static|
                        System.Reflection.BindingFlags.DeclaredOnly)){
                    if(!method.ContainsGenericParameters)
                        System.Runtime.CompilerServices.RuntimeHelpers.PrepareMethod(method.MethodHandle);
                }
                uint seed=70517;
                double Next()=>(seed=unchecked(1664525*seed+1013904223))/4294967296.0;
                for(int i=0;i<Count;i++){
                    double x=Next(),y=Next(),dx=(Next()-.5)*(Next()<.8?6:24),dy=(Next()-.5)*(Next()<.8?6:24);
                    Color c=Next()<.09?R:Next()<.67?K:new Color(K,.57f);
                    GrainQuad(i,(float)(.87+Next()*1.82),c);
                    cloud[Count*(modes.Length+1)+i]=new((float)(i*.61803399%1),0);
                    if(i<10)cloud[Count*(modes.Length+2)+i]=seeds[i];
                    for(int j=0;j<=modes.Length;j++){
                        double u=x,v=y;
                        if(j<modes.Length){
                            var (m,n,sign)=modes[j];
                            for(int k=0;k<9;k++){
                                double a=m*Math.PI*u,b=n*Math.PI*v,e=n*Math.PI*u,d=m*Math.PI*v;
                                double z=Math.Cos(a)*Math.Cos(b)+sign*Math.Cos(e)*Math.Cos(d);
                                if(Math.Abs(z)<.0001)break;
                                double gx=-Math.PI*(m*Math.Sin(a)*Math.Cos(b)+sign*n*Math.Sin(e)*Math.Cos(d));
                                double gy=-Math.PI*(n*Math.Cos(a)*Math.Sin(b)+sign*m*Math.Cos(e)*Math.Sin(d));
                                double step=z/(gx*gx+gy*gy+.00001);
                                u=Math.Clamp(u-Math.Clamp(step*gx,-.064,.064),0,1);
                                v=Math.Clamp(v-Math.Clamp(step*gy,-.064,.064),0,1);
                            }
                        }
                        cloud[j*Count+i]=new((float)(u*605+578+dx),(float)(v*401+115+dy));
                    }
                }
                _=diskData.Value;_=orbit.Value;
                for(int f=54;f<=111;f++)Field(f,fieldData.AsSpan((f-54)*1015,1015));
#if COMBAT_TEST
                warmMs=clock.Elapsed.TotalMilliseconds;
#endif
            });
        }
        static readonly V C=new(320,369);
        internal static bool Ready=>prepare?.IsCompletedSuccessfully==true;
#if COMBAT_TEST
        static double warmMs;
        internal static double WarmMs=>warmMs;
#endif
        static V Parabola(float t,float f)=>new(435+81*S(f,55,77)-17*Sin(PI*S(f,78,91))-t*t/495,361+t);
        void Envelope(float f){
            float run=S(f,60,88);
            for(int i=-18;i<=18;i++){
                float t=i*13,k=.68f*Abs(i)/18,g=S(S(f,52,82),k,k+.32f);
                if(g==0)continue;
                V p=Parabola(t,f),d=new V(-2*t/495,1)*(160+54*Cos(i*.35f))*g;
                Line(p-d,p+d,i%6==0?K:new Color(K,.72f),i%6==0?2:1.15f);
                Dot(p,i%3==0?3.6f:2,i%3==0?R:K);
            }
            V Point(float u)=>Parabola(-265+472*u,f);
            Curve(104,Point,K,3.3f);Curve(104,u=>Point(u)-new V(8,0),G,1.25f,6);
            Curve(33,u=>Point(Max(0,run-.317f*(1-u))),R,4.3f);Star(Point(run),17,.8f);
            V peak=Parabola(0,f),focus=peak-new V(123.75f,0);
            Path([P,focus,peak],R,2);Line(new(peak.X+123.75f,121),new(peak.X+123.75f,512),G,1.4f,8);
            Pin(focus,R);Pin(peak,K);Label(peak+new V(18,-11),"V");Label(focus+new V(5,-19),"F");
        }
        static void Field(int f,Span<V> contours){
            float wave=Sin(S(f,62,96)*PI);
            ReadOnlySpan<float> levels=[.72f,1,1.37f,1.85f,2.45f,3.2f,4.2f];
            ReadOnlySpan<Vector3> src=[new(311,287,1),new(245-wave*20,383,.84f),new(331,434,.72f),new(324,366,1.1f),new(398+wave*27,349,.92f)];
            for(int i=0;i<145;i++){
                V d=D(i*Tau/144);
                for(int j=0;j<7;j++){
                    float lo=0,hi=420;
                    for(int k=0;k<13;k++){
                        float r=(lo+hi)/2;V p=C+d*r;float z=0;
                        foreach(var b in src){
                            float x=p.X-b.X,y=p.Y-b.Y,v=7396/(x*x+y*y+1089);
                            z+=b.Z*v*Sqrt(v);
                        }
                        if(z>levels[j])lo=r;else hi=r;
                    }
                    contours[j*145+i]=C+d*((lo+hi)/2);
                }
            }
        }
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Potential(float f){
            float wave=Sin(S(f,62,96)*PI);
            ReadOnlySpan<float> widths=[1.3f,3.5f,2.6f,1.4f,1.4f,2,1.3f];
            ReadOnlySpan<Vector3> src=[new(311,287,1),new(245-wave*20,383,.84f),new(331,434,.72f),new(324,366,1.1f),new(398+wave*27,349,.92f)];
            var contours=fieldData.AsSpan(((int)f-54)*1015,1015);
            Fill(contours.Slice(145,145),new Color(W,.54f),null,C);
            for(int j=0;j<7;j++){
                Color c=j==2?R:j is 1 or 5?K:G;
                var row=contours.Slice(145*j,145);
                Path(row,c,widths[j],false,j==0?6:0);
                for(int i=0;i<5;i++)Dot(row[(int)(((f-50)*(j%2!=0?1.6f:-1.4f)+i*28.8f+144)%144)],j==2?4:2.5f,c);
            }
            V end=contours[290];Line(P,end,R,1.8f,4);Pin(end,R);Label(end+new V(13,-10),"φ = c");
            foreach(var a in src)Pin(new(a.X,a.Y),K,4);
        }
        static V Unit(float u,float r,float n){
            V v=D(u*Tau);
            return C+v*(r*Pow(Pow(Abs(v.X),n)+Pow(Abs(v.Y),n),-1/n));
        }
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Norm(float f,float n){
            for(int i=-5;i<=5;i++){
                float x=C.X+i*36,y=C.Y+i*36;
                Line(new(111,y),new(555,y),G,i==0?1.7f:1,i==0?0:2);
                Line(new(x,153),new(x,545),G,i==0?1.7f:1,i==0?0:2);
            }
            for(int j=5;j>=0;j--){
                int r=102+j*17;
                if(j==3)Fill(Enumerable.Range(0,160).Select(i=>Unit(i/160f,r,n)).ToArray(),new Color(W,.57f));
                Curve(160,u=>Unit(u,r,n),j==3?K:j==2?R:G,j==3?3.5f:j==2?2.6f:1.32f,j==5?7:0);
                for(int k=0;k<8;k++)Dot(Unit(k/8f,r,n),j==3?4:2,K);
            }
            for(int i=0;i<4;i++){
                float u=i*.25f+S(f,55,96)*.5f;
                Line(Unit(u,102,n),Unit(u,187,n),R,2.4f);Pin(Unit(u,153,n),R);
            }
            Line(P,Unit(0,153,n),K,2);Label(new(533,266),$"p = {n:F1}",R);Label(new(533,293),"‖ x ‖ₚ = 1");
        }
        void Sand(string id,float f){
            PrepareSand();
            bool guard=id!="Chladni";
            float arrive=guard?S(f,51,77):0,leave=guard?S(f,94,119):0,n=2-S(f,57,72)+7*S(f,76,94);
            if(guard){
                alpha=S(f,52,70)*(1-S(f,94,109));
                if(id=="Envelope")Envelope(f);else if(id=="Norm")Norm(f,n);else Potential(f);
            }
            float k=guard?Min(108,48+(f-16)*10/6):f;
            float cycle=Max(0,(k-48)/10),start=S(k,18,44);
            int j=(int)cycle;
            float t=S(cycle-j,.28f,1),rest=1-start,agitation=Sin(t*PI)*13+rest*32;
            alpha=guard?1-S(f,52,62):1;
            if(alpha>0){
                Line(P,P.Lerp(new(578,315),start),K,1.6f);
                alpha*=start;
                V[] edges=[new(578,115),new(1183,115),new(1183,516),new(578,516)];
                Path(edges,G,1,true,12);foreach(var p in edges)Pin(p,K,5);
                float z=S(Abs(k-48-Round(cycle)*10),0,6);
                foreach(var p in new[]{T,U})Arc(p,12+58*z,R,2.5f*(1-z)+.35f,0,Tau,18);
                var mode=modes[(j+(t>.5f?1:0))%modes.Length];Label(new(602,106),$"{mode.m} , {mode.n}");
            }
            alpha=guard?(1-S(f,96,119))*(1-.81f*arrive+.31f*leave):1;
            dust!.SetShaderParameter("phase",new Vector4(k,j%modes.Length,t,rest));
            dust.SetShaderParameter("guard",new Vector4(id=="Envelope"?1:id=="Potential"?2:id=="Norm"?3:0,arrive,leave,n));
            dust.SetShaderParameter("shape",new Vector4(agitation,Parabola(0,f).X,f-54,alpha));
        }
    }
}
#endif
