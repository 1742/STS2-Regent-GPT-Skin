namespace AstraStudy;

// Replay the same manual cast as tools/orbits/preview.py, retaining the live
// wheel phase from the cancelled first cast. Export only the instrument layer.
internal sealed partial class Actor {
    static void Main(string[] args){
        var rig=Rig.Load("build/astra-c");
        if(args.Contains("queue")){
            foreach(bool attack in new[]{true,false}) QueuePass(rig,attack);
            return;
        }
        var canvas=new Canvas(rig,900,864,864f/1980);
        if(args.Contains("attack")){
            RenderAttack(rig,new Canvas(rig,1100,1100,864f/1980));
            return;
        }
        var actor=new Actor(rig,80,1,canvas);
        using var output=new BinaryWriter(File.Create("build/c1-motion/dial.rgba"));
        for(int frame=0;frame<=256;frame++){
            if(frame>0)actor.Tick(1f/60);
            if(frame==15||frame==120)actor.Cue("a");
            if(frame==69)actor.Cue("c");
            if(frame==195)actor.Cue("f");
            actor.Solve();
            if(frame<120||frame%2!=0)continue;
            canvas.Clear();
            actor.Instrument();
            Save(output,canvas,actor.Orb,actor.Point("far_hand",60,38));
        }
    }
    static void QueuePass(Rig rig,bool attack){
        string mode=attack?"attack":"skill";
        string path="build/c1-motion/queue/"+mode;
        int size=attack?1100:900;
        var canvas=new Canvas(rig,size,size,864f/1980);
        var actor=new Actor(rig,attack?69:80,attack?27:1,canvas);
        using var output=new BinaryWriter(File.Create(path+".rgba"));
        var track=new List<object>();
        var events=System.Text.Json.JsonSerializer.Deserialize<Dictionary<int,string>>(File.ReadAllText(path+".json"))!;
        for(int i=0;i<=events.Keys.Max()+40;i++){
            if(i>0) actor.Tick(1f/30);
            float clock=(i+(attack?0:270))/30f;
            if(events.TryGetValue(i,out var cue)){
                if(actor.Phase=="idle"){actor.Reset(clock);actor.Stars=8+clock;actor.PrimeOrb();}
                if(cue=="aim")actor.Aim();
                else if(cue=="cancel")actor.Cancel();
                else actor.Fire();
            }
            actor.Stars=8+clock;
            actor.Solve();
            track.Add(new{actor.Phase,actor.Age,actor.Ready,actor.Pulse,actor.Duration,wheel=actor.wheelAngle});
            canvas.Clear();
            if(attack)actor.Constellation();else actor.Instrument();
            Save(output,canvas,actor.Orb,attack?actor.Point("far_hand"):actor.Point("far_hand",60,38));
        }
        File.WriteAllText(path+"-state.json",System.Text.Json.JsonSerializer.Serialize(track));
    }
    static void RenderAttack(Rig rig,Canvas canvas){
        var actor=new Actor(rig,69,27,canvas);
        using var output=new BinaryWriter(File.Create("build/c1-motion/decree.rgba"));
        for(int frame=0;frame<=153;frame++){
            if(frame>0)actor.Tick(1f/60);
            if(frame==15)actor.Cue("a");
            if(frame==87)actor.Cue("f");
            actor.Solve();
            canvas.Clear();
            actor.Constellation();
            if(frame>=15&&(frame-15)%2==0)Save(output,canvas,actor.Orb,actor.Point("far_hand"));
        }
    }
    static void Save(BinaryWriter output,Canvas canvas,System.Numerics.Vector2 orb,System.Numerics.Vector2 anchor){
        var xy=canvas.Map(orb);
        var delta=xy-canvas.Map(anchor);
        output.Write(delta.X);output.Write(delta.Y);
        var pixels=canvas.Finish();
        for(int y=(int)xy.Y-140;y<(int)xy.Y+140;y++)
            output.Write(pixels,(y*canvas.W+(int)xy.X-140)*4,280*4);
    }
}
