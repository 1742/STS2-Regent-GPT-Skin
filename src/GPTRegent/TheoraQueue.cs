#if THEORA_C
using Godot;
namespace GPTRegent;

// Native Theora updates an ImageTexture on the game thread. Keep the original
// frame clock authoritative across sparse JPEG inserts and loop boundaries.
internal sealed class FilmQueue : IDisposable {
    internal static bool SupportedPlatform => ClassDB.ClassExists("VideoStreamTheora");
    static bool failed;
    internal static bool Available => SupportedPlatform && !failed;
    internal bool Ready => Available && start!=null && loop!=null;
    readonly int[] encoded;
    readonly int repeat;
    VideoStreamPlayer? start,loop;
    int lap=-1;
#if COMBAT_TEST
    readonly List<double> timings=new();
#endif

    internal FilmQueue(bool lord,bool[] original){
        repeat=lord?Execution.LordLoop:54;
        encoded=new int[original.Length];
        int n=0;
        for(int i=0;i<encoded.Length;i++)encoded[i]=original[i]?-1:n++;
        try{
            start=Open(lord,"start",n);
            loop=Open(lord,"loop",repeat);
        }catch(Exception e){Disable(e);Dispose();}
    }

    static VideoStreamPlayer Open(bool lord,string part,int frames){
        var dir=Path.GetDirectoryName(typeof(FilmQueue).Assembly.Location)!;
        var path=Path.Combine(dir,(lord?"lord.":"astra.")+part+".ogv").Replace('\\','/');
        if(!File.Exists(path))throw new FileNotFoundException(path);
        var player=new VideoStreamPlayer{Visible=false,Expand=true,ProcessMode=Node.ProcessModeEnum.Always};
        try{
            player.Stream=new VideoStreamTheora{File=path};
            ((SceneTree)Engine.GetMainLoop()).Root.AddChild(player);
            if(Math.Abs(player.GetStreamLength()*24-frames)>.01)throw new IOException("Theora length "+path);
            Begin(player);
            return player;
        }catch{player.QueueFree();throw;}
    }
    static void Begin(VideoStreamPlayer p){
        p.Play();
        p.SetProcessInternal(false);
        // The first internal update has zero delta and presents frame zero.
        p.Notification((int)Node.NotificationInternalProcess);
        if(!p.IsPlaying() || p.GetVideoTexture()?.GetSize()!=new Vector2(1920,1080))
            throw new IOException("Theora startup");
    }
    static void Disable(Exception e){
        failed=true;
        GD.PushWarning("[GPTRegent] Theora disabled until restart: "+e);
    }
    public Texture2D? Frame(int index){
        try{
#if COMBAT_TEST
            long t=System.Diagnostics.Stopwatch.GetTimestamp();
#endif
            var p=start!;
            int frame;
            if(index<encoded.Length)frame=encoded[index];
            else{
                p=loop!;
                int cycle=Math.DivRem(index-encoded.Length,repeat,out frame);
                if(lap!=cycle){
                    if(lap>=0){p.Stop();Begin(p);}
                    lap=cycle;
                }
            }
            if(frame<0)throw new IOException("Expected contact frame");
            if(frame>0){
                double dt=p.GetProcessDeltaTime();
                double target=(frame+.5)/24;
                if(dt<=0 || target<=p.StreamPosition)throw new IOException("Theora frame clock");
                p.SetSpeedScale((float)((target-p.StreamPosition)/dt));
                p.Notification((int)Node.NotificationInternalProcess);
                if(!p.IsPlaying() || Math.Abs(p.StreamPosition-target)>.001)
                    throw new IOException("Theora frame "+frame);
            }
#if COMBAT_TEST
            timings.Add(System.Diagnostics.Stopwatch.GetElapsedTime(t).TotalMilliseconds);
#endif
            return p.GetVideoTexture();
        }catch(Exception e){Disable(e);return null;}
    }
    public void Dispose(){
#if COMBAT_TEST
        if(timings.Count>0){
            timings.Sort();
            GD.Print($"[test] Theora calls={timings.Count} p95_ms={timings[(int)(timings.Count*.95)]:F2} max_ms={timings[^1]:F2}");
        }
#endif
        if(GodotObject.IsInstanceValid(start))start!.QueueFree();
        if(GodotObject.IsInstanceValid(loop))loop!.QueueFree();
        start=loop=null;
    }
}
#endif
