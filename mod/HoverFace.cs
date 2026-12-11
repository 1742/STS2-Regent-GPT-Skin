using Godot;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Nodes.Cards.Holders;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Nodes.Combat;

namespace GPTRegent;

internal static class HoverFace
{
    internal const float FrameScale=.70f;
    internal static readonly Dictionary<Type,string> Cards = new(){
        [typeof(SovereignBlade)]="hp-1", [typeof(SeekingEdge)]="hp-1",
        [typeof(Tyranny)]="disdain", [typeof(MonarchsGaze)]="disdain",
        [typeof(RoyalGamble)]="smug", [typeof(Arsenal)]="smug",
        [typeof(Charge)]="command", [typeof(SevenStars)]="command", [typeof(MeteorShower)]="command",
        [typeof(Guards)]="panic", [typeof(CrashLanding)]="panic",
        [typeof(SwordSage)]="serene", [typeof(TheSmith)]="serene", [typeof(Monologue)]="serene",
        [typeof(DecisionsDecisions)]="ponder", [typeof(BundleOfJoy)]="joy",
        [typeof(BigBang)]="starry", [typeof(Royalties)]="starry", [typeof(Radiate)]="starry", [typeof(Stardust)]="starry",
        [typeof(VoidForm)]="divine", [typeof(TheSealedThrone)]="divine", [typeof(Genesis)]="divine",
        [typeof(LunarBlast)]="dark", [typeof(DyingStar)]="dark", [typeof(Supermassive)]="dark"
    };

    private static string? HandFace(Control? hovered,NCreature hero)
    {
        for(Node? n=hovered;n!=null;n=n.GetParent()){
            if(n is not NHandCardHolder holder)continue;
            var card=holder.CardModel;
            return card?.Pile?.Type==PileType.Hand && card.Owner?.Creature==hero.Entity
                ? Cards.GetValueOrDefault(card.GetType()) : null;
        }
        return null;
    }
    private static readonly Dictionary<string,Texture2D> cache = new();
    internal static Texture2D Texture(string key)
    {
        if(cache.TryGetValue(key,out var value)) return value;
        using var stream=typeof(HoverFace).Assembly.GetManifestResourceStream($"GPTRegent.Hover.{key}.png")
            ?? throw new InvalidOperationException(key);
        using var bytes=new MemoryStream();
        stream.CopyTo(bytes);
        using var image=new Image();
        if(image.LoadPngFromBuffer(bytes.ToArray())!=Error.Ok) throw new InvalidOperationException(key);
        image.GenerateMipmaps();
        value=ImageTexture.CreateFromImage(image);
        value.ResourceName=key;
        return cache[key]=value;
    }

    internal static void Attach(NCreature hero)
    {
        var tree=hero.GetTree();
        var view=hero.GetViewport();
        var face=new Sprite2D {Name="RegentHover",TopLevel=true,Visible=false,ZIndex=40,
            TextureFilter=CanvasItem.TextureFilterEnum.LinearWithMipmaps};
        var orbit=new Sprite2D {Name="Orbit",Position=new Vector2(296,-140)};
        hero.AddChild(face);
        face.AddChild(orbit);
        ulong entered=0,left=0;
        string? pending=null;
        void Tick()
        {
            var now=Time.GetTicksMsec();
            var hp=hero.Entity.CurrentHp;
            var max=hero.Entity.MaxHp;
            if(!SkinSettings.Enabled(SkinSettings.CombatHover) || hp<=0 || max<=0 || !hero.IsVisibleInTree() || Input.IsMouseButtonPressed(MouseButton.Left)){
                pending=null;left=0;face.Hide();return;
            }
            var hit=hero.Hitbox;
            var hovered=view.GuiGetHoveredControl();
            bool over=hovered==hit || (hovered!=null && hit.IsAncestorOf(hovered));
            string? card=over?null:HandFace(hovered,hero);
            string? target=over?"self":card;
            if(target!=pending){pending=target;entered=now;}
            orbit.Rotation=(now%8000)*MathF.Tau/8000;
            if(target==null){
                if(!face.Visible)return;
                if(left==0)left=now;
                if(now-left>=120)face.Hide();
                return;
            }
            left=0;
            if(now-entered<(over?200UL:100UL))return;
            int next=hp*4>=max*3?0:hp*4>=max*2?1:hp*4>=max?2:3;
            string key=card??("hp-"+next);
            if(face.Texture?.ResourceName!=key){
                face.Texture=Texture(key);
                orbit.Texture??=Texture("galaxy");
            }
            var size=view.GetVisibleRect().Size;
            float scale=Math.Min(size.X/1280f,size.Y/720f);
            var feet=hero.Visuals.GetGlobalTransformWithCanvas().Origin;
            float zoom=FrameScale*(over?1f:1.35f);
            var center=feet+(over?new Vector2(-12,-286):new Vector2(218,-246))*scale;
            float half=180*scale*zoom;
            center.X=Math.Clamp(center.X,half,size.X-half);
            center.Y=Math.Max(center.Y,(65+100*zoom)*scale);
            face.GlobalTransform=face.GetCanvasTransform().AffineInverse()*new Transform2D(0,Vector2.One*(scale*.5f*zoom),0,center);
            face.Show();
        }
        tree.ProcessFrame+=Tick;
        face.TreeExiting+=()=>tree.ProcessFrame-=Tick;
    }
}
