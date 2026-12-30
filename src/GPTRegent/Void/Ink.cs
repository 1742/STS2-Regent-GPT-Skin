#if VOID_LORD
using Godot;
using BitOperations=System.Numerics.BitOperations;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    // The index and palette stay resident. Each independent Zstd block contains
    // flat frames or sparse spans, never a chain of dependent delta frames.
    private sealed class InkBook {
        internal readonly record struct Slot(int Block,int Start,int Length);
        private readonly (string Path,int Size)[] blocks;
        internal record Page(int Start,int End,Vector2 Offset,int Width,int Height,Slot[] At);
        private readonly Dictionary<string,Page> pages=new();
        internal static Stream Index()=>new MemoryStream(Godot.FileAccess.GetFileAsBytes("res://gpt_regent/ink/index.bin"),false);
        internal readonly ShaderMaterial flat=new(),soft=new();
        internal InkBook(){
            LivePlot.Warm();
            using var source=Index();
            using var r=new BinaryReader(source);
            if(!r.ReadBytes(4).AsSpan().SequenceEqual("INK3"u8))throw new InvalidDataException("Drawing format");
            using var im=Image.CreateFromData(256,1,false,Image.Format.Rgba8,r.ReadBytes(1024));
            var palette=ImageTexture.CreateFromImage(im);
            using var shader=typeof(BattleEffects).Assembly.GetManifestResourceStream("GPTRegent.Void.ink.gdshader")!;
            using var reader=new StreamReader(shader);
            flat.Shader=soft.Shader=new(){Code=reader.ReadToEnd()};
            foreach(var m in new[]{flat,soft})m.SetShaderParameter("palette",palette);
            soft.SetShaderParameter("feather",true);
            source.Position+=240*8; // INK3 legacy orbit. Targets now use the live tangent.
            int count=r.ReadInt32();
            for(int j=0;j<count;j++){
                string id=System.Text.Encoding.ASCII.GetString(r.ReadBytes(r.ReadInt32()));
                int first=r.ReadInt32(),last=r.ReadInt32();
                var page=new Page(first,last,new(r.ReadInt32(),r.ReadInt32()),r.ReadInt32(),r.ReadInt32(),new Slot[last-first+1]);
                for(int i=0;i<page.At.Length;i++)
                    page.At[i]=new(r.ReadInt32(),r.ReadInt32(),r.ReadInt32());
                bool live=LivePlot.Supports(id);
                if(page.At.Any(slot=>live ? slot!=new Slot(-1,0,0) : slot.Block<0||slot.Length<=0))
                    throw new InvalidDataException("Mismatched ink layout: "+id);
                pages.Add(id,page);
            }
            blocks=new (string,int)[r.ReadInt32()];
            for(int i=0;i<blocks.Length;i++)blocks[i]=($"res://gpt_regent/ink/{i}.zst",r.ReadInt32());
            if(source.Position!=source.Length)throw new InvalidDataException("Drawing index");
        }
        internal Page this[string name]=>pages[name];
        internal void Read(Slot frame,Span<byte> data){
            var block=blocks[frame.Block];
            var file=FrameCache.Open(block.Path,block.Size);
            file.Seek((ulong)frame.Start);
            var src=file.GetBuffer(frame.Length).AsSpan();
            if(src.Length!=frame.Length)throw new InvalidDataException("Drawing block");
            if(src.Length==data.Length){src.CopyTo(data);return;}
            data.Clear();
            int mask=(data.Length+127)/128,k=mask;
            for(int i=0;i<mask;i++){
                for(uint bits=src[i];bits!=0;bits&=bits-1){
                    int pos=i*128+BitOperations.TrailingZeroCount(bits)*16;
                    int n=Math.Min(16,data.Length-pos);
                    src.Slice(k,n).CopyTo(data.Slice(pos,n));
                    k+=n;
                }
            }
            if(k!=src.Length)throw new InvalidDataException("Drawing spans");
        }
    }
#if COMBAT_TEST
    // Compare the actual Godot decoder to the previous independent zlib frames.
    internal static void CheckInk(string reference){
        var book=new InkBook();
        using var old=File.OpenRead(reference);
        using var r=new BinaryReader(old);
        using var current=InkBook.Index();
        current.Position=4;
        byte[] header=new byte[1024+240*8+4];
        current.ReadExactly(header);
        if(!r.ReadBytes(header.Length).AsSpan().SequenceEqual(header))throw new InvalidDataException("Ink header");
        var frames=new List<(InkBook.Slot Slot,long At,int Size)>();
        for(int j=0;j<BitConverter.ToInt32(header,header.Length-4);j++){
            string id=System.Text.Encoding.ASCII.GetString(r.ReadBytes(r.ReadInt32()));
            var p=book[id];
            if(r.ReadInt32()!=p.Start||r.ReadInt32()!=p.End||r.ReadInt32()!=p.Offset.X||
                r.ReadInt32()!=p.Offset.Y||r.ReadInt32()!=p.Width||r.ReadInt32()!=p.Height)
                throw new InvalidDataException(id);
            foreach(var slot in p.At){
                int n=r.ReadInt32();
                if(slot.Block<0){
                    if(n!=0)throw new InvalidDataException("Unexpected raster for "+id);
                    continue;
                }
                frames.Add((slot,old.Position,p.Width*p.Height));
                old.Position+=n;
            }
        }
        if(old.Position!=old.Length)throw new InvalidDataException("Reference length");
        int max=frames.Max(f=>f.Size);
        var before=new byte[max];
        var after=new byte[max];
        foreach(bool jump in new[]{false,true}){
            FrameCache.Clear();
            var a=new List<ulong>();var b=new List<ulong>();
            foreach(var f in jump?frames.Where((_,i)=>i%5==0).Reverse():frames.AsEnumerable()){
                ulong start=Time.GetTicksUsec();
                old.Position=f.At;
                using(var stream=new System.IO.Compression.ZLibStream(old,System.IO.Compression.CompressionMode.Decompress,true))
                    stream.ReadExactly(before.AsSpan(0,f.Size));
                ulong split=Time.GetTicksUsec();
                book.Read(f.Slot,after.AsSpan(0,f.Size));
                ulong end=Time.GetTicksUsec();
                if(!before.AsSpan(0,f.Size).SequenceEqual(after.AsSpan(0,f.Size)))
                    throw new InvalidDataException("Ink pixels at "+f.At);
                a.Add(split-start);b.Add(end-split);
            }
            string Stats(List<ulong> values){
                values.Sort();
                return $"avg={values.Average(x=>(double)x):F0} p95={values[values.Count*95/100]} p99={values[values.Count*99/100]} max={values[^1]}";
            }
            GD.Print($"[test] ink jump={jump} n={a.Count} us original {Stats(a)} compact {Stats(b)}");
        }
        GD.Print("[test] ink passed ",frames.Count);
    }
#endif
    private sealed class Plate {
        readonly InkBook book;
        readonly Sprite2D sprite;
        byte[] data=[];
        ImageTexture? texture;
        Godot.Image? image;
        InkBook.Slot current;
        internal Plate(InkBook book,Node parent,string name,bool soft=true){
            this.book=book;
            sprite=new(){Name=name,Centered=false,Visible=false,Material=soft?book.soft:book.flat};
            parent.AddChild(sprite);
        }
        LivePlot? live;
        internal void Hide(){sprite.Hide();live?.Hide();}
        internal LivePlot Drawing=>live??=new LivePlot(sprite);
        static readonly string[] proofIds=["Proof0","Proof1","Proof2","Proof3","Proof4"];
        internal void ShowDraft(Draft sheet,int layer,Transform2D map,float opacity){
            // The baked arcade already has lighter pencil strokes than the vector pages.
            if(sheet==Draft.Arcade){Show(proofIds[layer],0,map,opacity*.76f);return;}
            opacity*=.62f;
            if(opacity<.003f){Hide();return;}
#if COMBAT_TEST
            using var timer=new InkTimer(proofIds[layer],0);
#endif
            sprite.Hide();
            Drawing.DraftLayer(sheet,layer,map,opacity);
        }
        internal void Show(string id,float frame,Transform2D map,float opacity){
            if(opacity<.003f){Hide();return;}
            var page=book[id];
            int f=Mathf.RoundToInt(frame);
            if(id is not ("Ellipse" or "Chladni" or "Lorenz"))f=Math.Clamp(f,page.Start,page.End);
#if COMBAT_TEST
            using var timer=new InkTimer(id,f);
#endif
            if(page.At[0].Block<0){
                sprite.Hide();
                Drawing.Render(id,f,map,opacity);
                return;
            }
            live?.Hide();
            var at=page.At[f-page.Start];
            bool resize=image==null||image.GetWidth()!=page.Width||image.GetHeight()!=page.Height;
            if(resize||at!=current){
                if(resize)data=new byte[page.Width*page.Height];
                book.Read(at,data);
                if(resize){
                    image?.Dispose();
                    image=Image.CreateFromData(page.Width,page.Height,false,Image.Format.R8,data);
                    texture=ImageTexture.CreateFromImage(image);
                    sprite.Texture=texture;
                }else{
                    image!.SetData(page.Width,page.Height,false,Image.Format.R8,data);
                    texture!.Update(image);
                }
                current=at;
            }
            sprite.Transform=map.TranslatedLocal(page.Offset);
            sprite.Modulate=new Color(1,1,1,opacity);sprite.Show();
        }
    }
}
#endif
