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
        // Sprite coordinates relative to the centre of the 720 x 400 frame.
        var pivot=new Vector2(52-360,343-200);
        double now=0,entered=0,opened=0;
        float opacity=0;
        bool showingHero=false;
        string? pending=null;
        void Tick()
        {
            double dt=face.GetProcessDeltaTime()*1000;
            now+=dt;
            var hp=hero.Entity.CurrentHp;
            var max=hero.Entity.MaxHp;
            if(!SkinSettings.Enabled(SkinSettings.CombatHover) || hp<=0 || max<=0 || !hero.IsVisibleInTree() || Input.IsMouseButtonPressed(MouseButton.Left)){
                pending=null;face.Hide();return;
            }
            var hit=hero.Hitbox;
            var hovered=view.GuiGetHoveredControl();
            bool over=hovered==hit || (hovered!=null && hit.IsAncestorOf(hovered));
            string? card=over?null:HandFace(hovered,hero);
            string? target=over?"self":card;
            if(target!=pending){pending=target;entered=now;}
            bool swapCard=card!=null && face.Visible && !showingHero;
            if(target!=null && (swapCard || now-entered>=(over?200:100))){
                int next=hp*4>=max*3?0:hp*4>=max*2?1:hp*4>=max?2:3;
                string key=card??("hp-"+next);
                if(face.Texture?.ResourceName!=key){
                    face.Texture=Texture(key);
                    orbit.Texture??=Texture("galaxy");
                }
                if(!face.Visible || showingHero!=over){
                    opened=now;
                    opacity=1;
                }
                showingHero=over;
                face.Show();
            }
            if(!face.Visible)return;
            // Bridge small gaps between cards. Re-entry reverses an unfinished fade.
            opacity=target==null
                ? 1-Math.Clamp((float)(now-entered-120)/80,0,1)
                : Math.Min(1,opacity+(float)dt/80);
            if(opacity<=0){face.Hide();return;}
            float t=Math.Min(1,(float)(now-opened)/180);
            float pop=t<.68f ? 1.03f-.22f*MathF.Pow(1-t/.68f,3)
                             : 1+.03f*MathF.Pow((1-t)/.32f,2);
            face.Modulate=new Color(1,1,1,opacity*(1-MathF.Pow(Math.Max(0,1-2*t),3)));
            orbit.Rotation=(float)(now%8000)*MathF.Tau/8000;
            var size=view.GetVisibleRect().Size;
            float scale=Math.Min(size.X/1280f,size.Y/720f);
            var feet=hero.Visuals.GetGlobalTransformWithCanvas().Origin;
            float zoom=FrameScale*(showingHero?1f:1.35f);
            var center=feet+(showingHero?new Vector2(-12,-286):new Vector2(218,-246))*scale;
            float unit=scale*.5f*zoom;
            center+=pivot*((1-pop)*unit);
            float half=180*scale*zoom*pop;
            center.X=Math.Clamp(center.X,half,size.X-half);
            center.Y=Math.Max(center.Y,(65+100*zoom*pop)*scale);
            face.GlobalTransform=face.GetCanvasTransform().AffineInverse()*new Transform2D(0,Vector2.One*(unit*pop),0,center);
        }
        tree.ProcessFrame+=Tick;
        face.TreeExiting+=()=>tree.ProcessFrame-=Tick;
    }
}
