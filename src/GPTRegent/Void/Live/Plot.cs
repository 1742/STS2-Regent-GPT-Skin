#if VOID_LORD
using static System.Runtime.InteropServices.CollectionsMarshal;
using Godot;
using V=Godot.Vector2;
using static System.MathF;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    sealed partial class LivePlot {

        internal static bool Supports(string id)=>id is
            "Circle0" or "Circle1" or "Chord0" or "Chord1" or "Hull0" or "Hull1" or
            "Vortex0" or "Vortex1" or "Singularity0" or "Singularity1" or
            "Ellipse" or "Newton" or "Chladni" or "Voronoi" or "Lorenz" or
            "Mobius" or "Inverse" or "Bezier" or "Envelope" or "Potential" or "Norm" or
            "Basis" or "Disk" or "Symmetry";
        static readonly V P=new(386,371),T=new(817,406),U=new(1026,427),O=new(613,302),Hub=new(607,294);
        static readonly Color K=new("1d1927"),G=new("1d19277d"),R=new("c51031"),W=new("fffaf8");
        const string code="""
            shader_type canvas_item;
            render_mode unshaded;
            uniform sampler2D paper:source_color,filter_linear,repeat_disable;
            varying vec2 pos;
            void vertex(){pos=VERTEX;}
            float seg(vec2 p,vec2 a,vec2 b){
                vec2 d=b-a;
                return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
            }
            void fragment(){
                if(pos.y<48.||pos.y>576.||pos.x<0.||pos.x>1280.)discard;
                vec2 sz=vec2(1280.,720.);
                // Negative U encodes stroke half-width. 2 = solid, 4 = paper,
                // 8 = inversion, 12 = reflected chamber, 16 = radial wash.
                if(UV.x<-.1){
                    float d=max(.55,fwidth(UV.y));
                    COLOR.a*=clamp(.5+(-UV.x-1.-abs(UV.y))/d,0.,1.);
                }else if(UV.x>15.){
                    COLOR.a*=1.-clamp((distance(pos,vec2(311.,375.))-54.)/153.,0.,1.);
                }else if(UV.x>10.){
                    vec2 p=abs(UV-vec2(12.,0.))*132.;
                    bool flip=(p.y>p.x)!=(UV.x>12.)!=(UV.y>0.);
                    if(p.y>p.x)p=p.yx;
                    vec3 c=texture(paper,(vec2(464.,108.)+p*(301./132.))/sz).rgb;
                    c=mix(c,flip?vec3(.14,.11,.19):vec3(1.),flip?.082:.267);
                    float d=min(min(p.y,132.-p.x),(p.x-p.y)*.707);
                    if(p.x>55.)d=min(d,abs(length(p-vec2(55.,0.))-43.));
                    if(p.x>123.&&p.y>10.+(132.-p.x)*1.89&&p.y<105.-(132.-p.x)*8.67)d=0.;
                    if(mod(length(p),7.)<4.&&min(seg(p,vec2(0.),vec2(115.,93.)),seg(p,vec2(115.,93.),vec2(115.,0.)))<.7)c*=.6;
                    c=mix(c,vec3(.114,.098,.153),clamp(1.55-d,0.,1.));
                    d=min(length(p-vec2(99.,52.))-3.,min(seg(p,vec2(99.,0.),vec2(99.,52.)),seg(p,vec2(99.,52.),vec2(43.,9.))));
                    COLOR.rgb*=mix(c,vec3(.774,.063,.192),clamp(1.4-d,0.,1.));
                }else if(UV.x>6.){
                    vec2 d=(UV-vec2(8.,0.))*215.;
                    vec2 v=vec2(607.,294.)+40000.*d/max(dot(d,d),.01);
                    vec2 m=sz-1.;
                    vec2 xy=abs(mod(v+m,m*2.)-m);
                    COLOR.rgb*=max(vec3(0.),1.-(1.-texture(paper,xy/sz).rgb)*2.15);
                }else if(UV.x>2.5){
                    vec2 q=UV-vec2(4.,0.);
                    if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))discard;
                    COLOR*=texture(paper,q);
                }
                if(UV.x>2.5&&UV.x<15.&&COLOR.r-COLOR.g<.23){
                    float y=round(COLOR.g*85.)/85.;
                    COLOR.rgb=min(vec3(1.),y+vec3(2.,0.,6.)/255.);
                }
                COLOR.a*=smoothstep(48.,84.43,pos.y)*(1.-smoothstep(517.92,576.,pos.y));
            }
            """;
        static ShaderMaterial? material;
        readonly Node2D node=new(){Name="LiveInk",Visible=false};
        readonly Rid batch=RenderingServer.CanvasItemCreate();
        readonly List<V> xy=[],uv=[];
        readonly List<Color> colors=[];
        readonly List<int> ix=[];
        readonly List<(V p,string s,Color c)> labels=[];
        string last="";
        int frame;
        float alpha=1;
        internal LivePlot(Sprite2D sprite){
            if(material==null){
                material=new(){Shader=new(){Code=code}};
                material.SetShaderParameter("paper",VoidScene.LivePaper);
            }
            node.Material=material;
            var parent=sprite.GetParent();
            parent.AddChild(node);
            parent.MoveChild(node,sprite.GetIndex()+1);
            RenderingServer.CanvasItemSetParent(batch,node.GetCanvasItem());
            RenderingServer.CanvasItemSetMaterial(batch,material.GetRid());
            node.TreeExiting+=()=>{
                RenderingServer.FreeRid(batch);
                if(sand.IsValid)RenderingServer.FreeRid(sand);
                if(disk.IsValid)RenderingServer.FreeRid(disk);
            };
        }
        internal void Prime(bool textOnly=false){
            // Exercise glyphs separately from the first batch, always hidden.
            if(textOnly)Label(P,"OMP");
            else Compass(T,Center(T),Center(T),-3,false,1);
            Submit();
            Clear();
        }
        void Clear(){
            xy.Clear();uv.Clear();colors.Clear();ix.Clear();labels.Clear();alpha=1;
        }
        void Submit(){
            RenderingServer.CanvasItemClear(batch);
            if(ix.Count>0){
                RenderingServer.CanvasItemAddTriangleArray(batch,AsSpan(ix),AsSpan(xy),AsSpan(colors),AsSpan(uv),[],[],default,-1);
#if COMBAT_TEST
                triangles+=ix.Count/3;
#endif
            }
            foreach(var (p,s,c) in labels)ThemeDB.FallbackFont.DrawString(batch,p,s,HorizontalAlignment.Left,-1,17,c);
        }
        internal void Hide()=>node.Hide();
        internal void Render(string id,int f,Transform2D map,float opacity){
            node.ZIndex=0;node.Transform=map;node.Modulate=new Color(1,1,1,opacity);node.Show();
            if(last==id&&frame==f)return;
            last=id;frame=f;
            Clear();
            switch(id){
                case "Basis":case "Symmetry":case "Disk":Power(id,f);break;
                case "Mobius":case "Inverse":case "Bezier":Skill(id,f);break;
                case "Envelope":case "Potential":case "Norm":case "Chladni":Sand(id,f);break;
                case "Voronoi":Cells(f);break;
                case "Ellipse":case "Newton":case "Lorenz":Multi(id,f);break;
                default:Chain(id,f);break;
            }
            Submit();
            if(disk.IsValid)RenderingServer.CanvasItemSetVisible(disk,id=="Disk");
            if(sand.IsValid)RenderingServer.CanvasItemSetVisible(sand,id is "Envelope" or "Potential" or "Norm" or "Chladni");
        }
        static float S(float f,float a=0,float b=1){
            float t=Math.Clamp((f-a)/(b-a),0,1);return t*t*(3-2*t);
        }
        static V D(float a)=>new(Cos(a),Sin(a));
        static V At(V p,float r,float a)=>p+D(a)*r;
        void Label(V p,string s,Color? c=null)=>labels.Add((p,s,Fade(c??K)));
        Color Fade(Color c)=>new(c,c.A*alpha);
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Add(V p,Color c,V t){xy.Add(p);colors.Add(c);uv.Add(t);}
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Tri(int i,int j,int k){ix.Add(i);ix.Add(j);ix.Add(k);}
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Quad(V a,V b,V c,V d,Color col,V ta,V tb,V tc,V td){
            int n=xy.Count;col=Fade(col);
            Add(a,col,ta);Add(b,col,tb);Add(c,col,tc);Add(d,col,td);
            Tri(n,n+1,n+2);Tri(n,n+2,n+3);
        }
        static readonly V Solid=new(2,0);
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Fill(ReadOnlySpan<V> ps,Color c,Func<V,V>? tex=null,V? center=null){
            if(ps.Length<3)return;
            int n=xy.Count;c=Fade(c);
            if(center is V o)Add(o,c,tex?.Invoke(o)??Solid);
            foreach(var p in ps)Add(p,c,tex?.Invoke(p)??Solid);
            for(int i=n+2;i<xy.Count;i++)Tri(n,i-1,i);
            if(center!=null)Tri(n,xy.Count-1,n+1);
        }
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Line(V a,V b,Color c,float w=1,float dash=0){
            if(alpha<.001f||Max(a.Y,b.Y)<43||Min(a.Y,b.Y)>581||Max(a.X,b.X)<-5||Min(a.X,b.X)>1285)return;
            V dir=b-a;float l=dir.Length();if(!(l>.002f))return;
            dir/=l;
            if(dash>0){
                for(float i=0;i<Min(l,5000);i+=dash*1.63f)Line(a+dir*i,a+dir*Min(i+dash,l),c,w);
                return;
            }
            float h=w*.5f;
            V n=new V(-dir.Y,dir.X)*(h+1),t=new(-1-h,h+1),v=new(-1-h,-h-1);
            a-=dir*.26f;b+=dir*.26f;
            Quad(a+n,b+n,b-n,a-n,c,t,t,v,v);
        }
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Path(ReadOnlySpan<V> ps,Color c,float w=1,bool close=false,float dash=0){
            for(int i=1;i<ps.Length;i++)Line(ps[i-1],ps[i],c,w,dash);
            if(close)Line(ps[^1],ps[0],c,w,dash);
        }
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Curve(int n,Func<float,V> point,Color c,float w,float dash=0){
            V p=point(0);float z=0;
            for(int i=1;i<=n;i++){
                V q=point((float)i/n);float l=q.DistanceTo(p);
                if(l<3000){
                    if(dash==0||l>dash*1.4f)Line(p,q,c,w,dash);
                    else if(z%(dash*1.6f)<dash)Line(p,q,c,w);
                    z+=l;
                }
                p=q;
            }
        }
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Arc(V o,float r,Color c,float w=1,float a=0,float b=Tau,float dash=0){
            if(r<.01||!float.IsFinite(r))return;
            Curve(Math.Clamp((int)(Abs(b-a)*Sqrt(r)*2.3f),12,400),x=>At(o,r,a+(b-a)*x),c,w,dash);
        }
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.AggressiveOptimization)]
        void Dot(V p,float r,Color c){
            if(r>10){V[] ps=new V[128];for(int i=0;i<128;i++)ps[i]=At(p,r,i*Tau/128);Fill(ps,c);return;}
            int n=xy.Count;c=Fade(c);
            for(int i=0;i<10;i++)Add(At(p,r,Tau*i/10),c,Solid);
            for(int i=2;i<10;i++)Tri(n,n+i-1,n+i);
        }
        void Pin(V p,Color c,float r=6){
            V x=new(r+5,0),y=new(0,r+5);
            Line(p-x,p+x,c,1.3f);Line(p-y,p+y,c,1.3f);Arc(p,r,c,1.6f);Dot(p,2.5f,c);
        }
        void Star(V p,float r=16,float a=0){
            Span<V> ps=stackalloc V[8];
            for(int i=0;i<8;i++)ps[i]=At(p,i%2==0?r:r*.21f,a+i*PI/4);
            Fill(ps,R,null,p);
        }
    }
    private sealed partial class VoidScene {
        internal static Texture2D LivePaper=>cache!.Paper;
    }
}
#endif
