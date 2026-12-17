using AstraStudy;
using System.Globalization;
using System.Diagnostics;
CultureInfo.CurrentCulture=CultureInfo.InvariantCulture;
var folder="build/astra-orbits";
var rig=Rig.Load(folder);
var round=int.Parse(args[0]);
var test=args[1];int fps=int.Parse(args[2]),w=int.Parse(args[3]),h=int.Parse(args[4]);
var canvas=new Canvas(rig,w,h,h/1980f);
var clock=Stopwatch.StartNew();
using var stream=Console.OpenStandardOutput();
foreach(string arg in args.Skip(5)){
    var actor=new Actor(rig,int.Parse(arg),round,canvas);
    if(test=="audit"){actor.Audit("references/astra-orbits/r"+round+"/audit");continue;}
    var schedule=test switch {
        "block"=>"0.30:a 1.4:f 2.65:x",
        "audition"=>"0.35:a 1.97:f 3.25:a 3.5:c 4.13:a 5.12:c 6.02:a 6.10:f 7.30:x",
        "keys"=>"0.10:a 1.0:f 2.1:x",
        _=>test
    };
    var cues=schedule.Split(' ').Select(c=>c.Split(':')).ToDictionary(c=>(int)Math.Round(double.Parse(c[0])*fps),c=>c[1]);
    var stop=cues.Keys.Max();
    for(int frame=0;frame<stop;frame++){
        if(frame>0)actor.Tick(1f/fps);
        if(cues.TryGetValue(frame,out string? cue)){
            if(cue=="a")actor.Aim();if(cue=="f")actor.Fire();if(cue=="c")actor.Cancel();if(cue=="h")actor.Recoil();
        }
        if(test=="keys"&&frame!=0&&frame!=fps&&frame!=fps+(int)(fps*.20f))continue;
        actor.Draw();stream.Write(canvas.Finish());
        if(test=="keys"){
            actor.Draw(false);stream.Write(canvas.Finish());
        }
    }
}
Console.Error.WriteLine("Drawing time "+clock.Elapsed);
