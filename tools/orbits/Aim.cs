// COMBAT_TEST only. Runs in the offline clone. No blocking work on the card queue.
using Godot;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Entities.Creatures;
using AstraStudy;
namespace GPTRegent;
internal sealed partial class Motions {
    static Rig? artwork;
    Actor? actor;
    ImageTexture? frame;
    NCardPlay? dragging;
    StrikeRegent? selected;
    // The action queue can start an older strike after the next drag has
    // already begun. Match by instance. Card type or target would collide.
    readonly HashSet<StrikeRegent> illustrated=new(System.Collections.Generic.ReferenceEqualityComparer.Instance);
    float queued;
    NCreature? followed;
    void WatchHover(){
        var manager=NTargetManager.Instance;
        if(manager.IsInSelection&&manager.Get(NTargetManager.PropertyName.HoveredNode).AsGodotObject() is NCreature enemy){
            var centre=enemy.Hitbox.GetGlobalTransformWithCanvas()*(enemy.Hitbox.Size*.5f);
            var face=body.GetGlobalTransformWithCanvas()*new Vector2(-6,-1258);
            var delta=centre-face;
            if(followed!=enemy)GD.Print("[orbit] sight ",Engine.GetProcessFrames()," vector=",delta);
            actor!.Sight(delta.X,-delta.Y,followed!=enemy);
            followed=enemy;
        }else if(followed!=null){
            followed=null;actor!.LoseTarget();
        }
    }
    bool live;
    internal bool SoftRim=>DisplayStrike&&actor!.Round>=6;
    bool DisplayStrike=>live&&actor?.Phase=="fire";
    void LoadAim(){
        if(!SkinSettings.Alternate)return;
        int id=int.Parse(System.Environment.GetEnvironmentVariable("GPT_ORBITS")!);
        artwork??=Rig.Load(Path.GetFullPath("../../astra-orbits"));
        int round=int.Parse(System.Environment.GetEnvironmentVariable("GPT_ROUND")??"3");
        actor=new Actor(artwork,id,round,new AstraStudy.Canvas(artwork,592,664,664f/1980));
        GD.Print("[orbit] v0",id," / ",round);
    }
    void Begin(){
        if(live)return;
        var track=State.Call("get_current",0).AsGodotObject();
        actor!.Reset(track.Call("get_track_time").AsSingle()%24);
        if(actor.Round>=6){
            actor.Stars=8+clock;actor.Draw();
            actor.HomeBias=new System.Numerics.Vector2(orb.Position.X,-orb.Position.Y)/.205f-actor.Orb;
        }
        actor.Draw();live=true;
        body.Hide();orb.Hide();
    }
    void Present(){
        actor!.Draw();
        var c=actor.canvas;
        using var pixels=Image.CreateFromData(c.W,c.H,false,Image.Format.Rgba8,c.Finish());
        if(frame==null)frame=ImageTexture.CreateFromImage(pixels);
        else frame.Update(pixels);
        action.Texture=frame;action.RegionRect=new Rect2(0,0,c.W,c.H);
        action.Scale=Vector2.One*(.205f/c.Scale);
        action.Offset=new Vector2(-c.Origin.X,-c.Origin.Y);
        action.SetMeta("frame",Mathf.RoundToInt(actor.Age*60));
        action.SetMeta("clip",actor.Phase=="fire"?"strike":actor.Phase);
        action.Show();orb.Hide();body.Hide();
    }
    void ResetAim(){
        selected=null;dragging=null;queued=0;
        if(!live)return;
        live=false;
        State.Call("get_current",0).AsGodotObject().Call("set_track_time",actor!.Time);
        body.Show();body.Call("update_skeleton",0f);
        action.Hide();orb.Show();Show(orb,"orb",clock);
        orb.Position=new Vector2(palm.Call("get_world_x").AsSingle(),-Math.Abs(palm.Call("get_world_y").AsSingle()))*.205f+
                     new Vector2(0,-32.53f+1.29f*MathF.Sin(clock*MathF.PI/2));
        GD.Print("[orbit] return ",actor.Phase," time=",actor.Time);
    }
    internal void Impact(){
        if(!live||actor==null||actor.Round<8||actor.Phase=="recoil"){Clear();return;}
        selected=null;dragging=null;queued=0;
        GD.Print("[orbit] recoil from ",actor.Phase," at ",actor.Age);
        actor.Recoil();
    }
    internal void Aim(Creature owner,float dt,float rate,bool hurt){
        if(actor==null||current!=null||!owner.IsAlive)return;
        if(live&&actor.Phase=="recoil"){
            actor.Tick(dt);
            if(actor.Phase=="idle")ResetAim();else Present();
            return;
        }
        if(hurt)return;
        var hand=NCombatRoom.Instance?.Ui?.Hand;
        var play=hand?.InCardPlay==true?hand.GetChildren().OfType<NCardPlay>().FirstOrDefault(n=>!n.IsQueuedForDeletion()):null;
        if(play!=null && play!=dragging && play.Holder?.CardNode?.Model is StrikeRegent card && card.Owner.Creature==owner){
            Begin();
            GD.Print("[orbit] aim from ",actor.Phase," at ",actor.Age);
            illustrated.Remove(card);
            dragging=play;selected=card;queued=0;followed=null;
            if(actor.Round>=15)actor.LoseTarget();actor.Aim();
            play.Finished+=ok=>{
                if(dragging!=play)return;
                dragging=null;queued=ok?.7f:0;
                GD.Print("[orbit] finished ",ok," at ",actor.Age," ready=",actor.Ready);
                if(ok&&actor.Round>=13&&live&&ReferenceEquals(selected,card)){
                    illustrated.Add(card);
                    GD.Print("[orbit] queued visual frame=",Engine.GetProcessFrames()," pending=",illustrated.Count);
                    ReleaseStrike(card);
                }
            };
        }
        if(!live)return;
        if(dragging!=null&&play!=dragging)dragging=null;
        queued=Math.Max(0,queued-dt);
        if(actor.Phase=="aim"&&dragging==null&&queued<=0){
            actor.Cancel();selected=null;
            GD.Print("[orbit] cancel ",actor.Ready);
        }
        if(actor.Round>=15&&actor.Phase=="aim"&&dragging!=null)WatchHover();
        actor.Tick(dt*(actor.Phase=="fire"?rate:1));
        if(actor.Phase=="idle"){ResetAim();return;}
        if(actor.Round>=6)actor.Stars=8+clock;
        Present();
    }
    internal void Commit(StrikeRegent card){
        if(illustrated.Remove(card)){
            GD.Print("[orbit] queued start frame=",Engine.GetProcessFrames()," pending=",illustrated.Count);
            return;
        }
        ReleaseStrike(card);
    }
    void ReleaseStrike(StrikeRegent card){
        if(actor==null){Play("attack",true);return;}
        if(current!=null)Clear();
        Begin();
        GD.Print("[orbit] fire from ",actor.Phase," at ",actor.Age," ready=",actor.Ready," same=",selected==card);
        actor.Fire();
        if(selected==card){selected=null;dragging=null;queued=0;}
    }
}
