#if VOID_LORD
using Godot;
using V=Godot.Vector2;
using static System.MathF;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    sealed partial class LivePlot {
        // Each fan is stored in the unit disk. Its center has UV.y=1 and its
        // boundary UV.y=0. The fragment shader recovers the border in pixels.
        const string diskCode="""
            shader_type canvas_item;
            render_mode unshaded;
            uniform sampler2D centers : filter_nearest;
            uniform vec4 motion;
            uniform float opacity;
            varying vec2 pos;
            varying float border;
            varying vec2 offset;
            varying float width_px;
            vec2 project_point(vec2 p){
                float h=motion.y;
                float x=1.+h*p.x;
                float d=x*x+h*h*p.y*p.y;
                return vec2((p.x+h)*x+h*p.y*p.y,p.y*(1.-h*h))/d;
            }
            void vertex(){
                int index=int(UV.x+.5);
                int level=index/4096;
                int id=index%4096;
                vec2 p=VERTEX;
                border=-1.;
                offset=vec2(0.);
                width_px=0.;
                if(id>0){
                    vec4 cell=texelFetch(centers,ivec2(id,0),0);
                    vec2 c=project_point(cell.xy);
                    float size=distance(c,project_point(cell.zw))*motion.x;
                    bool visible=float(level)<=motion.w;
                    if(UV.y<1.5){
                        border=min(1.,size*.07);
                        p=(size<1.5||!visible)?vec2(0.):project_point(p);
                    }else if(visible && size>10.){
                        // 2..6 inset edges, 7..11 spokes, 12 center mark.
                        // Quad corners are signed offsets in screen pixels.
                        int part=int(UV.y+.5);
                        if(part==12){
                            border=-3.;
                            width_px=min(4.,size/6.);
                            offset=VERTEX*(width_px+1.);
                            p=c+offset/motion.x;
                        }else{
                            vec4 edge=texelFetch(centers,ivec2(id,1+(part-2)%5),0);
                            vec2 a=project_point(edge.xy);
                            vec2 b=mix(a,c,.3);
                            if(part<7){
                                a=b;
                                b=mix(project_point(edge.zw),c,.3);
                            }
                            border=-2.;
                            width_px=part<7?.625:.55;
                            vec2 dir=normalize(b-a);
                            offset=VERTEX*vec2(.26,width_px+1.);
                            p=(VERTEX.x<0.?a:b)+(dir*offset.x+vec2(-dir.y,dir.x)*offset.y)/motion.x;
                        }
                    }else p=vec2(0.);
                }
                float angle=motion.z;
                pos=vec2(613.,302.)+mat2(vec2(cos(angle),sin(angle)),vec2(-sin(angle),cos(angle)))*p*motion.x;
                VERTEX=pos;
                COLOR.a*=opacity;
            }
            void fragment(){
                float d=UV.y/max(.00001,length(vec2(dFdx(UV.y),dFdy(UV.y))));
                float ink=clamp(.5+border-d,0.,1.);
                if(border< -1.5){
                    float distance_px=border< -2.5?length(offset):abs(offset.y);
                    COLOR.a*=clamp(.5+width_px-distance_px,0.,1.);
                }else COLOR.rgb=mix(COLOR.rgb,vec3(29.,25.,39.)/255.,ink);
                COLOR.a*=smoothstep(48.,84.43,pos.y)*(1.-smoothstep(517.92,576.,pos.y));
            }
            """;
        sealed record DiskMesh(V[] Points,V[] Uv,Color[] Colors,int[] Indices,Vector4[] Cells);
        static readonly Lazy<DiskMesh> diskData=new(BuildDisk);
        static DiskMesh BuildDisk(){
            var cells=Tessellate();
            if(cells.Count>=4096)throw new InvalidDataException("Disk tile limit");
            List<V> points=[],uv=[];
            List<int> indices=[];
            List<Color> colors=[];
            int stride=cells.Count+1;
            Vector4[] table=new Vector4[stride*6];
            void Detail(int tag,int part,Color color){
                int n=points.Count;
                for(int j=0;j<4;j++){
                    points.Add(new(j is 1 or 2?1:-1,j>=2?1:-1));
                    colors.Add(color);uv.Add(new(tag,part));
                }
                indices.Add(n);indices.Add(n+1);indices.Add(n+2);
                indices.Add(n);indices.Add(n+2);indices.Add(n+3);
            }
            void Fan(V center,ReadOnlySpan<V> rim,int tag,Color color){
                int n=points.Count;
                points.Add(center);colors.Add(color);uv.Add(new(tag,1));
                for(int i=0;i<rim.Length;i++){
                    points.Add(rim[i]);colors.Add(color);uv.Add(new(tag,0));
                    indices.Add(n);indices.Add(n+i+1);indices.Add(n+(i+1)%rim.Length+1);
                }
            }
            Span<V> ring=stackalloc V[128];
            for(int i=0;i<128;i++)ring[i]=D(i*Tau/128);
            Fan(V.Zero,ring,0,W);
            for(int id=1;id<=cells.Count;id++){
                var tile=cells[id-1];
                var v=tile.Points;V c=tile.Center;
                table[id]=new(c.X,c.Y,v[0].X,v[0].Y);
                // The maximum magnification of the disk automorphism is
                // (1+.53)/(1-.53). Exclude sub-pixel detail even at full zoom.
                float radius=c.DistanceTo(v[0]);

                int n=0;
                for(int i=0;i<5;i++){
                    V p=v[i],q=v[(i+1)%5];
                    ring[n++]=p;
                    float d=2*p.Cross(q);
                    if(Abs(d)<.000001f||radius<.012f)continue;
                    float m=p.LengthSquared()+1,b=q.LengthSquared()+1;
                    V o=new V(q.Y*m-p.Y*b,p.X*b-q.X*m)/d;
                    int steps=Math.Clamp((int)Ceiling(radius*60),2,24);
                    float angle=(p-o).AngleTo(q-o);
                    for(int j=1;j<steps;j++)ring[n++]=o+(p-o).Rotated(angle*j/steps);
                }
                int tag=tile.Level*4096+id;
                bool light=tile.Level%2==1;
                Fan(c,ring[..n],tag,tile.Level==0?R:light?new Color("fefcff"):new Color("252329"));
                if(radius*227*3.26f<=10)continue;
                for(int i=0;i<5;i++){
                    V a=v[i],b=v[(i+1)%5];
                    table[stride*(1+i)+id]=new(a.X,a.Y,b.X,b.Y);
                    Color col=light?K:new Color("fefcff");
                    Detail(tag,2+i,col);
                    Detail(tag,7+i,col);
                }
                Detail(tag,12,light?R:W);
            }
            return new(points.ToArray(),uv.ToArray(),colors.ToArray(),indices.ToArray(),table);
        }
        static Shader? diskShader;
        static ImageTexture? diskCenters;
        Rid disk;
        ShaderMaterial? diskMaterial;
        internal void PrepareDisk(){
            if(disk.IsValid)return;
            var mesh=diskData.Value;
            if(diskCenters==null){
                using var im=Godot.Image.CreateFromData(mesh.Cells.Length/6,6,false,Godot.Image.Format.Rgbaf,
                    System.Runtime.InteropServices.MemoryMarshal.AsBytes(mesh.Cells.AsSpan()).ToArray());
                diskCenters=ImageTexture.CreateFromImage(im);
            }
            diskMaterial=new(){Shader=diskShader??=new Shader{Code=diskCode}};
            diskMaterial.SetShaderParameter("centers",diskCenters);
            disk=RenderingServer.CanvasItemCreate();
            RenderingServer.CanvasItemSetParent(disk,node.GetCanvasItem());
            RenderingServer.CanvasItemSetDrawIndex(disk,-1);
            RenderingServer.CanvasItemSetVisible(disk,false);
            RenderingServer.CanvasItemSetMaterial(disk,diskMaterial.GetRid());
            RenderingServer.CanvasItemSetCustomRect(disk,true,new Rect2(0,48,1280,528));
            RenderingServer.CanvasItemAddTriangleArray(disk,mesh.Indices,mesh.Points,mesh.Colors,mesh.Uv);
        }
    }
}
#endif
