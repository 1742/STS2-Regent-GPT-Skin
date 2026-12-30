using Godot;
using System.Diagnostics;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    internal static void CheckShapeBags()=>VoidScene.CheckBags();
    private sealed partial class VoidScene {
        internal static void CheckBags(){
            var rng=new Random(203);
            foreach(var start in new[]{Shape.Circle,Shape.Chord,Shape.Chladni,Shape.Mobius,Shape.Inverse,Shape.Bezier}){
                var setup=new ShapeBag(Shape.Ellipse,Shape.Newton,Shape.Vortex);
                if(setup.Take(rng,start)!=(start==Shape.Chladni?Shape.Vortex:Shape.Ellipse))
                    throw new Exception("Transition priority "+start);
            }
            var groups=new[]{
                new[]{Shape.Ellipse,Shape.Newton,Shape.Vortex},
                new[]{Shape.Mobius,Shape.Inverse,Shape.Bezier},
                new[]{Shape.Envelope,Shape.Potential,Shape.Norm},
                new[]{Shape.Basis,Shape.Symmetry,Shape.Disk}
            };
            foreach(var pool in groups){
                var bag=new ShapeBag(pool.ToArray());
                Shape? previous=null;
                var openings=new HashSet<Shape>();
                for(int round=0;round<500;round++){
                    var cycle=new HashSet<Shape>();
                    for(int i=0;i<pool.Length;i++){
                        var item=bag.Take(rng,round%2==0?null:(Shape)rng.Next((int)Shape.Disk+1));
                        if(item==previous||!cycle.Add(item)||!pool.Contains(item))throw new Exception("Bad draw "+item);
                        if(i==0)openings.Add(item);
                        previous=item;
                    }
                }
                if(openings.Count!=pool.Length)throw new Exception("Missing random openings");
            }
            GD.Print("[test] 2000 shape cycles and 6 transition priorities passed");
        }
    }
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
