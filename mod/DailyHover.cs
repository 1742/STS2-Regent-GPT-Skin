using Godot;
using MegaCrit.Sts2.Core.Nodes.RestSite;
using MegaCrit.Sts2.Core.Nodes.Rooms;

namespace GPTRegent;

internal static class DailyHover
{
    private static readonly string[] pictures={"mini","reasoning","context","limit-5h","cared","overworked","pelican","defense"};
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
        var panel=new Sprite2D{Name="DailyHover",TopLevel=true,Visible=false,ZIndex=35,
            TextureFilter=CanvasItem.TextureFilterEnum.LinearWithMipmaps};
        var orbit=new Sprite2D{Name="Orbit",Position=new Vector2(357,-232)};
        panel.AddChild(orbit);
        ulong enter=0,leave=0;
        void Tick()
        {
            var now=Time.GetTicksMsec();
            bool blocked=!SkinSettings.Enabled(SkinSettings.RoomHover) || !actor.IsVisibleInTree() || Input.IsMouseButtonPressed(MouseButton.Left)
                || (rest==null && NMerchantRoom.Instance?.Inventory?.IsOpen!=false);
            if(blocked){enter=leave=0;panel.Hide();return;}
            var hovered=view.GuiGetHoveredControl();
            if(hovered==hit || (hovered!=null && hit.IsAncestorOf(hovered))){
                leave=0;
                if(enter==0)enter=now;
                if(!panel.Visible && now-enter>=200){
                    panel.Texture=HoverFace.Texture(Pick());
                    orbit.Texture??=HoverFace.Texture("galaxy");
                    panel.Show();
                }
            }else{
                enter=0;
                if(leave==0)leave=now;
                if(now-leave>=120)panel.Hide();
            }
            if(!panel.Visible)return;
            var size=view.GetVisibleRect().Size;
            float s=Math.Min(size.X/1280,size.Y/720);
            var anchor=hit.GetGlobalTransformWithCanvas()*(hit.Size*.5f);
            float side=anchor.X>size.X*.58f?-1:1;
            var center=anchor+new Vector2(side*(rest==null?218:365),rest==null?-112:24)*s;
            float frame=s*HoverFace.FrameScale;
            center.X=Math.Clamp(center.X,215*frame,size.X-215*frame);
            center.Y=Math.Clamp(center.Y,54*s+150*frame,size.Y-150*frame);
            panel.GlobalTransform=panel.GetCanvasTransform().AffineInverse()*new Transform2D(0,Vector2.One*(frame*.5f),0,center);
            orbit.Rotation=(now%8000)*MathF.Tau/8000;
        }
        // Reparenting the merchant takes the same panel out of the tree and back in.
        panel.TreeEntered+=()=>{
            tree=actor.GetTree();
            view=actor.GetViewport();
            tree.ProcessFrame+=Tick;
        };
        panel.TreeExiting+=()=>{
            tree.ProcessFrame-=Tick;
            enter=leave=0;
            panel.Hide();
        };
        actor.AddChild(panel);
    }
}
