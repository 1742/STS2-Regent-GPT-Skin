using Godot;
using FileAccess=Godot.FileAccess;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    // All callers run on the scene thread. A frame owns immutable metadata,
    // while the cache owns the C# reference to its optional GPU texture.
    private sealed class FrameData(string bank,int position,int total,int w,int h,
                                   Vector2 offset,float scale,float angle)
    {
        public readonly Vector2 Offset=offset;
        public readonly float Scale=scale, Angle=angle;
        public readonly int Bytes=checked(w*h);
        public ImageTexture Texture=>FrameCache.Get(this);
        internal LinkedListNode<FrameData>? Node;
        internal ImageTexture? Cached;
        internal ImageTexture Upload(){
            var file=FrameCache.Open(bank,total);
            file.Seek((ulong)position);
            var pixels=file.GetBuffer(Bytes);
            if(pixels.Length!=Bytes)throw new IOException(bank);
            using var image=Image.CreateFromData(w,h,false,Image.Format.BptcRgba,pixels);
            return ImageTexture.CreateFromImage(image);
        }
    }

#if COMBAT_TEST
    internal static async Task CheckStorage(SceneTree tree){
        int total=0;
        foreach(string group in "pulse breath landing mass rain seven blade meteor lunar lance star hammer rift dot caster".Split(' ')){
#if C1_LOCAL
            if(group=="caster")continue;
#endif
            var frames=ReadFrames(group,group=="caster"?"res://gpt_regent/alternate/":"res://gpt_regent/");
            foreach(var entry in frames.Values){
                var tex=entry.Texture;
                if(tex.GetWidth()*tex.GetHeight()!=entry.Bytes || tex!=entry.Texture)
                    throw new IOException("FX texture mismatch "+group);
                if(++total%32==0)await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
            }
        }
#if LORD_PACKED
        const int expected=2738-2*12;
#elif C1_LOCAL
        const int expected=2738-12;
#else
        const int expected=2738;
#endif
        if(total!=expected)throw new IOException("Frame count "+total);
        GD.Print("[test] storage verified ",total);
        FrameCache.Clear();
    }
#endif
    private static class FrameCache
    {
        // The file handles keep one decompressed group each. Access is always serial.
#if GPU_FX_CACHE
        // Shared across actors. Retain more of the working set when several
        // effects overlap. Banks and textures are still opened only on demand.
        private const int MaxBanks=12;
        private const int Budget=96*1024*1024;
#else
        private const int MaxBanks=6;
        private const int Budget=64*1024*1024;
#endif
        private static readonly LinkedList<(string Name,FileAccess File)> banks=new();
        private static readonly LinkedList<FrameData> textures=new();
        private static int used;
#if COMBAT_TEST
        private static int peak,uploads,hits,opens,evictions;
        private static readonly List<ulong> elapsed=new();
        internal static void Report(){
            var values=elapsed.Order().ToArray();
            ulong Percent(double fraction)=>values.Length==0?0:values[(int)((values.Length-1)*fraction)];
            GD.Print($"[storage] cached={used} peak={peak} uploads={uploads} hits={hits} groups={opens} evictions={evictions} p95us={Percent(.95)} p99us={Percent(.99)} maxus={Percent(1)}");
        }
#endif
        internal static FileAccess Open(string path,int total){
            for(var n=banks.First;n!=null;n=n.Next){
                if(n.Value.Name!=path)continue;
                banks.Remove(n);banks.AddFirst(n);
                return n.Value.File;
            }
            if(banks.Count>=MaxBanks){
                banks.Last!.Value.File.Dispose();banks.RemoveLast();
            }
            var handle=FileAccess.OpenCompressed(path,FileAccess.ModeFlags.Read,FileAccess.CompressionMode.Zstd);
            if(handle==null || handle.GetLength()!=(ulong)total){
                handle?.Dispose();throw new IOException("Invalid FX group "+path);
            }
            banks.AddFirst((path,handle));
#if COMBAT_TEST
            opens++;
#endif
            return handle;
        }
        internal static ImageTexture Get(FrameData f){
            if(f.Node is {} n){
                if(textures.First!=n){textures.Remove(n);textures.AddFirst(n);}
#if COMBAT_TEST
                hits++;
#endif
                return f.Cached!;
            }
#if COMBAT_TEST
            ulong start=Time.GetTicksUsec();
#endif
            while(used+f.Bytes>Budget && textures.Count>0)Drop();
            var tex=f.Upload();
            f.Cached=tex;f.Node=textures.AddFirst(f);used+=f.Bytes;
#if COMBAT_TEST
            peak=Math.Max(peak,used);uploads++;elapsed.Add(Time.GetTicksUsec()-start);
#endif
            return tex;
        }
        private static void Drop(){
            var f=textures.Last!.Value;
            textures.RemoveLast();f.Node=null;used-=f.Bytes;
            // Sprite2D retains its own native reference while it displays this image.
            f.Cached!.Dispose();f.Cached=null;
#if COMBAT_TEST
            evictions++;
#endif
        }
        internal static void Clear(){
#if COMBAT_TEST
            Report();
#endif
            while(textures.Count!=0)Drop();
            foreach(var entry in banks)entry.File.Dispose();
            banks.Clear();
#if COMBAT_TEST
            GD.Print($"[storage] released bytes={used} banks={banks.Count}");
            peak=uploads=hits=opens=evictions=0;elapsed.Clear();
#endif
        }
    }
}
