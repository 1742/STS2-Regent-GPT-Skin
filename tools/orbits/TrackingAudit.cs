using V=System.Numerics.Vector2;
using static System.MathF;
namespace AstraStudy;

internal sealed partial class Actor {
    // Two measured enemy vectors, then deliberately different heights.
    // Coordinates are in the game's layout space. Positive Y looks upwards.
    internal const string TestSight="0.30:a 0.36:n 1.8:d 2.95:n 4.25:u 5.5:l 7.0:d 8.9:f 10.12:x";
    internal void Cue(string code){
        switch(code){
            case "a":Aim();if(Round>=15)Sight(742,-137,true);break;
            case "f":Fire();break;
            case "c":Cancel();break;
            case "h":Recoil();break;
            case "n":Sight(754.23f,-134.89f,true);break;
            case "d":Sight(1069.23f,-161.89f,true);break;
            case "u":Sight(706,81,true);break;
            case "l":Sight(506,-183,true);break;
            case "x":break;
            default:throw new ArgumentException(code);
        }
    }
    internal void TrackingAudit(string folder){
        Directory.CreateDirectory(folder);
        using var log=new StreamWriter(Path.Combine(folder,Id+"-sight.csv"));
        log.WriteLine("frame,cue,phase,eyeX,eyeY,neckDeg,bodyPitchDeg,goalDeg,ringDeg,ringErrorPx,farStepPx,elbowStepPx,tailStepPx,wristDeg,elbowDeg,farX,farY,elbowX,elbowY,screenTailX");
        var cues=TestSight.Split(' ').Select(p=>p.Split(':')).ToDictionary(c=>(int)Math.Round(double.Parse(c[0])*60),c=>c[1]);
        const float screen=.205f*2/3;
        Reset(8.8f);
        V wrist=default,elbow=default,tail=default;
        string last="";
        for(int i=0;i<cues.Keys.Max();i++){
            if(i>0)Tick(1f/60);
            if(cues.TryGetValue(i,out string? cue)){last=cue;Cue(cue);}
            Solve();
            if(Id==76)Orb=LensCenter;
            var w=Point("far_hand");var e=Point("far_elbow");var t=tailTip;
            var h=AimEye;
            float turn=J("far_hand").rotation-(J("far_elbow").rotation+21.96f);
            float bend=J("far_elbow").rotation-J("far_upper").rotation+93.53f;
            if(i==0){wrist=w;elbow=e;tail=t;}
            float error=SightError*screen;
            var angle=Atan2(LensCenter.Y-h.Y,LensCenter.X-h.X)/Rad;
            if(Id!=76){error=0;angle=0;}
            if(!float.IsFinite(error+w.X+w.Y+t.X+t.Y))throw new Exception("Nonfinite sample");
            var rec=FormattableString.Invariant($"{i},{last},{Phase},{eyeX:F4},{eyeY:F4},{NeckTarget:F4},{pose.Gaze:F4},{bearing:F4},{angle:F4},{error:F3},{V.Distance(wrist,w)*screen:F3},{V.Distance(elbow,e)*screen:F3},{V.Distance(tail,t)*screen:F3},{turn:F3},{bend:F3},{w.X:F2},{w.Y:F2},{e.X:F2},{e.Y:F2},{canvas.Map(tailTip).X:F1}");
            log.WriteLine(rec);
            wrist=w;elbow=e;tail=t;
        }
        if(Phase!="idle")throw new Exception("Tracking did not release");
    }
}
