using Godot;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Combat.History.Entries;
using MegaCrit.Sts2.Core.Commands;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Entities.Players;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Saves;
using MegaCrit.Sts2.Core.Settings;

namespace GPTRegent;

// Offline 40004 only, entered through CombatTest. The second actor has a real
// rig, canvas and texture, but never creates another gameplay action.
internal static class CombatPerf
{
    private static bool recording;
    private static int actors, starts, draws;
    private static ulong beginUs, presentUs;
    private static string clip="";
    internal readonly struct Sample(bool begin,bool attack,ulong start):IDisposable
    {
        public void Dispose(){
            if(start==0)return;
            var us=Time.GetTicksUsec()-start;
            clip=attack?"attack":"skill";
            if(begin){starts++;beginUs+=us;}
            else {draws++;presentUs+=us;}
        }
    }
    internal static Sample MeasureStart(bool attack)=>recording?new(true,attack,Time.GetTicksUsec()):default;
    internal static Sample MeasureFrame(bool attack)=>recording?new(false,attack,Time.GetTicksUsec()):default;

    public static async Task Run(SceneTree tree,string path,Player player,Node2D layer){
        var combat=CombatManager.Instance.DebugOnlyGetState()!;
        var history=CombatManager.Instance.History;
        var hand=player.PlayerCombatState!.Hand;
        var enemy=combat.HittableEnemies.First();
        var body=layer.GetNode<Node2D>("Body");
        var extra=new Node2D{Name="PerfMirror",Position=new Vector2(255,0),Visible=false};
        layer.AddChild(extra);
        var spine=(Node2D)ClassDB.Instantiate("SpineSprite").AsGodotObject();
        extra.AddChild(spine);spine.Scale=body.Scale;spine.TextureFilter=body.TextureFilter;
        spine.Call("set_skeleton_data_res",body.Call("get_skeleton_data_res"));
        spine.Call("set_normal_material",Skin.Detail);
        spine.Call("get_animation_state").AsGodotObject().Call("set_animation","idle_loop",true,0);
        var mirror=new Motions(extra,spine);
        var speed=SaveManager.Instance.PrefsSave.FastMode;
        var rate=speed switch{FastModeType.Fast=>1.55f,FastModeType.Instant=>2.4f,_=>1f};
        var originalCap=Engine.MaxFps;
        int capChanges=0;
        GD.Print($"[perf] outfit={SkinSettings.ActorRoot} speed={speed} window={tree.Root.Size} testCap=60");
        CardPlayStartedEntry? last=null;
        void MirrorPlay(){
            if(actors==2 && history.Entries.LastOrDefault() is CardPlayStartedEntry play &&
               play!=last && play.CardPlay.Player==player){
                last=play;
                mirror.Commit(play.CardPlay.Card);
            }
        }
        var samples=new List<(int count,int batch,ulong time,string clip,int starts,ulong begin,int draws,ulong present)>(8192);
        int batch=0;
        void Frame(){
            // The game can change the cap on focus events. Never change the
            // saved preferences, and flag any transition during measurement.
            if(Engine.MaxFps!=60){
                if(recording)capChanges++;
                Engine.MaxFps=60;
            }
            if(actors==2){
                var dt=(float)extra.GetProcessDeltaTime();
                mirror.Step(dt,rate);
                mirror.Aim(player.Creature,dt,rate,false,true);
            }
            if(recording)samples.Add((actors,batch,Time.GetTicksUsec(),clip,starts,beginUs,draws,presentUs));
            starts=draws=0;beginUs=presentUs=0;clip="";
        }
        async Task Wait(double s)=>await tree.ToSignal(tree.CreateTimer(s),SceneTreeTimer.SignalName.Timeout);
        await CardPileCmd.RemoveFromCombat(hand.Cards.ToList());
        await CreatureCmd.SetMaxHp(enemy,999);
        await CreatureCmd.SetCurrentHp(enemy,999);
        await PlayerCmd.GainEnergy(80,player);
        history.Changed+=MirrorPlay;
        tree.ProcessFrame+=Frame;
        try{
            foreach(int n in new[]{1,2}){
                actors=n;extra.Visible=n==2;
                for(batch=0;batch<=2;batch++){
                    int pairs=batch==0?2:4;
                    var cards=new List<CardModel>();
                    for(int i=0;i<pairs;i++){
                        cards.Add(combat.CreateCard<StrikeRegent>(player));
                        cards.Add(combat.CreateCard<Venerate>(player));
                    }
                    foreach(var card in cards)await CardPileCmd.Add(card,PileType.Hand);
                    await Wait(.8);
                    var hp=enemy.CurrentHp;
                    var stars=player.PlayerCombatState.Stars;
                    var done=history.CardPlaysFinished.Count();
                    recording=batch>0;
                    await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                    foreach(var card in cards){
                        if(!card.TryManualPlay(card is StrikeRegent?enemy:null))throw new Exception("Play rejected "+card.Id);
                        var start=Time.GetTicksUsec();
                        while(history.CardPlaysFinished.Count()==done){
                            if(Time.GetTicksUsec()-start>5000000)throw new Exception("Play timeout "+card.Id);
                            await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                        }
                        done++;
                        await Wait(.075);
                    }
                    await Wait(1.2);
                    recording=false;
                    if(hp-enemy.CurrentHp!=6*pairs || player.PlayerCombatState.Stars-stars!=2*pairs ||
                       !body.Visible || (n==2&&!spine.Visible))throw new Exception("Damage, stars or idle mismatch");
                    GD.Print($"[perf] actors={n} batch={batch} damage={hp-enemy.CurrentHp} stars={player.PlayerCombatState.Stars-stars}");
                }
            }
        }finally{
            recording=false;tree.ProcessFrame-=Frame;history.Changed-=MirrorPlay;extra.QueueFree();
            Engine.MaxFps=originalCap;
        }
        using var csv=new StreamWriter(Path.Combine(path,"perf.csv"));
        csv.WriteLine("actors,batch,t_us,clip,starts,begin_us,draws,present_us");
        foreach(var s in samples)csv.WriteLine($"{s.count},{s.batch},{s.time},{s.clip},{s.starts},{s.begin},{s.draws},{s.present}");
        foreach(int n in new[]{1,2}){
            var group=samples.Where(s=>s.count==n);
            if(group.Sum(s=>s.starts)!=16*n||!group.Any(s=>s.draws==n))
                throw new Exception($"Unexpected actor samples for {n}: {group.Sum(s=>s.starts)} starts");
        }
        GD.Print("[test] perf passed ",samples.Count," capChanges=",capChanges);
    }
}

#if GPU_ACTORS
// Blocking GPU readback belongs only in this separate offline test, never
// in the performance run or in the distributed DLL.
internal sealed partial class ActorGpu {
    internal static async Task CheckPixels(SceneTree tree,string path){
        var rig=AstraStudy.Rig.Load(SkinSettings.Alternate?"astra":"lord",true);
        var cpu=new AstraStudy.Canvas(rig,592,664,664f/1980);
        var device=new AstraStudy.Canvas(rig,592,664,664f/1980);
        using var gpu=Create(rig,device)??throw new Exception("Missing compute renderer");
        using var log=new StreamWriter(Path.Combine(path,"pixels.csv"));
        log.WriteLine("id,case,frame,phase,visible,changed,maxRGB,maxA,aboveOne,commands");
        int total=0,peak=0,alpha=0,nonempty=0,changed=0,above=0,commands=0;
        foreach(bool attack in new[]{true,false}){
            int id=attack?69:80,round=attack?27:1;
            var a=new AstraStudy.Actor(rig,id,round,cpu);
            var b=new AstraStudy.Actor(rig,id,round,device);
            foreach(var (aim,rate,mode) in new[]{(0,1f,"auto"),(1,1f,"tap"),(25,1f,"aim"),(40,1f,"cancel"),
                     (19,1.55f,"track"),(5,2.4f,"recoil"),(8,2.4f,"repeat")}){
                float clock=8+aim*.29f;
                a.Reset(clock);b.Reset(clock);
                if(attack)a.Stars=b.Stars=8+(clock%4);
                a.PrimeOrb();b.PrimeOrb();
                if(attack)a.HomeBias=b.HomeBias=new System.Numerics.Vector2(52.25f,243.41f)/.205f-a.Orb;
                if(aim!=0){a.Aim();b.Aim();}
                for(int f=0;f<180;f++){
                    if(mode=="track"&&f<aim){a.Sight(580+f*8,-100+f*14,f==0);b.Sight(580+f*8,-100+f*14,f==0);}
                    if(f==aim){
                        if(mode=="cancel"){a.Cancel();b.Cancel();}
                        else {a.Fire();b.Fire();}
                    }
                    if(mode=="recoil"&&f==9){a.Recoil();b.Recoil();}
                    if(mode=="repeat"&&f==18){a.Fire();b.Fire();}
                    float dt=a.Phase=="fire"?rate/60:1f/60;
                    a.Tick(dt);b.Tick(dt);
                    if(a.Phase!=b.Phase)throw new Exception("Phase mismatch");
                    if(a.Phase=="idle")break;
                    a.Draw();gpu.Render(b);
                    if(a.Orb!=b.Orb)throw new Exception("Orb mismatch");
                    var expected=cpu.Finish();
                    await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                    var actual=gpu.rd.TextureGetData(gpu.output,0);
                    if(actual.Length!=expected.Length)throw new Exception("Missing GPU output");
                    int count=0,rgb=0,al=0,visible=0,big=0;
                    for(int j=0;j<actual.Length;j+=4){
                        if(expected[j+3]!=0)visible++;
                        int color=Math.Max(Math.Abs(expected[j]-actual[j]),Math.Max(Math.Abs(expected[j+1]-actual[j+1]),Math.Abs(expected[j+2]-actual[j+2])));
                        int opacity=Math.Abs(expected[j+3]-actual[j+3]);
                        if(color+opacity>0)count++;
                        if(color>1||opacity>1)big++;
                        rgb=Math.Max(rgb,color);al=Math.Max(al,opacity);
                    }
                    if(visible==0)throw new Exception("Empty reference");
                    if((mode=="aim"&&f==39)||rgb>peak||al>alpha){
                        void Save(byte[] rgba,string name){
                            using var image=Image.CreateFromData(cpu.W,cpu.H,false,Image.Format.Rgba8,rgba);
                            image.SavePng(Path.Combine(path,$"{id}-{mode}-{f}-{name}.png"));
                        }
                        Save(actual,"gpu");Save(expected,"cpu");
                    }
                    log.WriteLine($"{id},{mode},{f},{a.Phase},{visible},{count},{rgb},{al},{big},{gpu.batch.Count}");
                    total++;nonempty+=visible;changed+=count;above+=big;
                    peak=Math.Max(peak,rgb);alpha=Math.Max(alpha,al);commands=Math.Max(commands,gpu.batch.Count);
                    if(big>10000)throw new Exception($"Severe mismatch {big}");
                }
                log.Flush();
                if(a.Phase!="idle")throw new Exception("Did not return to idle");
            }
        }
        GD.Print($"[gpu] frames={total} visible={nonempty} changed={changed} maxRGB={peak} maxA={alpha} aboveOne={above} commands={commands}");
        if(total!=785||above!=0)throw new Exception("Check GPU output");
        GD.Print("[test] pixels passed");
    }
}
#endif
