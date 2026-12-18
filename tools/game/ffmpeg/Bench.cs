using GPTRegent;
using System.Diagnostics;
using System.Reflection;
using System.Globalization;

CultureInfo.CurrentCulture=CultureInfo.InvariantCulture;
string mode=args.Single();
if(mode is not ("mf" or "ff" or "av1" or "check"))throw new ArgumentException(mode);
using var proc=Process.GetCurrentProcess();
var buffers=Enumerable.Range(0,7).Select(i=>new byte[H264Reader.Bytes]).ToArray();
var times=new List<double>(839);
var cpu=proc.TotalProcessorTime;
foreach(var (name,count) in new[]{("astra.start",207),("astra.loop",54),("lord.start",410),("lord.loop",168)}){
    Stream Open()=>Assembly.GetExecutingAssembly().GetManifestResourceStream(name+(mode=="av1"?".ivf":".mp4"))!;
    var clock=Stopwatch.StartNew();
    using var s1=Open();
    using var s2=Open();
    using var mf=mode is "ff" or "av1"?null:new H264Reader(s1);
    using var ff=mode=="mf"?null:new PlanarReader(s2);
    int differences=0;
    double first=0;
    for(int i=0;i<count;i++){
        long start=Stopwatch.GetTimestamp();
        var slot=buffers[i%7];
        mf?.Read(i,slot);
        ff?.Read(i,mode=="check"?buffers[(i+1)%7]:slot);
        times.Add(Stopwatch.GetElapsedTime(start).TotalMilliseconds);
        if(i==0)first=clock.Elapsed.TotalMilliseconds;
        if(mode=="check"&&!slot.AsSpan().SequenceEqual(buffers[(i+1)%7]))differences++;
    }
    var check=mode=="check"?$" differences={differences}":"";
    Console.WriteLine($"{mode} {name} frames={count} first_ms={first:F2} total_ms={clock.Elapsed.TotalMilliseconds:F1}{check}");
    if(differences!=0)Environment.ExitCode=1;
}
var elapsed=proc.TotalProcessorTime-cpu;
proc.Refresh();
times.Sort();
Console.WriteLine($"{mode} CPU_ms={elapsed.TotalMilliseconds:F1} peak_MiB={proc.PeakWorkingSet64/1048576.0:F1} p95_ms={times[(int)(times.Count*.95)]:F2} max_ms={times.Last():F2}");
