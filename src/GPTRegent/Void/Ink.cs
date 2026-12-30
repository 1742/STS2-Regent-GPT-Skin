#if VOID_LORD
using Godot;
using System.IO.Compression;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    // One-byte coverage + pigment. Read only the requested frame directly from
    // the assembly stream. No full-screen RGBA copies or sequence cache.
    private sealed class InkBook {
        internal record Page(int Start,int End,Vector2 Offset,int Width,int Height,long[] At);
        private readonly Dictionary<string,Page> pages=new();
        private readonly Stream source=typeof(BattleEffects).Assembly.GetManifestResourceStream("GPTRegent.Void.ink.bin")!;
        private readonly Vector2[] orbit=new Vector2[240];
        internal readonly ShaderMaterial flat=new(),soft=new();
        internal InkBook(){
            using var r=new BinaryReader(source,System.Text.Encoding.UTF8,true);
            using var im=Image.CreateFromData(256,1,false,Image.Format.Rgba8,r.ReadBytes(1024));
            var palette=ImageTexture.CreateFromImage(im);
            using var shader=typeof(BattleEffects).Assembly.GetManifestResourceStream("GPTRegent.Void.ink.gdshader")!;
            using var reader=new StreamReader(shader);
            flat.Shader=soft.Shader=new(){Code=reader.ReadToEnd()};
            foreach(var m in new[]{flat,soft})m.SetShaderParameter("palette",palette);
            soft.SetShaderParameter("feather",true);
            for(int i=0;i<orbit.Length;i++)orbit[i]=new(r.ReadSingle(),r.ReadSingle());
            int count=r.ReadInt32();
            for(int j=0;j<count;j++){
                string id=System.Text.Encoding.ASCII.GetString(r.ReadBytes(r.ReadInt32()));
                int first=r.ReadInt32(),last=r.ReadInt32();
                var page=new Page(first,last,new(r.ReadInt32(),r.ReadInt32()),r.ReadInt32(),r.ReadInt32(),new long[last-first+1]);
                for(int i=0;i<page.At.Length;i++){
                    int n=r.ReadInt32();
                    page.At[i]=source.Position;
                    source.Position+=n;
                }
                pages.Add(id,page);
            }
            if(source.Position!=source.Length)throw new InvalidDataException("Drawing index");
        }
        internal Page this[string name]=>pages[name];
        internal (Vector2,Vector2) Head(int frame){
            int k=Math.Clamp(frame-17,0,119)*2;
            return (orbit[k],orbit[k+1]);
        }
        internal void Read(long position,byte[] data){
            source.Position=position;
            using var z=new ZLibStream(source,CompressionMode.Decompress,true);
            z.ReadExactly(data);
        }
    }
    private sealed class Plate {
        readonly InkBook book;
        readonly Sprite2D sprite;
        byte[] data=[];
        ImageTexture? texture;
        Godot.Image? image;
        long current=-1;
        internal Plate(InkBook book,Node parent,string name,bool soft=true){
            this.book=book;
            sprite=new(){Name=name,Centered=false,Visible=false,Material=soft?book.soft:book.flat};
            parent.AddChild(sprite);
        }
        internal void Hide()=>sprite.Hide();
        internal void Show(string id,float frame,Transform2D map,float opacity){
            if(opacity<.003f){Hide();return;}
            var page=book[id];
            int index=Math.Clamp(Mathf.RoundToInt(frame),page.Start,page.End)-page.Start;
            long at=page.At[index];
            if(at!=current){
                bool resize=image==null||image.GetWidth()!=page.Width||image.GetHeight()!=page.Height;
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
