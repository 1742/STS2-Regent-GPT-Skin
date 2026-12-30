#if WARDROBE
using Godot;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.CommonUi;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Screens.Overlays;
using MegaCrit.Sts2.Core.Runs;
using MegaCrit.Sts2.Core.Multiplayer.Game;
namespace GPTRegent;

internal sealed partial class Motions {
    // Preserve the shared Spine clock and the named orb used by card effects.
    internal void Park(){
        Artwork.Hide();orb.Hide();action.Hide();
        orb.Name="StoredOrb";action.Name="StoredAction";
    }
    internal void Wake(Motions previous){
        orb.Name="Orrery";action.Name="Action";
        clock=previous.clock;
        idleAge=clock;
        lord?.ResumeWritingIdle(8f+clock);
        Artwork.Show();orb.Show();Step(0,1);StepC1(0,false,1);
    }
    internal bool IdleForSwap=>current==null && !live;
}
internal static partial class Execution {
    internal static bool InFilm=>layer!=null||waiting.Count>0;
}
internal sealed partial class BattleEffects {
    private Motions? spare;
    private void PrepareSecond(){
        if(owner.CombatState?.Players.Count!=1||RunManager.Instance.NetService.Type!=NetGameType.Singleplayer)return;
        var save=SkinSettings.LocalLook;
        try{
            SkinSettings.LocalLook=!SkinSettings.Alternate;
            body.Modulate=Colors.White;
            spare=new Motions(layer,body);
            if(SkinSettings.Alternate)spare.EnableC1();else spare.EnableLord(layer);
            spare.Park();
        }finally{body.Modulate=Colors.Transparent;SkinSettings.LocalLook=save;}
    }
    internal static void Swap(NCreature hero){
        var h=Active[hero.Entity];
        if(h.spare==null)return;
        h.motions.Park();
        SkinSettings.LocalLook=!SkinSettings.Alternate;
        (h.motions,h.spare)=(h.spare,h.motions);
        h.motions.Wake(h.spare);
    }
    internal static bool CanSwap(NCreature hero){
        if(!Active.TryGetValue(hero.Entity,out var h)||h.spare==null||h.death!=null)return false;
        if(h.hurting||h.closingEyes||!h.motions.IdleForSwap)return false;
        foreach(var fx in h.playing)if(fx is not Blades {Attacking:false})return false;
        return true;
    }
}

internal static class Wardrobe {
    static readonly SystemFont font=new(){FontNames=new[]{"Arial Black","Arial"},FontWeight=900};
    static readonly SystemFont condensed=new(){FontNames=new[]{"Impact","Arial Black"},FontWeight=800};
    static void Draw(Control c,bool pending,bool over){
        var ink=new Color("100d1b");var paper=new Color("fff7e9");var red=new Color("ff2049");
        void Poly(Color col,params int[] a)=>c.DrawColoredPolygon(Enumerable.Range(0,a.Length/2).Select(i=>new Vector2(a[2*i],a[2*i+1])).ToArray(),col);
        Poly(ink,-6,35,19,12,44,16,122,-2,113,17,140,9,122,48,27,61,24,47);
        Poly(red,-10,32,35,11,48,20,134,2,113,51,37,54,33,44,10,51,17,36);
        Poly(paper,5,34,22,19,42,19,129,7,116,45,29,55,27,43);
        Poly(over?red:ink,14,33,34,22,124,11,112,42,33,51,31,38);
        for(int i=0;i<4;i++)Poly(ink,114+i*4,50-i,120+i*4,42-i,123+i*4,42-i);
        Poly(ink,4,17,20,20,28,6,30,20,46,15,35,29,43,37,29,35,21,48,20,35,3,41,14,29);
        Poly(paper,12,22,22,24,26,14,27,25,38,20,29,29,35,34,26,31,23,40,22,31,12,36,19,28);
        Poly(red,20,26,25,23,29,28,23,32);
        c.DrawSetTransform(new Vector2(38,46),-.118f);
        string label=SkinSettings.Alternate?"LORD":"ASTRA";
        int size=24;
        float width=condensed.GetStringSize(label,fontSize:size).X;
        c.DrawString(condensed,new Vector2((74-width)/2,0),label,HorizontalAlignment.Left,-1,size,paper);
        c.DrawSetTransform(new Vector2(38,5),-.075f);
        Poly(ink,-3,-2,63,-2,56,14,-8,16);
        Poly(paper,0,0,57,0,53,12,-4,13);
        c.DrawString(font,new Vector2(4,10),pending?"WAIT":"SWAP",HorizontalAlignment.Left,-1,11,ink);
    }
    public static void Attach(NCreature hero){
        var root=hero.Visuals;
        if(root.HasNode("LookHud")||hero.Entity.CombatState?.Players.Count!=1||RunManager.Instance.NetService.Type!=NetGameType.Singleplayer)return;
        var hud=new CanvasLayer{Name="LookHud",Layer=6};root.AddChild(hud);
        var c=new Control{Name="LookTicket",Size=new Vector2(130,53),Visible=false,MouseFilter=Control.MouseFilterEnum.Stop,MouseDefaultCursorShape=Control.CursorShape.PointingHand};
        hud.AddChild(c);
        var tree=hero.GetTree();var view=hero.GetViewport();
        bool pending=false,pressed=false,over=false;
        ulong until=0;
        bool Usable()=>
#if VOID_LORD
            !BattleEffects.InForm(hero.Entity)&&
#endif
            hero.IsVisibleInTree()&&hero.Entity.IsAlive&&!hero.IsPlayingDeathAnimation&&
            !tree.Paused&&Engine.TimeScale>0&&!Execution.InFilm&&CombatManager.Instance.IsInProgress&&!CombatManager.Instance.IsPaused&&
            !RunManager.Instance.IsPaused&&NModalContainer.Instance?.OpenModal==null&&(NOverlayStack.Instance?.ScreenCount??0)==0&&
            NCombatRoom.Instance?.Ui?.Hand?.InCardPlay==false&&!NTargetManager.Instance.IsInSelection&&AppearanceOwner.Active(hero.Entity.Player);
        c.Draw+=()=>Draw(c,pending,over);
        c.GuiInput+=ev=>{
            if(ev is not InputEventMouseButton {ButtonIndex:MouseButton.Left} click)return;
            c.AcceptEvent();
            if(click.Pressed){pressed=Usable();return;}
            if(pressed&&new Rect2(Vector2.Zero,c.Size).HasPoint(click.Position)&&Usable()){
                pending=!pending;c.QueueRedraw();
            }
            pressed=false;
        };
        void Tick(){
            if(!GodotObject.IsInstanceValid(c)||!c.IsInsideTree())return;
            if(!Usable()){c.Hide();until=0;pressed=false;return;}
            var hover=view.GuiGetHoveredControl();var hit=hero.Hitbox;
            var now=Time.GetTicksMsec();
            bool focus=hover==hit||(hover!=null&&hit.IsAncestorOf(hover));
            if(over!=(hover==c)){over=hover==c;c.QueueRedraw();}
            var size=view.GetVisibleRect().Size;
            float scale=Math.Min(size.X/1280,size.Y/720);
            // Allow the pointer to cross the space between the hero and the ticket.
            if(c.Visible && new Rect2(c.Position-new Vector2(80,5)*scale,new Vector2(212,128)*scale).HasPoint(view.GetMousePosition()))until=now+200;
            if(focus||over)until=now+410;
            if(focus&&!c.Visible){
                var feet=root.GetGlobalTransformWithCanvas().Origin;
                c.Scale=Vector2.One*scale;
                c.Position=(feet+new Vector2(90,-291)*scale).Clamp(Vector2.One*12,size-new Vector2(146,66)*scale);
            }
            c.Visible=until>now;
            if(pending&&BattleEffects.CanSwap(hero)&&!RunManager.Instance.ActionExecutor.IsRunning){
                pending=false;c.QueueRedraw();
                BattleEffects.Swap(hero);
            }
        }
        tree.ProcessFrame+=Tick;
        hud.TreeExiting+=()=>{tree.ProcessFrame-=Tick;SkinSettings.LocalLook=null;};
    }
}
#endif
