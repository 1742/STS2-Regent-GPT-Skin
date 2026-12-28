#if WARDROBE
using System.IO.Compression;
using Godot;

namespace GPTRegent;

// All pixel processing happens in the build with the same Godot Image operations.
// Only read the requested RGBA8 mip chain. Neither streams nor Godot wrappers
// are retained after upload.
internal static class WardrobeAtlas
{
    private const string Resource="GPTRegent.Wardrobe.bin";
    private record Entry(int Width, int Height, int Raw, int Packed, long Offset);
    private static readonly Dictionary<string,Entry> Index = new();
    private static Stream Open() => typeof(WardrobeAtlas).Assembly.GetManifestResourceStream(Resource)
        ?? throw new IOException(Resource);
    static WardrobeAtlas(){
        using var stream=Open();
        using var reader=new BinaryReader(stream);
        int count=reader.ReadInt32();
        if(count!=120)throw new InvalidDataException("Wardrobe entries");
        for(int i=0;i<count;i++){
            var key=reader.ReadString();
            var row=new Entry(reader.ReadInt32(),reader.ReadInt32(),reader.ReadInt32(),reader.ReadInt32(),stream.Position);
            if(row.Raw<1 || row.Raw>16*1024*1024 || row.Packed<=0 || stream.Length-row.Offset<row.Packed)
                throw new InvalidDataException(key);
            Index.Add(key,row);
            stream.Position+=row.Packed;
        }
    }
    internal static bool Has(string key)=>Index.ContainsKey(key);
    // These uploads run on the game thread. Image.CreateFromData copies the
    // bytes synchronously. Keep one exact-sized buffer per repeated clip size,
    // never one per frame. Do not retain the large, one-shot Astra buffers.
    private static readonly Dictionary<int,byte[]> Scratch=new();
    private static byte[] Buffer(string key,int length){
        if(key.StartsWith("Lguard",StringComparison.Ordinal)||
           key.StartsWith("Lhand",StringComparison.Ordinal)||
           key.StartsWith("Lpower",StringComparison.Ordinal)){
            if(!Scratch.TryGetValue(length,out var bytes))
                Scratch.Add(length,bytes=GC.AllocateUninitializedArray<byte>(length));
            return bytes;
        }
        return GC.AllocateUninitializedArray<byte>(length);
    }
    internal static ImageTexture Texture(string key){
        var row=Index[key];
        using var stream=Open();
        stream.Position=row.Offset;
        using var zip=new ZLibStream(stream,CompressionMode.Decompress);
        var pixels=Buffer(key,row.Raw);
        zip.ReadExactly(pixels);
        if(zip.ReadByte()!=-1)throw new InvalidDataException(key);
        using var im=Image.CreateFromData(row.Width,row.Height,true,Image.Format.Rgba8,pixels);
        return ImageTexture.CreateFromImage(im);
    }
}
#endif
