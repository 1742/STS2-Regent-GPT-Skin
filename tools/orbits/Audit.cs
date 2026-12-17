using V=System.Numerics.Vector2;
using System.Globalization;
namespace AstraStudy;
internal sealed partial class Actor {
    // Offline diagnostic; do not ship or add any timing work to combat.
    internal void Audit(string folder){
        Directory.CreateDirectory(folder);
        using var log=new StreamWriter(Path.Combine(folder,Id+"-joints.csv"));
        log.WriteLine("tick,phase,age,ready,settle,force,hipX,hipY,hipDeg,spineDeg,chestDeg,headDeg,farUpperDeg,farForeDeg,farWristDeg,nearUpperDeg,nearForeDeg,nearWristDeg,turn,lift,tail,farX,farY,nearX,nearY,headX,headY,tailX,tailY,farElbow,nearElbow,farFlexion3D,tailDrive");
        var dt=1f/60;
        const float px=.205f*2/3;
        var anchor=new V(-162,162);
        float maxBoot=0,maxCancel=0,maxReturn=0,maxFire=0,maxArm=0,maxHead=0,maxBend=0,minBend=180,minEdge=999;
        int samples=0;
        float Check(){
            Solve();
            foreach(var b in bones)if(!float.IsFinite(b.center.X+b.center.Y+b.rotation))throw new Exception("Non-finite rig");
            float drift=Math.Max(V.Distance(anchor,Point("near_foot")),V.Distance(new V(4,162),Point("far_foot")))*px;
            if(ArticulatedTail)minEdge=Math.Min(minEdge,canvas.Map(tailTip).X);
            maxBend=Math.Max(maxBend,Flexion());
            minBend=Math.Min(minBend,Flexion());
            if(Id!=70)maxBoot=Math.Max(drift,maxBoot);
            return drift;
        }
        float Angle(string side){
            var a=Point(side+"_elbow")-Point(side+"_upper");var b=Point(side+"_hand")-Point(side+"_elbow");
            return MathF.Atan2(a.X*b.Y-a.Y*b.X,V.Dot(a,b))/Rad;
        }
        float Flexion(){
            var dot=MathF.Cos(Angle("far")*Rad)*MathF.Cos(upperPitch)*MathF.Cos(forePitch)+MathF.Sin(upperPitch)*MathF.Sin(forePitch);
            return MathF.Acos(Math.Clamp(dot,-1,1))/Rad;
        }
        Reset(8.8f);
        for(int f=0;f<1600;f++){
            if(f==18)Aim();if(f==1458)Fire();
            Check();
            var x=Point("far_hand");var y=Point("near_hand");var head=Point("head");var tail=ArticulatedTail?tailTip:Point("tail4");
            var p=pose;
            log.WriteLine(FormattableString.Invariant($"{f},{Phase},{Age:F5},{Ready:F5},{Settle:F5},{Pulse:F5},{p.X:F3},{p.Y:F3},{p.Hip:F3},{p.Back:F3},{p.Ribs:F3},{p.Gaze:F3},{p.Arm:F3},{p.Fore:F3},{p.Palm:F3},{p.Near:F3},{p.Bend:F3},{p.Fingers:F3},{p.Turn:F3},{p.Lift:F3},{p.Tail:F3},{x.X:F2},{x.Y:F2},{y.X:F2},{y.Y:F2},{head.X:F2},{head.Y:F2},{tail.X:F2},{tail.Y:F2},{Angle("far"):F2},{Angle("near"):F2},{Flexion():F2},{p.Roll:F4}"));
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
        summary+=FormattableString.Invariant($" flexion3D={minBend:F2}..{maxBend:F2}");
        if(ArticulatedTail)summary+=FormattableString.Invariant($" min-tail-x={minEdge:F2}");
        Console.WriteLine(summary);
        File.WriteAllText(Path.Combine(folder,Id+"-summary.txt"),summary);
    }
    // Exercise asymmetric time scales with actual frame steps. The UI clock
    // drives aim and cancel. Only the shot uses the gameplay speed multiplier.
    internal void Rates(string folder){
        Directory.CreateDirectory(folder);
        using var log=new StreamWriter(Path.Combine(folder,Id+"-rates.csv"));
        log.WriteLine("fps,rate,heldMs,transition,returnMs,minTailMarginPx");
        int n=0;
        foreach(int fps in new[]{30,60,90,120,144})
        foreach(float speed in new[]{1f,1.55f,2.4f})
        foreach(int ms in new[]{0,16,83,169,310,548,1000,2222,2713,3110,5950,7777,24000})
        foreach(string step in new[]{"abort","tap","double","burst","hit"}){
            Reset(8.8f+ms%71*.211f);
            float dt=1f/fps,edge=canvas.W;
            void One(){
                Tick(dt*(Phase=="fire"?speed:1));Solve();
                foreach(var b in bones)if(!float.IsFinite(b.center.X+b.center.Y+b.rotation))throw new Exception("Joint");
                if(ArticulatedTail)edge=Math.Min(edge,canvas.Map(tailTip).X);
            }
            void Wait(int m){
                int frames=(int)MathF.Round(m*fps/1000f);
                for(int k=0;k<frames;k++)One();
            }
            void Input(Action cmd){
                Solve();
                var before=bones.Select(b=>b.center).ToArray();
                cmd();Solve();
                for(int k=0;k<bones.Length;k++){
                    if(V.Distance(before[k],bones[k].center)>.01f)throw new Exception($"jump {Id} {fps} {speed} {ms} {step} {Phase} {rig.names[k]}");
                }
            }
            Input(Aim);Wait(ms);
            switch(step){
                case "abort":Input(Cancel);break;
                case "tap":Input(Fire);break;
                case "double":Input(Cancel);Wait(83);Input(Aim);Wait(71);Input(Cancel);Wait(42);Input(Aim);Wait(121);Input(Fire);break;
                case "burst":
                    Input(Fire);Wait(117);Input(Aim);Wait(83);Input(Fire);Wait(133);Input(Aim);
                    Wait(133);Input(Fire);Wait(150);Input(Aim);Wait(200);Input(Fire);break;
                default:Input(Recoil);break;
            }
            int back=0;
            while(Phase!="idle"&&back<fps*2){One();back++;}
            if(Phase!="idle"||edge<0)throw new Exception($"Recovery or tail {Id}, {ms}, {step}, {edge}");
            n++;
            log.WriteLine(FormattableString.Invariant($"{fps},{speed},{ms},{step},{back*dt*1000:F2},{(ArticulatedTail?edge:-1):F3}"));
        }
        Console.WriteLine($"v0{Id} {n} frame-rate tests");
    }
}
