using Godot;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Entities.Creatures;
using AstraStudy;
using MegaCrit.Sts2.Core.Models;
namespace GPTRegent;
internal sealed partial class Motions {
    static Rig? cachedRig;
    Actor? actor,strikeActor,skillActor;
    ImageTexture? frame;
    NCardPlay? dragging;
    CardModel? selected;
    // The action queue can start an older strike after the next drag has
    // already begun. Match by instance. Card type or target would collide.
    readonly HashSet<CardModel> illustrated=new(System.Collections.Generic.ReferenceEqualityComparer.Instance);
    float queued;
    NCreature? followed;
    void WatchHover(){
        var manager=NTargetManager.Instance;
        if(manager.IsInSelection&&manager.Get(NTargetManager.PropertyName.HoveredNode).AsGodotObject() is NCreature enemy){
            var centre=enemy.Hitbox.GetGlobalTransformWithCanvas()*(enemy.Hitbox.Size*.5f);
            var face=body.GetGlobalTransformWithCanvas()*new Vector2(-6,-1258);
            var delta=centre-face;
            actor!.Sight(delta.X,-delta.Y,followed!=enemy);
            followed=enemy;
        }else if(followed!=null){
            followed=null;actor!.LoseTarget();
        }
    }
    bool live;
    internal bool SoftRim=>DisplayStrike&&actor!.Round>=6;
    bool DisplayStrike=>live&&actor==strikeActor&&actor?.Phase=="fire";
    void LoadAim(){
        bool lord=!SkinSettings.Alternate;
        if(cachedRig==null || cachedRig.lord!=lord)
            cachedRig=Rig.Load(lord?"lord":"astra");
        var artwork=cachedRig;
        const int id=69,round=27;
        var canvas=new AstraStudy.Canvas(artwork,592,664,664f/1980);
        actor=strikeActor=new Actor(artwork,id,round,canvas);
        skillActor=new Actor(artwork,80,1,canvas);
    }
    // Follow the shared motion mapping, including generated cards and TheBomb.
    // Dragon transformations take over at the attack event, not during drag.
    static bool GenericAttack(CardModel card)=>Select(card)=="attack";
    static bool DragonCard(CardModel card)=>card is Hegemony or Devastate or
        CrashLanding or CrushUnder or KnockoutBlow or KinglyPunch or KinglyKick;
    internal bool HasActor=>strikeActor!=null;
    void Begin(CardModel card){
        var next=GenericAttack(card)?strikeActor:skillActor;
        if(actor!=next){ResetAim();actor=next;}
        if(live)return;
        var track=State.Call("get_current",0).AsGodotObject();
        actor!.Reset(track.Call("get_track_time").AsSingle()%24);
        if(actor.Round>=6){
            actor.Stars=8+clock;actor.Draw();
            actor.HomeBias=new System.Numerics.Vector2(orb.Position.X,-orb.Position.Y)/.205f-actor.Orb;
        }
        // An automatic play may arrive after this frame's Aim tick.
        // Present switches both sprites once the actor texture is ready.
        actor.Draw();live=true;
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
        action.SetMeta("orbit_actor",actor.Id);
        action.SetMeta("clip",actor.Phase=="fire"?(actor==skillActor?"skill":"strike"):actor.Phase);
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
    }
    internal void Impact(){
        if(!live||actor==null||(actor!=skillActor&&actor.Round<8)||actor.Phase=="recoil"){Clear();return;}
        selected=null;dragging=null;queued=0;
        actor.Recoil();
    }
    internal void Aim(Creature owner,float dt,float rate,bool hurt,bool effects){
        if(actor==null||current!=null||!owner.IsAlive)return;
        if(live&&actor.Phase=="recoil"){
            actor.Tick(dt);
            if(actor.Phase=="idle")ResetAim();else Present();
            return;
        }
        if(hurt)return;
        var hand=NCombatRoom.Instance?.Ui?.Hand;
        var play=hand?.InCardPlay==true?hand.GetChildren().OfType<NCardPlay>().FirstOrDefault(n=>!n.IsQueuedForDeletion()):null;
        if(play!=null && play!=dragging && play.Holder?.CardNode?.Model is CardModel card &&
           card.Owner.Creature==owner && ((GenericAttack(card) && !(effects && DragonCard(card))) ||
                                        Select(card)=="skill")){
            Begin(card);
            illustrated.Remove(card);
            dragging=play;selected=card;queued=0;followed=null;
            if(actor.Round>=15)actor.LoseTarget();actor.Aim();
            play.Finished+=ok=>{
                if(dragging!=play)return;
                dragging=null;queued=ok?.7f:0;
                if(ok&&(actor==skillActor||actor.Round>=13)&&live&&ReferenceEquals(selected,card)){
                    illustrated.Add(card);
                    ReleaseCard(card);
                }
            };
        }
        if(!live)return;
        if(dragging!=null&&play!=dragging)dragging=null;
        queued=Math.Max(0,queued-dt);
        if(actor.Phase=="aim"&&dragging==null&&queued<=0){
            actor.Cancel();selected=null;
        }
        if(actor.Round>=15&&actor.Phase=="aim"&&dragging!=null)WatchHover();
        actor.Tick(dt*(actor.Phase=="fire"?rate:1));
        if(actor.Phase=="idle"){ResetAim();return;}
        if(actor.Round>=6)actor.Stars=8+clock;
        Present();
    }
    internal void Commit(CardModel card){
        if(illustrated.Remove(card)){
            return;
        }
        ReleaseCard(card);
    }
    void ReleaseCard(CardModel card){
        if(actor==null){Play(Select(card)!,card is StrikeRegent);return;}
        if(current!=null)Clear();
        Begin(card);
        actor.Fire();
        if(selected==card){selected=null;dragging=null;queued=0;}
    }
}
