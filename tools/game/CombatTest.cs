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
