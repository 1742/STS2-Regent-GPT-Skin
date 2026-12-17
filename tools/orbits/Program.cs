using AstraStudy;
using System.Globalization;
using System.Diagnostics;
CultureInfo.CurrentCulture=CultureInfo.InvariantCulture;
var folder=Environment.GetEnvironmentVariable("ORBITS_RIG")??"build/astra-orbits";
var rig=Rig.Load(folder);
var round=int.Parse(args[0]);
var test=args[1];int fps=int.Parse(args[2]),w=int.Parse(args[3]),h=int.Parse(args[4]);
var canvas=new Canvas(rig,w,h,h/1980f);
var clock=Stopwatch.StartNew();
using var stream=Console.OpenStandardOutput();
foreach(string arg in args.Skip(5)){
    var actor=new Actor(rig,int.Parse(arg),round,canvas);
    if(test=="audit"){actor.Audit("references/astra-orbits/r"+round+"/audit");continue;}
    if(test=="sight"){actor.TrackingAudit("references/astra-orbits/r"+round+"/audit");continue;}
    if(test=="rates"){actor.Rates("references/astra-orbits/r"+round+"/audit");continue;}
    var schedule=test switch {
        "track"=>Actor.TestSight,
        "block"=>"0.30:a 1.4:f 2.65:x",
        "audition"=>"0.35:a 1.97:f 3.25:a 3.5:c 4.13:a 5.12:c 6.02:a 6.10:f 7.30:x",
        "keys"=>"0.10:a 1.0:f 2.1:x",
        "overlap"=>"0.15:a 0.48333:c 0.58333:a 0.78333:c 0.86667:a 2.1:c 2.2:a 2.41667:f 3.6:a 4.46667:f 4.58333:a 4.66667:f 4.8:a 4.93333:f 5.08333:a 5.28333:f 6.55:x",
        _=>test
    };
    var cues=schedule.Split(' ').Select(c=>c.Split(':')).ToDictionary(c=>(int)Math.Round(double.Parse(c[0])*fps),c=>c[1]);
    var stop=cues.Keys.Max();
    for(int frame=0;frame<stop;frame++){
        if(frame>0)actor.Tick(1f/fps);
        if(cues.TryGetValue(frame,out string? cue))actor.Cue(cue);
        if(test=="keys"&&frame!=0&&frame!=fps&&frame!=fps+(int)(fps*.20f))continue;
        actor.Draw();stream.Write(canvas.Finish());
        if(test=="keys"){
            actor.Draw(false);stream.Write(canvas.Finish());
        }
    }
}
Console.Error.WriteLine("Drawing time "+clock.Elapsed);
