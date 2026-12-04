using MegaCrit.Sts2.Core.Commands;
using MegaCrit.Sts2.Core.GameActions.Multiplayer;
using MegaCrit.Sts2.Core.ValueProps;
using Godot;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Entities.Players;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Models.Characters;
using MegaCrit.Sts2.Core.Models.Encounters;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.CommonUi;
using MegaCrit.Sts2.Core.Rooms;
using MegaCrit.Sts2.Core.Runs;
using MegaCrit.Sts2.Core.Saves;
using MegaCrit.Sts2.Core.Unlocks;

namespace GPTRegent;

// Built only into the isolated test variant. Use the normal game action queue.
internal static class CombatTest
{
    public static void Start(SceneTree tree)
    {
        var args = OS.GetCmdlineArgs();
        var output = System.Environment.GetEnvironmentVariable("GPT_REGENT_CAPTURE");
        if (output == null || !args.Contains("--force-steam=off") || !args.Contains("--clientId=40004")) return;
        Callable.From(() => { _ = Run(tree,output); }).CallDeferred();
    }

    private static async Task Run(SceneTree tree,string path)
    {
        async Task Wait(double t) => await tree.ToSignal(tree.CreateTimer(t),SceneTreeTimer.SignalName.Timeout);
        void Shot(string name)
        {
            using var image = tree.Root.GetTexture().GetImage();
            if (image.SavePng(Path.Combine(path,name+".png")) != Error.Ok) throw new IOException(name);
        }
        try
        {
            GD.Print("[test] starting offline combat");
            while (NGame.Instance == null) await Wait(.1);
            await NGame.Instance.GameStartupComplete;
            await Wait(2);
            Shot("menu");
            GD.Print("[test] menu modal ",NModalContainer.Instance?.OpenModal?.GetType().Name);
            NModalContainer.Instance?.Clear();
            SaveManager.Instance.SetFtuesEnabled(false);
            var player = Player.CreateForNewRun<Regent>(new UnlockState(SaveManager.Instance.Progress),1UL);
            await NGame.Instance.StartNewSingleplayerRun(player,false,ActModel.GetDefaultList(),
                Array.Empty<ModifierModel>(),"GPTIDLE",GameMode.Standard,false);
            await Wait(1);
            GD.Print("[test] entering monster room");
            var encounter=ModelDb.Encounter<BowlbugsWeak>().ToMutable();
            encounter.DebugSetRng(42);
            await RunManager.Instance.EnterRoomDebug(RoomType.Monster,model:encounter);
            await Wait(4);
            Shot("battle");
            GD.Print("[test] combat modal ",NModalContainer.Instance?.OpenModal?.GetType().Name);
            var combat=CombatManager.Instance.DebugOnlyGetState()!;
            GD.Print("[test] hand ",string.Join(",",player.PlayerCombatState!.Hand.Cards.Select(c=>c.Id.Entry)));
            bool far=System.Environment.GetEnvironmentVariable("GPT_REGENT_FAR")=="1";
            var targets=far?new[]{typeof(StrikeRegent),typeof(DefendRegent),typeof(DefendRegent)}
                           :new[]{typeof(StrikeRegent),typeof(DefendRegent)};
            var layer=tree.Root.FindChild("GPTRegent",true,false) ?? throw new Exception("Skin missing");
            var state=layer.GetNode("Body").Call("get_animation_state").AsGodotObject();
            var skeleton=layer.GetNode("Body").Call("get_skeleton").AsGodotObject();
            var hand=skeleton.Call("find_slot","hand").AsGodotObject();
            var arms=skeleton.Call("find_slot","arms").AsGodotObject();
            int snapFrames=0,releaseFrames=0;
            double previous=-1;
            int next=0,frame=0;
            var start=Time.GetTicksMsec();
            double due=0;
            bool attackShot=false,guardShot=false;
            using var times=new StreamWriter(Path.Combine(path,"times.txt"));
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_DEATH")=="1"){
                var hero=player.Creature;
                var enemy=combat.HittableEnemies.First();
                Task? setup=null;
                bool ended=false;
                using var csv=new StreamWriter(Path.Combine(path,"death.csv"));
                csv.WriteLine("time,hp,frame,visible");
                while(true){
                    await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                    double t=(Time.GetTicksMsec()-start)/1000.0;
                    if(t<due)continue;
                    if(t>=1&&setup==null)
                        setup=CreatureCmd.Damage(new ThrowingPlayerChoiceContext(),hero,hero.CurrentHp-1,ValueProp.Move,enemy);
                    if(t>=3&&!ended&&setup!.IsCompleted){
                        await setup;
                        if(hero.CurrentHp!=1)throw new Exception("Expected 1 HP");
                        ended=true;PlayerCmd.EndTurn(player,false);
                    }
                    var sprite=GodotObject.IsInstanceValid(layer)?layer.GetNodeOrNull<Sprite2D>("Death"):null;
                    int index=sprite==null?-1:sprite.Frame+40*BattleEffects.Events.Count(e=>e.Name.StartsWith("death page "));
                    csv.WriteLine(FormattableString.Invariant($"{t:F4},{hero.CurrentHp},{index},{sprite?.IsVisibleInTree()??false}"));
                    using var im=tree.Root.GetTexture().GetImage();
                    if(im.SaveJpg(Path.Combine(path,$"f{frame:D5}.jpg"),.96f)!=Error.Ok)throw new IOException("frame");
                    times.WriteLine(t.ToString("F4",System.Globalization.CultureInfo.InvariantCulture));
                    frame++;due+=1.0/60;
                    if(t>=14)break;
                }
                csv.Flush();times.Flush();
                if(hero.IsAlive||BattleEffects.Events.Count(e=>e.Name=="death begin")!=1||
                   BattleEffects.Events.Count(e=>e.Name=="death end")!=1)throw new Exception("Incomplete death");
                GD.Print("[test] death passed frames ",frame);
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_HURT")=="1"){
                var hip=skeleton.Call("find_bone","hip").AsGodotObject();
                var enemy=combat.HittableEnemies.First();
                var hero=player.Creature;
                var hits=new[]{1.0,3,3.267,3.534,7,8.6};
                int[] amounts={4,2,2,2,3,5},loss={4,2,2,2,0,3};
                var pending=new List<Task>();
                async Task Damage(int i){
                    int before=hero.CurrentHp;
                    var results=await CreatureCmd.Damage(new ThrowingPlayerChoiceContext(),hero,amounts[i],ValueProp.Move,enemy);
                    var result=results.Single();
                    GD.Print("[test] damage ",i," HP ",before," -> ",hero.CurrentHp," block ",result.BlockedDamage," lost ",result.UnblockedDamage);
                    if(result.UnblockedDamage!=loss[i]||result.BlockedDamage!=amounts[i]-loss[i]||hero.CurrentHp!=before-loss[i])throw new Exception("damage mismatch "+i);
                }
                void Play(Type type,bool attack){
                    var card=player.PlayerCombatState.Hand.Cards.First(c=>c.GetType()==type);
                    if(!card.TryManualPlay(attack?enemy:null))throw new Exception("Rejected "+type.Name);
                }
                string Track(int n){
                    if(state.Call("get_num_tracks").AsInt32()<=n)return "-";
                    var obj=state.Call("get_current",n).AsGodotObject();
                    if(obj==null)return "-";
                    using var e=new MegaCrit.Sts2.Core.Bindings.MegaSpine.MegaTrackEntry(obj);
                    return e.GetAnimationName();
                }
                bool defended=false,struck=false,ended=false;
                var shots=new HashSet<string>();
                void Once(string name){if(shots.Add(name))Shot(name);}
                using var csv=new StreamWriter(Path.Combine(path,"poses.csv"));
                csv.WriteLine("t,hp,block,idle,arm,body,eyes,hipX,hipY");
                while(true){
                    await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                    double t=(Time.GetTicksMsec()-start)/1000.0;
                    if(t<due)continue;
                    var track=state.Call("get_current",0).AsGodotObject();
                    double elapsed=track.Call("get_track_time").AsDouble();
                    if(Track(0)!="idle_loop"||elapsed<previous)throw new Exception("idle interrupted");
                    previous=elapsed;
                    if(next<hits.Length&&t>=hits[next])pending.Add(Damage(next++));
                    if(!defended&&t>=5.4){Play(typeof(DefendRegent),false);defended=true;}
                    if(!struck&&t>=10.1){Play(typeof(StrikeRegent),true);struck=true;}
                    if(!ended&&t>=12){
                        await Task.WhenAll(pending);
                        var names=BattleEffects.Events.Select(e=>e.Name).Where(n=>n.StartsWith("hurt")).ToArray();
                        if(!names.SequenceEqual(new[]{"hurt","hurt","hurt_follow","hurt_follow","hurt"})||
                            !BattleEffects.Events.Any(e=>e.Name=="snap")||!BattleEffects.Events.Any(e=>e.Name=="guard"))
                            throw new Exception("Unexpected events "+string.Join(",",names));
                        GD.Print("[test] controlled checks passed, ending turn for natural enemy attacks");
                        ended=true;PlayerCmd.EndTurn(player,false);
                    }
                    var x=hip.Call("get_x").AsDouble();var y=hip.Call("get_y").AsDouble();
                    var bodyTrack=Track(2);var eyes=Track(3);
                    csv.WriteLine(FormattableString.Invariant($"{t:F4},{hero.CurrentHp},{hero.Block},{elapsed:F4},{Track(1)},{bodyTrack},{eyes},{x:F3},{y:F3}"));
                    if(t>=7&&t<8.59&&(bodyTrack!="-"||eyes!="-"||Math.Abs(y-914)>.1))throw new Exception("Fully blocked reaction or stale pose");
                    if(t>=11.6&&t<12&&(bodyTrack!="-"||eyes!="-"||Math.Abs(y-914)>.1))throw new Exception("No recovery");
                    if(t<.5)Once("idle");
                    if(t>1.13&&t<2&&y<896)Once("single");
                    if(t>3.68&&t<4&&y<883)Once("triple");
                    if(t>7.13)Once("blocked");
                    if(t>8.73&&t<9.3&&y<896)Once("partial");
                    if(t>10.24)Once("attack");
                    if(t>5.65)Once("defend");
                    if(t>11.6)Once("return");
                    if(ended&&bodyTrack!="-"&&y<899)Once("enemy");
                    using var im=tree.Root.GetTexture().GetImage();
                    if(im.SaveJpg(Path.Combine(path,$"f{frame:D5}.jpg"),.94f)!=Error.Ok)throw new IOException("frame");
                    times.WriteLine(t.ToString("F4",System.Globalization.CultureInfo.InvariantCulture));
                    frame++;due+=1.0/60;
                    if(t>=20)break;
                }
                if(!new[]{"single","triple","blocked","partial","enemy"}.All(shots.Contains))throw new Exception("Missing pose "+string.Join(",",shots));
                csv.Flush();times.Flush();
                GD.Print("[test] hurt passed frames ",frame);
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            while(true)
            {
                await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                double t=(Time.GetTicksMsec()-start)/1000.0;
                if(t<due)continue;
                var track=state.Call("get_current",0).AsGodotObject();
                using var current=new MegaCrit.Sts2.Core.Bindings.MegaSpine.MegaTrackEntry(track);
                double elapsed=track.Call("get_track_time").AsDouble();
                if(current.GetAnimationName()!="idle_loop" || elapsed<previous)
                    throw new Exception("Expected uninterrupted idle_loop on track 0");
                var action=state.Call("get_num_tracks").AsInt32()>1
                    ?state.Call("get_current",1).AsGodotObject():null;
                if(action!=null){
                    using var overlay=new MegaCrit.Sts2.Core.Bindings.MegaSpine.MegaTrackEntry(action);
                    if(overlay.GetAnimationName()!="snap" || next>1)throw new Exception("Unexpected action");
                    snapFrames++;
                    var part=hand.Call("get_attachment").AsGodotObject();
                    if(part!=null && part.Call("get_attachment_name").AsString()=="release"){
                        if(releaseFrames++==0)Shot("snap");
                    }
                }
                else if(t>2.9 && (hand.Call("get_attachment").AsGodotObject()!=null ||
                        arms.Call("get_attachment").AsGodotObject()==null))
                    throw new Exception("Crossed arms not restored");
                previous=elapsed;
                if(next<targets.Length && t>=2+next*3)
                {
                    var card=player.PlayerCombatState.Hand.Cards.First(c=>c.GetType()==targets[next]);
                    var enemy=far?combat.HittableEnemies.Last():combat.HittableEnemies.First();
                    var target=next==0?enemy:null;
                    GD.Print("[test] request ",card.Id.Entry," at ",t," accepted ",card.TryManualPlay(target));
                    next++;
                }
                if(frame==0)Shot("idle");
                foreach(var (name,stamp) in BattleEffects.Events)
                {
                    var since=Time.GetTicksMsec()-stamp;
                    if(!attackShot && name.StartsWith("hit ") && since>=28){Shot("attack");attackShot=true;}
                    if(!guardShot && name=="guard" && since>=140){Shot("defend");guardShot=true;}
                }
                using var im=tree.Root.GetTexture().GetImage();
                if(im.SaveJpg(Path.Combine(path,$"f{frame:D5}.jpg"),.94f)!=Error.Ok)throw new IOException("frame");
                times.WriteLine(t.ToString("F4",System.Globalization.CultureInfo.InvariantCulture));
                frame++;due+=1.0/60;
                if(t>=13)break;
            }
            var events=BattleEffects.Events;
            GD.Print("[test] snap frames ",snapFrames," release frames ",releaseFrames);
            if(releaseFrames==0 || events.Count(e=>e.Name=="snap")!=1 || events.Count(e=>e.Name=="snap end")!=1 ||
               !attackShot || !guardShot || events.Count(e=>e.Name=="launch")!=1 ||
               events.Count(e=>e.Name.StartsWith("hit "))!=1 ||
               events.Count(e=>e.Name=="guard")!=targets.Length-1 ||
               events.Count(e=>e.Name=="matched block sprite")!=targets.Length-1 ||
               layer.GetNode("SkyBack").GetChildCount()!=0 || layer.GetNode("SkyFront").GetChildCount()!=0)
                throw new Exception("Missing, duplicate or lingering effects");
            if(previous<12 || !CombatManager.Instance.History.CardPlaysFinished.Select(e=>e.CardPlay.Card.GetType()).SequenceEqual(targets))
                throw new Exception("Expected one full idle cycle and both completed cards");
            GD.Print("[test] uninterrupted idle_loop, track time ",previous);
            Shot("return");
            GD.Print("[test] finished ",string.Join(",",CombatManager.Instance.History.CardPlaysFinished.Select(e=>e.CardPlay.Card.Id.Entry))," frames ",frame);
            await NGame.Instance.ReturnToMainMenu();
            NGame.Instance.Quit();
        }
        catch(Exception e){GD.PrintErr("[test] ",e);Shot("failure");tree.Quit(1);}
    }
}
