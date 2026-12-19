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
    internal static Rig Load(string outfit){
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
        var png=Read("atlas.rgba");
        rig.atlas=new Color4[png.Length/4];
        for(int i=0;i<png.Length;i+=4){
            float a=png[i+3]/255f;
            rig.atlas[i/4]=new(png[i]*a/255,png[i+1]*a/255,png[i+2]*a/255,a);
        }
        return rig;
    }
}

internal sealed class Canvas {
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
        previous??=new Color4[dest.Length];
        Array.Copy(dest,previous,dest.Length);
    }
    internal void Cross(float t){
        for(int j=0;j<dest.Length;j++)dest[j]=Color4.Lerp(previous![j],dest[j],t);
    }
    internal void Clear()=>Array.Clear(dest);
    internal V Map(V p)=>new(Origin.X+Scale*p.X-.5f,Origin.Y-Scale*p.Y-.5f);
    internal void Render(Geometry g,float opacity,bool overlap=false,bool trim=false){
        ++slot;
        var tri=g.tri;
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
            for(int y=y0;y<=y1;y++){
                float f=y-A.Y;
                for(int x=x0;x<=x1;x++){
                    float h=x-A.X,u=h*e.Y-f*e.X,v=d.X*f-d.Y*h;
                    if(u*mult<-.00001f||v*mult<-.00001f||(u+v)*mult>1.00001f)continue;
                    int p=y*W+x;if(seen[p]==slot)continue;
                    var texel=uv+u*du+v*dv;
                    int tx=(int)texel.X,ty=(int)texel.Y;
                    int idx=ty*2048+tx;
                    float fx=texel.X-tx,fy=texel.Y-ty;
                    var src=rig.atlas;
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
                    if(!overlap||col.W>.025f)seen[p]=slot;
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
        var output=Output;
        for(int j=0;j<dest.Length;j++){
            Color4 c=dest[j];int i=4*j;
            if(c.W<.00196f){output[i]=output[i+1]=output[i+2]=output[i+3]=0;continue;}
            var a=Color4.Min(new Color4(255),c*(255/c.W)+new Color4(.5f));
            output[i]=(byte)a.X;output[i+1]=(byte)a.Y;output[i+2]=(byte)a.Z;
            output[i+3]=(byte)Min(255,c.W*255+.5f);
        }
        return output;
    }
}
