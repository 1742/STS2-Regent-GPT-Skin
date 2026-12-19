using Godot;
using MegaCrit.Sts2.Core.Nodes.RestSite;
using MegaCrit.Sts2.Core.Nodes.Rooms;

namespace GPTRegent;

internal static class DailyHover
{
    private static readonly string[] pictures={"mini","moon","coin","limit-5h","meteor","marshmallow","pelican","defense"};
    private static readonly Random rng=new();
    private static int remaining;
    private static string? last;

    // Separate cosmetic randomness from the run. Avoid a repeat across shuffle boundaries too.
    private static string Pick()
    {
        if(remaining==0)remaining=pictures.Length;
        int i;
        do i=rng.Next(remaining);while(pictures[i]==last);
        last=pictures[i];
        pictures[i]=pictures[--remaining];
        pictures[remaining]=last;
        return "daily-"+last;
    }

    internal static void Attach(Node2D sprite)
    {
        if(!GodotObject.IsInstanceValid(sprite)||!sprite.IsInsideTree())return;
        var actor=(Node2D)sprite.GetParent();
        var rest=actor as NRestSiteCharacter;
        var tree=actor.GetTree();
        var view=actor.GetViewport();
        var hit=rest?.Hitbox??new Control{Name="DailyHit",MouseFilter=Control.MouseFilterEnum.Pass,
            Position=new Vector2(-130,-480),Size=new Vector2(240,480)};
        if(rest==null)actor.AddChild(hit);
        var bubble=new HoverFace.Bubble("DailyHover",35);
        var panel=bubble.Face;
        void Tick()
        {
            bool blocked=!SkinSettings.Enabled(SkinSettings.RoomHover) || !actor.IsVisibleInTree() || Input.IsMouseButtonPressed(MouseButton.Left)
                || (rest==null && NMerchantRoom.Instance?.Inventory?.IsOpen!=false);
            if(blocked){bubble.Reset();return;}
            var hovered=view.GuiGetHoveredControl();
            bool over=hovered==hit || (hovered!=null && hit.IsAncestorOf(hovered));
            if(bubble.Ready(over?"room":null) && !panel.Visible)bubble.Show(Pick());
            if(!bubble.Animate())return;
            var size=view.GetVisibleRect().Size;
            float s=Math.Min(size.X/1280,size.Y/720);
            var anchor=hit.GetGlobalTransformWithCanvas()*(hit.Size*.5f);
            float side=anchor.X>size.X*.58f?-1:1;
            var center=anchor+new Vector2(side*(rest==null?218:365),rest==null?-112:24)*s;
            bubble.Place(center,size,s,HoverFace.FrameScale,54,clampBottom:true);
        }
        // Reparenting the merchant takes the same panel out of the tree and back in.
        panel.TreeEntered+=()=>{
            tree=actor.GetTree();
            view=actor.GetViewport();
            tree.ProcessFrame+=Tick;
        };
        panel.TreeExiting+=()=>{
            tree.ProcessFrame-=Tick;
            bubble.Reset();
        };
        actor.AddChild(panel);
    }
}
