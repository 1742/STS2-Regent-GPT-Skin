using V=System.Numerics.Vector2;
using System.Globalization;
namespace AstraStudy;
internal sealed partial class Actor {
    // Offline diagnostic; do not ship or add any timing work to combat.
    internal void Audit(string folder){
        Directory.CreateDirectory(folder);
        using var log=new StreamWriter(Path.Combine(folder,Id+"-joints.csv"));
        log.WriteLine("tick,phase,age,ready,settle,force,hipX,hipY,hipDeg,spineDeg,chestDeg,headDeg,farUpperDeg,farForeDeg,farWristDeg,nearUpperDeg,nearForeDeg,nearWristDeg,turn,lift,tail,farX,farY,nearX,nearY,headX,headY,tailX,tailY,farElbow,nearElbow");
        var dt=1f/60;
        const float px=.205f*2/3;
        var anchor=new V(-162,162);
        float maxBoot=0,maxCancel=0,maxReturn=0,maxFire=0,maxArm=0,maxHead=0;
        int samples=0;
        float Check(){
            Solve();
            foreach(var b in bones)if(!float.IsFinite(b.center.X+b.center.Y+b.rotation))throw new Exception("Non-finite rig");
            float drift=V.Distance(anchor,Point("near_foot"))*px;
            if(Id!=70)maxBoot=Math.Max(drift,maxBoot);
            return drift;
        }
        float Angle(string side){
            var a=Point(side+"_elbow")-Point(side+"_upper");var b=Point(side+"_hand")-Point(side+"_elbow");
            return MathF.Atan2(a.X*b.Y-a.Y*b.X,V.Dot(a,b))/Rad;
        }
        Reset(8.8f);
        for(int f=0;f<1600;f++){
            if(f==18)Aim();if(f==1458)Fire();
            Check();
            var x=Point("far_hand");var y=Point("near_hand");var head=Point("head");var tail=Point("tail4");
            var p=pose;
            log.WriteLine(FormattableString.Invariant($"{f},{Phase},{Age:F5},{Ready:F5},{Settle:F5},{Pulse:F5},{p.X:F3},{p.Y:F3},{p.Hip:F3},{p.Back:F3},{p.Ribs:F3},{p.Gaze:F3},{p.Arm:F3},{p.Fore:F3},{p.Palm:F3},{p.Near:F3},{p.Bend:F3},{p.Fingers:F3},{p.Turn:F3},{p.Lift:F3},{p.Tail:F3},{x.X:F2},{x.Y:F2},{y.X:F2},{y.Y:F2},{head.X:F2},{head.Y:F2},{tail.X:F2},{tail.Y:F2},{Angle("far"):F2},{Angle("near"):F2}"));
            Tick(dt);
        }
        foreach(int frame in Enumerable.Range(0,61).Concat(Enumerable.Range(1,92).Select(x=>60+15*x))){
            for(int type=0;type<3;type++){
                Reset(1.67f);Aim();Tick(frame*dt);Check();
                V a=Point("far_hand"),b=Point("near_hand"),head=Point("head");
                if(type==0)Cancel();else Fire();
                Check();
                if(a!=Point("far_hand")||b!=Point("near_hand")||head!=Point("head"))throw new Exception("Input changed joints");
                for(int i=0;i<165;i++){
                    if(type==2&&i==20)Aim();
                    if(type==2&&i==33)Fire();
                    if(type==2&&i==54)Aim();
                    if(type==2&&i==75)Cancel();
                    Tick(dt);Check();
                    float delta=Math.Max(V.Distance(a,Point("far_hand")),V.Distance(b,Point("near_hand")))*px;
                    if(i==0){if(type==0)maxCancel=Math.Max(maxCancel,delta);else maxFire=Math.Max(maxFire,delta);}
                    maxArm=Math.Max(maxArm,delta);maxHead=Math.Max(maxHead,V.Distance(head,Point("head"))*px);
                    a=Point("far_hand");b=Point("near_hand");head=Point("head");
                    if(Phase=="idle"&&(type!=2||i>75)){
                        var idle=new Actor(rig,Id,Round,canvas);idle.Reset(Time);idle.Solve();
                        for(int j=0;j<bones.Length;j++)maxReturn=Math.Max(maxReturn,V.Distance(bones[j].center,idle.bones[j].center)*px);
                        samples++;break;
                    }
                }
                if(Phase!="idle")throw new Exception("No return");
            }
        }
        if(samples!=459||maxBoot>.002f||Round>=7&&maxReturn>.01f)throw new Exception("Contact or return drift");
        var summary=FormattableString.Invariant($"v0{Id} cases={samples} planted-drift={maxBoot:F3} first-cancel={maxCancel:F3} first-fire={maxFire:F3} peak-wrist={maxArm:F3} peak-head={maxHead:F3} residual={maxReturn:F3}");
        Console.WriteLine(summary);
        File.WriteAllText(Path.Combine(folder,Id+"-summary.txt"),summary);
    }
}
