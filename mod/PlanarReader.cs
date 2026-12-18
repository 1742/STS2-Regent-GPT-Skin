#if FFMPEG_A || DAV1D_B
using System.Runtime.InteropServices;
using System.Runtime.Intrinsics;
using System.Runtime.Intrinsics.X86;

namespace GPTRegent;

internal sealed unsafe class PlanarReader : IDisposable {
    const string Library="GPTRegentVideo";
    const DllImportSearchPath Search=DllImportSearchPath.AssemblyDirectory |
        DllImportSearchPath.UseDllDirectoryForDependencies | DllImportSearchPath.System32;
    const int Width=1920, Height=1080;
    [StructLayout(LayoutKind.Sequential)]
    struct Planes {
        public byte* Y, U, V;
        public int Sy, Su, Sv;
    }
    [DllImport(Library),DefaultDllImportSearchPaths(Search)]
    static extern int film_open(byte* data,int size,out nint reader);
    [DllImport(Library),DefaultDllImportSearchPaths(Search)]
    static extern int film_read(nint reader,int index,out Planes frame);
    [DllImport(Library),DefaultDllImportSearchPaths(Search)]
    static extern void film_close(nint reader);

    nint reader;
    // FilmQueue owns the manifest stream and disposes it after the reader.
    public PlanarReader(Stream input){
        if(input is not UnmanagedMemoryStream stream)throw new IOException("Expected mapped video");
        int error=film_open(stream.PositionPointer,checked((int)(stream.Length-stream.Position)),out reader);
        if(error<0){
            Dispose();
            throw new IOException($"Video open: {error}");
        }
    }
    public void Dispose(){
        if(reader!=0){film_close(reader);reader=0;}
    }

    public void Read(int frame,byte[] rgba){
        if(rgba.Length!=Width*Height*4)throw new ArgumentException(nameof(rgba));
        ObjectDisposedException.ThrowIf(reader==0,this);
        int error=film_read(reader,frame,out var p);
        if(error<0)throw new IOException($"Video frame {frame}: {error}");
        fixed(byte* dst=rgba){
            for(int row=0;row<Height;row+=2){
                byte* y=p.Y+row*p.Sy,u=p.U+row/2*p.Su,v=p.V+row/2*p.Sv;
                byte* target=dst+row*Width*4;
                if(Avx2.IsSupported){
                    // Same limited-range BT.709 rounding as H264Reader. Reuse chroma
                    // for both scanlines without an intermediate NV12 copy.
                    for(int x=0;x<Width;x+=8){
                        var a=Chroma(u+x/2);
                        var b=Chroma(v+x/2);
                        var red=b*459;
                        var green=a*55+b*136;
                        var blue=a*541;
                        Store(y+x,target+x*4,red,green,blue);
                        Store(y+p.Sy+x,target+(Width+x)*4,red,green,blue);
                    }
                }else{
                    for(int line=0;line<2;line++,y+=p.Sy)
                        for(int x=0;x<Width;x++,target+=4){
                            int l=(y[x]-16)*298+128,a=u[x/2]-128,b=v[x/2]-128;
                            target[0]=Byte(l+459*b);
                            target[1]=Byte(l-55*a-136*b);
                            target[2]=Byte(l+541*a);
                            target[3]=255;
                        }
                }
            }
        }
    }
    static byte Byte(int n)=>(byte)Math.Clamp(n>>8,0,255);
    static Vector256<int> Chroma(byte* src){
        var p=Vector128.CreateScalar(*(uint*)src).AsByte();
        return Avx2.ConvertToVector256Int32(Sse2.UnpackLow(p,p))-Vector256.Create(128);
    }
    static Vector256<int> Clip(Vector256<int> n)=>Vector256.Clamp(n>>8,Vector256<int>.Zero,Vector256.Create(255));
    static void Store(byte* y,byte* dst,Vector256<int> red,Vector256<int> green,Vector256<int> blue){
        var l=(Avx2.ConvertToVector256Int32(y)-Vector256.Create(16))*298+Vector256.Create(128);
        var c=Clip(l+red)|(Clip(l-green)<<8)|(Clip(l+blue)<<16)|Vector256.Create(-16777216);
        c.Store((int*)dst);
    }
}
#endif
