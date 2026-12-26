using System.Numerics;
using System.Text.Json;
using static System.MathF;
using V=System.Numerics.Vector2;
using Color4=System.Numerics.Vector4;

namespace AstraStudy;

// The combat actor loads the chosen outfit from embedded resources. Mesh coordinates
// are never rescaled in pose space. Filtering is done with premultiplied alpha.
internal sealed class Geometry {
    public int[] tri {get;set;}=[];
    public float[] uv {get;set;}=[];
    public float[] v {get;set;}=[];
    internal V[] P=[],UV=[];
    internal void Prepare(){
        P=new V[uv.Length/2];UV=new V[P.Length];
        for(int i=0;i<P.Length;i++)UV[i]=new(uv[i*2]-.5f,uv[i*2+1]-.5f);
    }
}
internal sealed class Rig {
    public bool flat {get;set;}
    public bool lord {get;set;}
    public string[] names {get;set;}=[];
    public int[] parents {get;set;}=[];
    public float[][] native {get;set;}=[];
    public float[][] study {get;set;}=[];
    public int[] channels {get;set;}=[];
    public float[][] hurtFrames {get;set;}=[];
    public Dictionary<string,Geometry> parts {get;set;}=new();
    internal Dictionary<string,int> Indices=new();
    internal Color4[] atlas=[];
    // One bit per bilinear sample origin. Only all-zero 2x2 footprints
    // can be skipped, including at the edge of a translucent outline.
    internal uint[] coverage=[];
    internal byte[] packed=[];
    internal static Rig Load(string outfit,bool deferCpu=false){
        byte[] Read(string name){
            var path=$"GPTRegent.Rig.{outfit}.{name}.gz";
            using var source=typeof(Rig).Assembly.GetManifestResourceStream(path) ?? throw new IOException(path);
            using var decoder=new System.IO.Compression.GZipStream(source,System.IO.Compression.CompressionMode.Decompress);
            using var output=new MemoryStream();
            decoder.CopyTo(output);
            return output.ToArray();
        }
        var rig=JsonSerializer.Deserialize<Rig>(Read("rig.json"))!;
        for(int i=0;i<rig.names.Length;i++)rig.Indices[rig.names[i]]=i;
        foreach(var mesh in rig.parts.Values)mesh.Prepare();
#if LORD_PACKED
        rig.packed=new byte[4];
#elif C1_LOCAL
        // Procedural instrument commands need a valid GPU buffer, but no body atlas.
        rig.packed=rig.lord?Read("atlas.rgba"):new byte[4];
#else
        rig.packed=Read("atlas.rgba");
#endif
        if(!deferCpu){rig.PrepareCpu();rig.packed=[];}
        return rig;
    }
    internal void PrepareCpu(){
        if(atlas.Length!=0)return;
        var png=packed;
        var rig=this;
        rig.atlas=new Color4[png.Length/4];
        rig.coverage=new uint[(rig.atlas.Length+31)/32];
        void Mark(int origin){
            if(origin>=0)rig.coverage[origin>>5]|=1u<<(origin&31);
        }
        for(int i=0;i<png.Length;i+=4){
            if(png[i+3]==0)continue;
            int texel=i/4;
            Mark(texel);Mark(texel-1);Mark(texel-2048);Mark(texel-2049);
            float a=png[i+3]/255f;
            rig.atlas[texel]=new(png[i]*a/255,png[i+1]*a/255,png[i+2]*a/255,a);
        }
    }
}

internal sealed class Canvas {
    internal RasterBatch? batch=null;
    readonly Rig rig;
    readonly Color4[] dest;
    readonly int[] seen;
    int slot;
    public readonly int W,H;
    public readonly V Origin;
    public readonly float Scale;
    public readonly byte[] Output;
    internal Canvas(Rig rig,int w=640,int h=712,float scale=.36f){
        this.rig=rig; W=w;H=h; Scale=scale;Origin=new(w*.51f,h-112*scale);
        dest=new Color4[w*h];seen=new int[w*h];Output=new byte[w*h*4];
    }
    Color4[]? previous;
    internal void SaveLayer(){
        if(batch!=null){batch.Layer(-1,0);return;}
        previous??=new Color4[dest.Length];
        Array.Copy(dest,previous,dest.Length);
    }
    internal void Cross(float t){
        if(batch!=null){batch.Layer(-2,t);return;}
        for(int j=0;j<dest.Length;j++)dest[j]=Color4.Lerp(previous![j],dest[j],t);
    }
    internal void Clear(){
        if(batch!=null)return;
        rig.PrepareCpu();
        Array.Clear(dest);
    }
    internal V Map(V p)=>new(Origin.X+Scale*p.X-.5f,Origin.Y-Scale*p.Y-.5f);
    internal void Render(Geometry g,float opacity,bool overlap=false,bool trim=false){
        ++slot;
        var tri=g.tri;
        var src=rig.atlas;
        var coverage=rig.coverage;
        for(int i=0;i<tri.Length;i+=3){
            int a=tri[i],b=tri[i+1],c=tri[i+2];
            var A=g.P[a];var B=g.P[b];var C=g.P[c];
            int x0=MaxI((int)Ceiling(Min(A.X,Min(B.X,C.X))),0),x1=MinI((int)Floor(Max(A.X,Max(B.X,C.X))),W-1);
            int y0=MaxI((int)Ceiling(Min(A.Y,Min(B.Y,C.Y))),0),y1=MinI((int)Floor(Max(A.Y,Max(B.Y,C.Y))),H-1);
            if(y1<y0||x1<x0)continue;
            var d=B-A;var e=C-A;
            float det=d.X*e.Y-d.Y*e.X;
            if(Abs(det)<1e-6f)continue;
            var uv=g.UV[a];var du=(g.UV[b]-uv)/det;var dv=(g.UV[c]-uv)/det;
            float mult=1/det;
            if(batch!=null){
                batch.Add(x0,x1,y0,y1,new(slot,opacity,(overlap?1:0)+(trim?2:0),mult),
                    new(A,d.X,d.Y),new(e,uv.X,uv.Y),new(du,dv.X,dv.Y));
                continue;
            }
            for(int y=y0;y<=y1;y++){
                float f=y-A.Y;
                for(int x=x0;x<=x1;x++){
                    float h=x-A.X,u=h*e.Y-f*e.X,v=d.X*f-d.Y*h;
                    if(u*mult<-.00001f||v*mult<-.00001f||(u+v)*mult>1.00001f)continue;
                    int p=y*W+x;if(seen[p]==slot)continue;
                    var texel=uv+u*du+v*dv;
                    int tx=(int)texel.X,ty=(int)texel.Y;
                    int idx=ty*2048+tx;
                    // Normal meshes own a covered destination pixel even if
                    // their first triangle sampled fully transparent texels.
                    if(!overlap)seen[p]=slot;
                    if((coverage[idx>>5]&(1u<<(idx&31)))==0)continue;
                    float fx=texel.X-tx,fy=texel.Y-ty;
                    var top=Color4.Lerp(src[idx],src[idx+1],fx);
                    var bottom=Color4.Lerp(src[idx+2048],src[idx+2049],fx);
                    var col=Color4.Lerp(top,bottom,fy)*opacity;
                    if(trim){
                        // The old tail is painted into the dress between two
                        // triangular folds on the v053 atlas. Expose the new
                        // plate beneath without modifying the original region.
                        var row=texel.Y-2715;
                        if(row is >296 and <467)
                            col*=Math.Clamp((texel.X-5-197+.526f*(row-314))*.58f+.65f,0,1);
                    }
                    if(overlap&&col.W>.025f)seen[p]=slot;
                    dest[p]=col+dest[p]*(1-col.W);
                }
            }
        }
    }
    static int MaxI(int a,int b)=>a>b?a:b;
    static int MinI(int a,int b)=>a<b?a:b;
    // Antialiased ribbons, beads and starlight share subpixel coverage at all sizes.
    internal void Line(V start,V end,float width,uint rgb,float opacity=1,bool glow=false){
        if(opacity<=0||width<=0)return;
        V a=Map(start),b=Map(end),d=b-a;
        float r=width*.5f*Scale,inv=1/Max(.00001f,d.LengthSquared());
        int x0=MaxI(0,(int)(Min(a.X,b.X)-r-1)),x1=MinI(W-1,(int)(Max(a.X,b.X)+r+1));
        int y0=MaxI(0,(int)(Min(a.Y,b.Y)-r-1)),y1=MinI(H-1,(int)(Max(a.Y,b.Y)+r+1));
        var col=new Color4((rgb>>16)&255,(rgb>>8)&255,rgb&255,255)*(Min(1,opacity)/255f);
        if(batch!=null){
            if(x0<=x1&&y0<=y1)batch.Add(x0,x1,y0,y1,new(0,r,glow?1:0,inv),new(a,d.X,d.Y),col,default);
            return;
        }
        for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
            V q=new V(x,y)-a;
            float l=(q-d*Math.Clamp(V.Dot(q,d)*inv,0,1)).Length();
            float t=glow?Max(0,1-l/r):Math.Clamp(r+.5f-l,0,1);
            if(t<=0)continue;
            var sample=col*(glow?t*t:t);
            int j=y*W+x;
            dest[j]=sample+dest[j]*(1-sample.W);
        }
    }
    internal void Dot(V p,float radius,uint color,float alpha=1,bool glow=false)=>Line(p,p,2*radius,color,alpha,glow);
    internal void Star(V p,float r,float angle,float a=1){
        if(r<.1f||a<=0)return;
        Dot(p,2.3f*r,0xffc257,.51f*a,true);
        for(int i=0;i<4;i++){
            V dir=new(Cos(angle+i*PI/2),Sin(angle+i*PI/2));
            float len=r*(i%2==0?1:.79f);
            for(int k=0;k<7;k++){
                float t=k/7f;
                Line(p+dir*(t*len),p+dir*((t+.145f)*len),r*(.05f+.52f*(1-t)*(1-t)),0xffcf70,a);
            }
            Line(p,p+dir*len*.63f,r*.106f,0xfffee8,a);
        }
        Dot(p,.25f*r,0xffffec,a);
    }
    internal byte[] Finish(){
        var output=System.Runtime.InteropServices.MemoryMarshal.Cast<byte,uint>(Output);
        for(int j=0;j<dest.Length;j++){
            Color4 c=dest[j];
            if(c.W<.00196f){output[j]=0;continue;}
            var a=Color4.Min(new Color4(255),c*(255/c.W)+new Color4(.5f));
            uint rgba=(byte)a.X|((uint)(byte)a.Y<<8)|((uint)(byte)a.Z<<16)|
                      ((uint)(byte)Min(255,c.W*255+.5f)<<24);
            output[j]=BitConverter.IsLittleEndian?rgba:System.Buffers.Binary.BinaryPrimitives.ReverseEndianness(rgba);
        }
        return Output;
    }
}

// GPU input. Keep the painter's order in every 8x8 tile, including both
// halves of a crossfade. All fields are copied before the rig reuses P.
internal sealed class RasterBatch {
    internal const int Tile=8,Stride=5,MaxCommands=98304,MaxIndices=524288;
    internal readonly int Columns,Rows;
    readonly List<int>[] tiles;
    internal Color4[] words=new Color4[Stride*16384];
    internal int[] indices=new int[131072];
    internal int Count {get;private set;}
    internal RasterBatch(int w,int h){
        Columns=(w+Tile-1)/Tile;Rows=(h+Tile-1)/Tile;
        tiles=Enumerable.Range(0,Columns*Rows).Select(_=>new List<int>()).ToArray();
    }
    internal void Begin(){
        Count=0;
        foreach(var tile in tiles)tile.Clear();
    }
    internal void Layer(int op,float t)=>Add(0,Columns*Tile-1,0,Rows*Tile-1,new(op,t,0,0),default,default,default);
    internal void Add(int x0,int x1,int y0,int y1,Color4 header,Color4 a,Color4 b,Color4 c){
        if(Count==MaxCommands)throw new InvalidOperationException("Actor command capacity");
        int i=Count++*Stride;
        if(i==words.Length)Array.Resize(ref words,Math.Min(i*2,MaxCommands*Stride));
        words[i]=header;words[i+1]=a;words[i+2]=b;words[i+3]=c;words[i+4]=new(x0,y0,x1,y1);
        for(int y=y0/Tile;y<=y1/Tile;y++)
            for(int x=x0/Tile;x<=x1/Tile;x++)tiles[y*Columns+x].Add(i);
    }
    internal int Pack(){
        int pos=tiles.Length+1;
        for(int i=0;i<tiles.Length;i++){
            var tile=tiles[i];
            int end=pos+tile.Count;
            if(end>MaxIndices)throw new InvalidOperationException("Actor tile capacity");
            if(end>indices.Length)Array.Resize(ref indices,Math.Min(end*2,MaxIndices));
            indices[i]=pos;
            tile.CopyTo(indices,pos);
            pos=end;
        }
        indices[tiles.Length]=pos;
        return pos;
    }
}
