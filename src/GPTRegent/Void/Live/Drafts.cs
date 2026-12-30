#if VOID_LORD
using Godot;
using V=Godot.Vector2;
using static System.MathF;

namespace GPTRegent;
internal sealed partial class BattleEffects {
    enum Draft { Arcade, Conics, Harmonics, Projection, Knot, Flow }

    sealed partial class LivePlot {
        // A sheet is registered to the paper, not to the foreground attack.
        // Each of its five layers is submitted once and fades independently.
        Draft drawn;
        internal void DraftLayer(Draft sheet,int layer,Transform2D map,float opacity){
            node.Transform=map;
            node.Modulate=new Color(1,1,1,opacity);
            node.Show();
            if(drawn==sheet&&frame==layer)return;
            drawn=sheet;frame=layer;
            Clear();
            switch(sheet){
                case Draft.Conics:Conics(layer);break;
                case Draft.Harmonics:Harmonics(layer);break;
                case Draft.Projection:Projection(layer);break;
                case Draft.Knot:Knot(layer);break;
                case Draft.Flow:Flow(layer);break;
            }
            Submit();
        }
        static readonly Color Pencil=new("30253883"),Soft=new("3f365641"),
            Rule=new("43395257"),Rust=new("933b3478"),Script=new("342637a6");
        void Note(float x,float y,string text)=>Label(new(x,y),text,Script);
        void Cross(V p,float r=7){
            Line(p-new V(r,0),p+new V(r,0),Pencil,1.1f);
            Line(p-new V(0,r),p+new V(0,r),Pencil,1.1f);Dot(p,1.8f,Pencil);
        }
        void Measure(V a,V b,string text){
            V d=(b-a).Normalized(),n=new(-d.Y,d.X);
            Line(a-d*9,b+d*9,Pencil,1.05f);
            foreach(var p in new[]{a,b}){
                Line(p-n*11,p+n*11,Pencil);
                Line(p-n*4-d*4,p+n*4+d*4,Pencil,1.7f);
            }
            Label((a+b)/2-n*6-d*12,text,Script);
        }
        void Axis(V a,V b,float step=17){
            V d=(b-a).Normalized(),n=new(-d.Y,d.X);
            Line(a,b,Rule,1.1f);
            int count=(int)(a.DistanceTo(b)/step);
            for(int i=0;i<=count;i++){
                V p=a+d*i*step,v=n*(i%5==0?6:2.4f);
                Line(p-v,p+v,Rule,.95f);
            }
            Path([b-d*10+n*4,b,b-d*10-n*4],Pencil,1.1f);
        }
        void Ellipse(V o,float rx,float ry,float a,Color color,float w=1.25f,float dash=0){
            Curve(112,t=>o+new V(rx*Cos(t*Tau),ry*Sin(t*Tau)).Rotated(a),color,w,dash);
        }
        void Hatch(V p,V along,V across,int count){
            for(int i=0;i<count;i++)Line(p+i*along,p+i*along+across,Rule,.96f);
        }

        // Right circular double cone with a slanted plane, its two-focus
        // construction, and the tangent family of the parabolic section.
        void Conics(int layer){
            V o=new(168,242),e=new(1104,221);
            const float tilt=-.37f;
            V Cut(float a){
                float z=84/(1-.36f*Cos(a));
                return o+new V(z*.84f*Cos(a),z+.22f*z*Sin(a));
            }
            V Lens(float t)=>e+new V(139*Cos(t),78*Sin(t)).Rotated(tilt);
            V axis=D(tilt)*Sqrt(139*139-78*78);
            if(layer==0){
                Line(o-new V(0,172),o+new V(0,192),Rule,1,9);
                foreach(int s in new[]{-1,1}){
                    V p=o+new V(0,134*s);
                    Ellipse(p,112.56f,29.48f,0,Pencil,1.8f);
                    for(int j=0;j<20;j++){
                        float a=j*Tau/20;
                        Line(o,p+new V(112.56f*Cos(a),29.48f*Sin(a)),j%10==0?Pencil:Rule,j%10==0?2:1);
                    }
                }
                Cross(o);Curve(112,t=>Cut(t*Tau),Rust,2.4f);
                Ellipse(e,139,78,tilt,Pencil,1.9f);
                Line(Lens(0),Lens(PI),Rule,1.25f,8);Cross(e-axis);Cross(e+axis);
            }else if(layer==1){
                V[] plane=[o+new V(-133,14),o+new V(105,116),o+new V(136,156),o+new V(-102,54)];
                Fill(plane,new Color("8138390e"));Path(plane,Pencil,1.2f,true);
                Hatch(plane[0],new(7,3),new(31,40),34);
                for(int i=0;i<24;i++){
                    V p=Lens(i*Tau/24);
                    Path([e-axis,p,e+axis],i==16?Rust:Soft,i==16?2:1);
                    Dot(p,2,Pencil);
                }
                Line(Lens(PI/2),Lens(-PI/2),Rule,1,6);
                Ellipse(e,139,139,0,Rule,1,9);
            }else if(layer==2){
                Axis(new(390,199),new(826,199));Axis(new(608,245),new(608,78));
                V Q(float x)=>new(608+x,104+x*x/306);
                Curve(100,t=>Q(-185+370*t),Pencil,1.8f);
                for(int i=-12;i<=12;i++){
                    float x=i*14;V p=Q(x),d=new(73,73*x/153);
                    Line(p-d,p+d,Rule,1.05f);Dot(p,1.9f,Pencil);
                }
                Cross(new(608,180.5f));Note(625,176,"F");
            }else if(layer==3){
                for(int i=1;i<=4;i++)foreach(int s in new[]{-1,1})
                    Ellipse(o+new V(0,s*i*26),i*21.84f,i*5.72f,0,Rule,1);
                V p=Lens(4.15f);
                Path([e-axis,p,e+axis],Pencil,1.6f);Cross(p);Note(p.X-8,p.Y-10,"P");
                for(int i=-3;i<=3;i++)Line(new(20,242+i*40),new(1270,242+i*40),Soft,.78f,18);
            }else{
                Measure(new(55,435),new(281,435),"2r");
                Measure(new(965,378),new(1243,378),"2a");
                Note(144,249,"O");Note(52,470,"z² = (x² + y²) / k²");
                Note(1080,419,"PF₁ + PF₂ = 2a");Note(714,108,"x² = 4py");
                Label(e-axis+new V(-3,23),"F₁",Script);Label(e+axis+new V(7,-6),"F₂",Script);
                Hatch(new(402,480),new(4,0),new(9,-12),30);
            }
        }

        // Lissajous figures on the margins, with odd partial sums between them.
        void Harmonics(int layer){
            V a=new(164,220),b=new(1108,222);
            V L(V o,float t,int m,int n)=>o+new V(119*Sin(m*t+.58f),102*Sin(n*t));
            V Wave(float x,int n,float y){
                float v=0;
                for(int i=1;i<=n;i+=2)v+=Sin(x*i)/i;
                return new(360+45*x,y-36*v);
            }
            if(layer==0){
                foreach(V p in new[]{a,b}){
                    Axis(p-new V(141,0),p+new V(141,0));Axis(p+new V(0,128),p-new V(0,128));
                }
                Curve(360,t=>L(a,t*Tau,3,2),Pencil,1.9f);
                Curve(480,t=>L(b,t*Tau,5,4),Pencil,1.8f);
            }else if(layer==1){
                for(int j=0;j<3;j++){
                    float y=113+52*j;int n=1+j*4;
                    Line(new(321,y),new(970,y),Rule,1,7);
                    Curve(320,t=>Wave(Tau*2*t,n,y),j==2?Pencil:Rule,1.6f);
                    for(int i=0;i<5;i++)Cross(Wave(i*PI,n,y),4);
                }
            }else if(layer==2){
                foreach(V p in new[]{a,b}){
                    for(int j=-6;j<=6;j++){
                        Line(p+new V(-119,j*17),p+new V(119,j*17),Soft,.84f);
                        Line(p+new V(j*19.83f,-102),p+new V(j*19.83f,102),Soft,.84f);
                    }
                    for(int j=0;j<54;j++){
                        V q=L(p,Tau*j/54,p==a?3:5,p==a?2:4);
                        Dot(q,j%9==0?3.8f:1.8f,j%9==0?Rust:Pencil);
                    }
                }
            }else if(layer==3){
                // Phasors, phase projections and a discrete spectrum.
                foreach(V p in new[]{new V(96,401),new V(1176,403)}){
                    Arc(p,57,Pencil,1.5f);
                    for(int j=0;j<16;j++){
                        float t=j*Tau/16;
                        Line(p,At(p,57,t),Rule,1);Cross(At(p,57,t),3);
                    }
                    Line(p,At(p,57,-.8f),Rust,2);
                }
                Axis(new(371,499),new(823,499),12);
                for(int i=0;i<19;i++){
                    V p=new(395+21*i,499),q=p-new V(0,86f/(i*2+1));
                    Line(p,q,Pencil,1.6f);Dot(q,2.7f,Rust);
                }
            }else{
                Note(83,103,"ωₓ / ωᵧ = 3 / 2");Note(1000,104,"ωₓ / ωᵧ = 5 / 4");
                Note(184,386,"sin(3t + δ)");Note(1055,394,"sin(4t)");
                Note(443,472,"aₙ = 4 / (πn)     n = 1, 3, 5, …");
                Note(166,422,"δ");Note(936,115,"S₁");Note(936,167,"S₅");Note(936,219,"S₉");
                Hatch(new(714,261),new(4,0),new(9,-12),44);
            }
        }
        // Perspective from 4D to 3D, then a cabinet projection onto the page.
        void Projection(int layer){
            V left=new(184,226),right=new(1100,232);
            V Vertex(V o,int i){
                float x=(i&1)*2-1,y=(i&2)-1,z=(i&4)*.5f-1,w=(i&8)*.25f-1;
                if(o==right)(x,w)=(.8f*x-.6f*w,.6f*x+.8f*w);
                return o+new V(x+.52f*z,y-.36f*z).Rotated(o==left?.16f:-.32f)*(144/(2.8f-w));
            }
            if(layer<=1){
                foreach(V o in new[]{left,right}){
                    for(int i=0;i<16;i++){
                        V p=Vertex(o,i);
                        if(layer==0){
                            for(int k=1;k<=8;k*=2)if((i&k)==0)
                                Line(p,Vertex(o,i|k),k==8?Rust:Pencil,k==8?1.35f:1.9f);
                            Dot(p,3,Pencil);
                        }else{
                            Line(o,o.Lerp(p,1.55f),Rule,.95f,7);
                            if(i%2==0)Cross(p,5);
                        }
                    }
                    if(layer==1){
                        Axis(o-new V(146,0),o+new V(146,0));
                        Axis(o+new V(0,138),o-new V(0,138));
                        Arc(o,128,Rule,1,0,Tau,12);
                    }
                }
            }else if(layer==2){
                V origin=new(440,139),x=new(61,-10),y=new(19,45);
                foreach(var (i,j) in new[]{(0,0),(1,0),(2,0),(3,0),(1,-1),(1,1)}){
                    V p=origin+x*i+y*j;
                    Path([p,p+x,p+x+y,p+y],Pencil,1.4f,true);
                    Line(p,p+x+y,Rule,.9f,6);Line(p+y,p+x,Rule,.9f,6);Cross(p,4);
                    if(i==1&&j==0)Hatch(p,x/16,y,16);
                }
                Measure(new(453,247),new(697,207),"4a");
                for(int j=0;j<4;j++)Line(new(748,101+29*j),new(901,101+29*j),Rule,1.1f,5);
            }else if(layer==3){
                foreach(V o in new[]{left,right}){
                    for(int i=0;i<18;i++){
                        float t=i/18f;
                        Line(Vertex(o,8).Lerp(Vertex(o,9),t),Vertex(o,12).Lerp(Vertex(o,13),t),Rule,.95f);
                    }
                    for(int i=8;i<12;i++)Line(Vertex(o,i),new(Vertex(o,i).X,450),Rule,1,8);
                }
                V v=new(645,336);
                for(int x=-90;x<1420;x+=100)Line(v,new(x,538),Soft,.95f);
                for(int i=0;i<5;i++)Line(new(0,384+i*i*8),new(1280,384+i*i*8),Soft,1);
            }else{
                foreach(var o in new[]{left,right})for(int i=0;i<4;i++)
                    Label(Vertex(o,8+i)+new V(-6,-10),"ABCD"[i].ToString(),Script);
                Note(48,419,"{ −1, 1 }⁴");Note(1080,394,"16 V   32 E   24 F");
                Note(759,90,"π  ∶  ℝ⁴ → ℝ³");Note(472,497,"V − E + F − C = 0");
                Measure(new(1084,439),new(1230,439),"2a");
            }
        }

        // Trefoil and its torus with a ruled strip through their crossings.
        void Knot(int layer){
            V a=new(164,220),b=new(1113,218);
            V Trefoil(float u,float w=0){
                float r=83+34*Cos(3*u)+w;
                return At(a,r,2*u-PI/2);
            }
            V Torus(float u,float v){
                float r=92+39*Cos(v);
                return b+new V(r*Cos(u),r*Sin(u)*.56f-32*Sin(v)).Rotated(-.38f);
            }
            V Braid(float t,int i)=>new(360+552*t,152+46*Sin(t*Tau*1.5f+i*Tau/3));
            if(layer==0){
                Curve(350,t=>Trefoil(t*Tau),Pencil,2.1f);
                foreach(int k in new[]{-13,13})Curve(350,t=>Trefoil(t*Tau,k),Pencil,1.4f);
                for(int i=0;i<16;i++)Curve(60,t=>Torus(i*Tau/16,Tau*t),Rule,1.15f);
                Curve(380,t=>Torus(2*t*Tau,3*t*Tau),Pencil,2.5f);
            }else if(layer==1){
                for(int i=0;i<144;i++){
                    float u=Tau*i/144;
                    Line(Trefoil(u,-13),Trefoil(u,13),i%12==0?Rust:Rule,i%12==0?1.7f:1);
                }
                for(int i=0;i<10;i++)Curve(104,t=>Torus(Tau*t,i*Tau/10),i%5==0?Pencil:Rule,1.1f);
                for(int i=0;i<18;i++)Dot(Torus(i*Tau/9,i*Tau/6),2.5f,Rust);
            }else if(layer==2){
                for(int i=0;i<3;i++){
                    Curve(200,t=>Braid(t,i),i==1?Rust:Pencil,1.75f);
                    for(int j=0;j<19;j++)Dot(Braid(j/18f,i),2,Rule);
                }
                for(int i=0;i<10;i++){
                    float x=360+552*i/9f;
                    Line(new(x,85),new(x,224),Rule,1,6);
                }
                Measure(new(360,227),new(728,227),"T");
            }else if(layer==3){
                Arc(a,131,Rule,1,0,Tau,9);Arc(a,37,Rule);
                for(int i=0;i<12;i++){
                    float u=i*Tau/12;
                    Line(a,At(a,153,u),Rule,.86f,6);
                    Cross(At(a,131,u),4);
                }
                Cross(b);Ellipse(b,92,51.52f,-.38f,Rust,1.35f,7);
                Line(b-D(-.38f)*174,b+D(-.38f)*174,Rule,1,9);
                Line(b-D(1.19f)*130,b+D(1.19f)*130,Rule,1,9);
                for(int i=0;i<3;i++)Curve(112,t=>new V(482+t*285,486+19*Sin(2*t*Tau+i*Tau/3)),Rule,1.25f);
            }else{
                Note(44,400,"K (2, 3)");Note(1072,371,"u = 2t    v = 3t");
                Measure(new(1082,409),new(1238,409),"2R");
                Note(395,93,"σ₁");Note(565,93,"σ₂");Note(775,93,"σ₁");
                Note(475,453,"σ₁ σ₂ σ₁ = σ₂ σ₁ σ₂");
                Hatch(new(54,423),new(4,0),new(8,-10),29);
            }
        }

        // Streamlines of uniform potential flow past two cylinders. Parameterize
        // each branch by inverting w=z+R²/z rather than stepping through a pole.
        void Flow(int layer){
            V a=new(164,221),b=new(1116,213);
            V Stream(V o,float x,float y){
                const float r=57;
                var w=new System.Numerics.Complex(x,y);
                var root=System.Numerics.Complex.Sqrt(w*w-4*r*r);
                // The larger root stays outside the cylinder, including x=0
                // where the principal square root can change branch.
                var z=((w+root).Magnitude>=(w-root).Magnitude?w+root:w-root)*.5;
                return o+new V((float)z.Real,(float)z.Imaginary).Rotated(o==a?-.23f:.3f);
            }
            if(layer==0||layer==1){
                foreach(V o in new[]{a,b}){
                    if(layer==0){
                        Arc(o,57,Pencil,2);Arc(o,62,Rule,1.1f,0,Tau,7);Cross(o);
                        for(int j=-6;j<=6;j++)if(j!=0){
                            float y=j*18;
                            Curve(90,t=>Stream(o,-210+420*t,y),j%3==0?Pencil:Rule,j%3==0?1.55f:1.12f);
                        }
                    }else{
                        for(int j=-6;j<=6;j++)foreach(int side in new[]{-1,1}){
                            float x=j*30;
                            Curve(42,t=>Stream(o,x,side*(.1f+135*t)),Rule,1);
                        }
                        for(int j=-5;j<=5;j+=2)for(int i=-1;i<=1;i++){
                            float x=135*i+j*6,y=j*18;
                            V p=Stream(o,x,y),d=(Stream(o,x+2,y)-p).Normalized();
                            Path([p-d.Rotated(.45f)*8,p,p-d.Rotated(-.45f)*8],Pencil,1.25f);
                        }
                    }
                }
            }else if(layer==2){
                // Saddle field (x,-y), xy = constant.
                V c=new(629,168);
                Axis(new(391,168),new(867,168));Axis(new(629,259),new(629,78));
                for(int j=1;j<=6;j++)foreach(int sx in new[]{-1,1})foreach(int sy in new[]{-1,1}){
                    float k=j*j*306;
                    Curve(61,t=>{
                        float x=k/87+(208-k/87)*t;
                        return c+new V(x*sx,k/x*sy);
                    },j==3?Rust:Rule,j==3?1.8f:1);
                }
                Pin(c,Pencil,5);
            }else if(layer==3){
                foreach(V o in new[]{a,b}){
                    for(int j=-8;j<=8;j++){
                        float y=j*6.4f,x=Sqrt(57*57-y*y);
                        Line(o+new V(-x,y).Rotated(-.7f),o+new V(x,y).Rotated(-.7f),Soft,1.3f);
                    }
                    V d=D(o==a?-.23f:.3f);
                    foreach(int s in new[]{-1,1}){Cross(o+d*s*57);Line(o+s*d*57,o+s*d*193,Pencil,1.2f,7);}
                }
                for(int i=0;i<6;i++)
                    Curve(192,u=>new V(377+458*u,471+7*i+21*Sin(u*Tau+.24f*i)),Soft,1);
            }else{
                Note(49,399,"w = z + R² / z");Note(1100,404,"ψ = const.");
                Note(691,102,"xy = c");Note(651,191,"O");
                Measure(new(108,442),new(222,442),"2R");
                Note(470,453,"∇ · v = 0");Note(1100,441,"∇ × v = 0");
            }
        }
    }
}
#endif
