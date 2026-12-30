using Godot;
using System.Diagnostics;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    static readonly List<string> inkStats=["frame,us,alloc,draws,triangles,cpu,gpu,clips"];
    static long inkTicks,inkBytes;
    static int triangles;
    static string clips="";
    readonly struct InkTimer : IDisposable {
        readonly long ticks,bytes;
        public InkTimer(string id,int f){
            clips+=" "+id+":"+f;
            bytes=GC.GetAllocatedBytesForCurrentThread();
            ticks=Stopwatch.GetTimestamp();
        }
        public void Dispose(){
            inkTicks+=Stopwatch.GetTimestamp()-ticks;
            inkBytes+=GC.GetAllocatedBytesForCurrentThread()-bytes;
        }
    }
    internal static void InkSample(int frame,Rid viewport){
        if(frame==0)RenderingServer.ViewportSetMeasureRenderTime(viewport,true);
        double cpu=RenderingServer.ViewportGetMeasuredRenderTimeCpu(viewport);
        double gpu=RenderingServer.ViewportGetMeasuredRenderTimeGpu(viewport);
        var calls=Performance.GetMonitor(Performance.Monitor.RenderTotalDrawCallsInFrame);
        inkStats.Add(FormattableString.Invariant($"{frame},{inkTicks*1000000/Stopwatch.Frequency},{inkBytes},{calls},{triangles},{cpu:F4},{gpu:F4},{clips}"));
        inkTicks=inkBytes=triangles=0;
        clips="";
    }
    internal static void InkReport(string path){
        File.WriteAllLines(Path.Combine(path,"ink.csv"),inkStats);
        GD.Print("[test] warm ms ",LivePlot.WarmMs);
    }
}
