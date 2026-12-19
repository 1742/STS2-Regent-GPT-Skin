using System.Runtime.InteropServices;
using System.Runtime.Intrinsics;
using System.Runtime.Intrinsics.X86;
namespace GPTRegent;

// Windows x64 Media Foundation. All native objects stay on one MTA decoder thread.
internal sealed unsafe class H264Reader : IDisposable {
    [DllImport("mfplat.dll")] static extern int MFStartup(int version,int flags);
    [DllImport("mfplat.dll")] static extern int MFShutdown();
    [DllImport("mfplat.dll")] static extern int MFCreateMFByteStreamOnStream(nint stream,out nint bytes);
    [DllImport("mfplat.dll")] static extern int MFCreateMediaType(out nint mediaType);
    [DllImport("mfreadwrite.dll")] static extern int MFCreateSourceReaderFromByteStream(nint bytes,nint attributes,out nint reader);
    [DllImport("shlwapi.dll")] static extern nint SHCreateMemStream(byte* src,uint size);
    [DllImport("ole32.dll")] static extern int CoInitializeEx(nint reserved,uint model);
    [DllImport("ole32.dll")] static extern void CoUninitialize();
    static void Check(int hr){if(hr<0)Marshal.ThrowExceptionForHR(hr);}
    static nint Method(nint p,int index)=> (*(nint**)p)[index];
    static void Release(ref nint p){if(p!=0){Marshal.Release(p);p=0;}}
    const uint Video=0xfffffffc;
    const int W=1920,H=1080;
    public const int Bytes=W*H*4;
    nint source,stream,reader;
    bool com,mf; long origin;
    public H264Reader(Stream input){
        try{
            Check(CoInitializeEx(0,0));com=true;
            Check(MFStartup(0x20070,0));mf=true;
            uint size=checked((uint)input.Length);
            if(input is UnmanagedMemoryStream mapped)source=SHCreateMemStream(mapped.PositionPointer,size);
            else{
                byte[] data=new byte[size];input.ReadExactly(data);
                fixed(byte* ptr=data)source=SHCreateMemStream(ptr,size);
            }
            if(source==0)throw new IOException("MP4 stream");
            Check(MFCreateMFByteStreamOnStream(source,out stream));
            Check(MFCreateSourceReaderFromByteStream(stream,0,out reader));
            Check(MFCreateMediaType(out var type));
            try{
                var set=(delegate* unmanaged[Stdcall]<nint,Guid*,Guid*,int>)Method(type,24); // IMFAttributes.SetGUID
                Guid key=new("48eba18e-f8c9-4687-bf11-0a74c9f96a8f"),value=new("73646976-0000-0010-8000-00aa00389b71");
                Check(set(type,&key,&value));
                key=new("f7e34c9a-42e8-4714-b74b-cb29d72c35e5");value=new("3231564e-0000-0010-8000-00aa00389b71");
                Check(set(type,&key,&value)); // NV12
                var select=(delegate* unmanaged[Stdcall]<nint,uint,nint,nint,int>)Method(reader,7);
                Check(select(reader,Video,0,type));
            }finally{Release(ref type);}
        }catch{Dispose();throw;}
    }
    public void Dispose(){
        Release(ref reader);Release(ref stream);Release(ref source);
        if(mf){MFShutdown();mf=false;}
        if(com){CoUninitialize();com=false;}
    }
    public void Read(int frame,byte[] rgba){
        if(rgba.Length!=Bytes)throw new ArgumentException(nameof(rgba));
        nint sample=0,buffer=0;
        try{
            var read=(delegate* unmanaged[Stdcall]<nint,uint,uint,uint*,uint*,long*,nint*,int>)Method(reader,9);
            long pts=0;
            for(int retry=0;retry<10 && sample==0;retry++){
                uint flags=0;
                Check(read(reader,Video,0,null,&flags,&pts,&sample));
                if((flags&3)!=0)throw new IOException($"MP4 frame {frame}, flags {flags}");
            }
            if(frame==0)origin=pts;
            if(sample==0||Math.Abs(pts-origin-frame*10000000L/24)>10000)throw new IOException($"Expected frame {frame}, got {pts}");
            Check(((delegate* unmanaged[Stdcall]<nint,nint*,int>)Method(sample,41))(sample,&buffer)); // IMFSample.ConvertToContiguousBuffer
            byte* pixels=null;uint length=0;
            Check(((delegate* unmanaged[Stdcall]<nint,byte**,uint*,uint*,int>)Method(buffer,3))(buffer,&pixels,null,&length));
            try{
                if(length!=W*H*3/2 && length!=W*1088*3/2)throw new IOException($"Unexpected NV12 size: {length}");
                fixed(byte* dst=rgba)Convert(pixels,pixels+length/3*2,dst);
            }finally{Check(((delegate* unmanaged[Stdcall]<nint,int>)Method(buffer,4))(buffer));}
        }finally{Release(ref buffer);Release(ref sample);}
    }
    // Limited range BT.709. An eight-pixel group always starts on a UV pair.
    static void Convert(byte* y,byte* chroma,byte* dst){
        static Vector256<int> Clip(Vector256<int> n)=>Vector256.Clamp(n>>8,Vector256<int>.Zero,Vector256.Create(255));
        static byte Byte(int n)=>(byte)Math.Clamp(n>>8,0,255);
        var us=Vector128.Create((byte)0,0,2,2,4,4,6,6,0,0,0,0,0,0,0,0);
        var vs=us+Vector128.Create((byte)1);
        for(int row=0;row<H;row++){
            byte* uv=chroma+row/2*W;
            if(Avx2.IsSupported){
                for(int x=0;x<W;x+=8,y+=8,dst+=32){
                    var p=Vector128.CreateScalar(*(ulong*)(uv+x)).AsByte();
                    var u=Avx2.ConvertToVector256Int32(Ssse3.Shuffle(p,us))-Vector256.Create(128);
                    var v=Avx2.ConvertToVector256Int32(Ssse3.Shuffle(p,vs))-Vector256.Create(128);
                    var l=(Avx2.ConvertToVector256Int32(y)-Vector256.Create(16))*298+Vector256.Create(128);
                    var c=Clip(l+v*459)|(Clip(l-u*55-v*136)<<8)|(Clip(l+u*541)<<16)|Vector256.Create(-16777216);
                    c.Store((int*)dst);
                }
            }else for(int x=0;x<W;x++,y++,dst+=4){
                int l=(*y-16)*298+128,u=uv[x&~1]-128,v=uv[x|1]-128;
                dst[0]=Byte(l+459*v);dst[1]=Byte(l-55*u-136*v);dst[2]=Byte(l+541*u);dst[3]=255;
            }
        }
    }
}
