#if !THEORA_C
using System.Collections.Concurrent;
using System.Runtime.InteropServices;
using Godot;

namespace GPTRegent;

// Decode sequentially off the game thread. Keep absolute frame numbers in the
// queue even when the video repeats, so delayed renders never rewind the UI.
internal sealed class FilmQueue : IDisposable {
#if DAV1D_B
    const string Codec="AV1",Extension="ivf";
#else
    const string Codec="H.264",Extension="mp4";
#endif
    // Keep the saved outfit/film choice intact. Retry only after a restart.
    private static Exception? decoderFailure;
    internal static bool SupportedPlatform => OperatingSystem.IsWindows() &&
        RuntimeInformation.ProcessArchitecture==Architecture.X64;
    internal static bool Available => SupportedPlatform && Volatile.Read(ref decoderFailure)==null;
    // Both films can start with stills. Require actual decoded video before
    // replacing combat effects, without waiting on the game thread.
    internal bool Ready => ready.Count>0 && Available;
    private void Disable(Exception error){
        if(!stop.IsCancellationRequested && Interlocked.CompareExchange(ref decoderFailure,error,null)==null)
            GD.PushWarning($"[GPTRegent] Finishers disabled until restart. {Codec}: "+error);
    }
    private readonly BlockingCollection<byte[]> free=new(7);
    private readonly BlockingCollection<(int Index,byte[] Data)> ready=new(7);
    private readonly CancellationTokenSource stop=new();
    private readonly string name;
    private readonly int intro,repeat;
    private Exception? failure;
    private int disposed;
    private readonly bool[] original;
    internal FilmQueue(bool lord,bool[] original){
        this.original=original;
        name=lord?"lord":"astra";
        intro=lord?Execution.LordIntro:240;
        repeat=lord?Execution.LordLoop:54;
        var thread=new Thread(Produce){Name="GPTRegent "+Codec,IsBackground=true};
        thread.Start();
    }
    private void Produce(){
        try{
            var token=stop.Token;
            for(int i=0;i<7;i++)free.Add(GC.AllocateUninitializedArray<byte>(H264Reader.Bytes),token);
            int index=0;
            while(!token.IsCancellationRequested){
                var section=index==0?"start":"loop";
                int count=index==0?intro:repeat;
                var path=$"GPTRegent.Execution.{name}.{section}.{Extension}";
                using var stream=typeof(FilmQueue).Assembly.GetManifestResourceStream(path)??throw new IOException(path);
#if FFMPEG_A || DAV1D_B
                using var decoder=new PlanarReader(stream);
#else
                using var decoder=new H264Reader(stream);
#endif
                int encoded=0;
                for(int i=0;i<count;i++){
                    if(index<intro && original[index]){index++;continue;}
                    var slot=free.Take(token);
                    decoder.Read(encoded++,slot);
                    ready.Add((index++,slot),token);
                }
            }
        }catch(OperationCanceledException) when(stop.IsCancellationRequested){}
        catch(Exception e){failure=e;Disable(e);}
        finally{ready.CompleteAdding();}
    }
    public Image? Frame(int index){
        try{
            while(ready.TryTake(out var next,1500)){
                try{
                    if(next.Index<index)continue;
                    if(next.Index!=index)throw new IOException("Non-monotonic film index");
                    return Image.CreateFromData(1920,1080,false,Image.Format.Rgba8,next.Data);
                }finally{free.Add(next.Data);}
            }
            throw failure??new TimeoutException(Codec+" frame "+index);
        }catch(Exception e){
            Disable(e);
            return null;
        }
    }
    public void Dispose(){
        if(Interlocked.Exchange(ref disposed,1)==0)stop.Cancel();
    }
}
#endif
