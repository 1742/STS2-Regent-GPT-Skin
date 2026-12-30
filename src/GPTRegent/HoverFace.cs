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
        [typeof(SovereignBlade)]="blade", [typeof(SeekingEdge)]="blade",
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

    // One animation clock and pivot for all A2 panels, including room illustrations.
    internal sealed class Bubble
    {
        internal readonly Sprite2D Face;
        private readonly Sprite2D orbit=new(){Name="Orbit",Position=new Vector2(296,-140)};
        private static readonly Vector2 pivot=new(52-360,343-200);
        private double now,entered,opened,dt;
        private float opacity,pop;
        private string? pending;

        internal Bubble(string name,int z)
        {
            Face=new Sprite2D{Name=name,TopLevel=true,Visible=false,ZIndex=z,
                TextureFilter=CanvasItem.TextureFilterEnum.LinearWithMipmaps};
            Face.AddChild(orbit);
        }
        internal void Reset()
        {
            pending=null;
            Face.Hide();
        }
        internal bool Ready(string? target,int delay=200,bool swap=false)
        {
            var face=Face;
            dt=face.GetProcessDeltaTime()*1000;
            now+=dt;
            if(target!=pending){pending=target;entered=now;}
            return target!=null && (swap || now-entered>=delay);
        }
        internal void Show(string key,bool restart=false)
        {
            if(Face.Texture?.ResourceName!=key){
                Face.Texture=Texture(key);
                orbit.Texture??=Texture("galaxy");
            }
            if(!Face.Visible || restart){
                opened=now;
                opacity=1;
                Face.Show();
            }
        }
        internal bool Animate()
        {
            var face=Face;
            if(!face.Visible)return false;
            // Bridge small gaps between cards. Re-entry reverses an unfinished fade.
            opacity=pending==null
                ? 1-Math.Clamp((float)(now-entered-120)/80,0,1)
                : Math.Min(1,opacity+(float)dt/80);
            if(opacity<=0){face.Hide();return false;}
            float t=Math.Min(1,(float)(now-opened)/180);
            pop=t<.68f ? 1.03f-.22f*MathF.Pow(1-t/.68f,3)
                             : 1+.03f*MathF.Pow((1-t)/.32f,2);
            face.Modulate=new Color(1,1,1,opacity*(1-MathF.Pow(Math.Max(0,1-2*t),3)));
            orbit.Rotation=(float)(now%8000)*MathF.Tau/8000;
            return true;
        }
        internal void Place(Vector2 center,Vector2 size,float scale,float zoom,float top,bool clampBottom=false)
        {
            float unit=scale*.5f*zoom;
            center+=pivot*((1-pop)*unit);
            float half=180*scale*zoom*pop;
            center.X=Math.Clamp(center.X,half,size.X-half);
            float height=100*scale*zoom*pop;
            center.Y=Math.Max(center.Y,top*scale+height);
            if(clampBottom)center.Y=Math.Min(center.Y,size.Y-height);
            Face.GlobalTransform=Face.GetCanvasTransform().AffineInverse()*new Transform2D(0,Vector2.One*(unit*pop),0,center);
        }
    }

    internal static void Attach(NCreature hero)
    {
        var tree=hero.GetTree();
        var view=hero.GetViewport();
        var bubble=new Bubble("RegentHover",40);
        var face=bubble.Face;
        hero.AddChild(face);
        hero.Visuals.TreeExiting+=()=>{if(GodotObject.IsInstanceValid(face))face.QueueFree();};
        bool showingHero=false;
        void Tick()
        {
#if VOID_LORD
            if(BattleEffects.InForm(hero.Entity)){
                bubble.Reset();return;
            }
#endif
            var hp=hero.Entity.CurrentHp;
            var max=hero.Entity.MaxHp;
            if(!SkinSettings.Enabled(SkinSettings.CombatHover) || hp<=0 || max<=0 || !hero.IsVisibleInTree() || Input.IsMouseButtonPressed(MouseButton.Left)){
                bubble.Reset();return;
            }
            var hit=hero.Hitbox;
            var hovered=view.GuiGetHoveredControl();
            bool over=hovered==hit || (hovered!=null && hit.IsAncestorOf(hovered));
            string? card=over?null:HandFace(hovered,hero);
            bool swapCard=card!=null && face.Visible && !showingHero;
            if(bubble.Ready(over?"self":card,over?200:100,swapCard)){
                int next=hp*4>=max*3?0:hp*4>=max*2?1:hp*4>=max?2:3;
                bubble.Show(card??("hp-"+next),showingHero!=over);
                showingHero=over;
            }
            if(!bubble.Animate())return;
            var size=view.GetVisibleRect().Size;
            float scale=Math.Min(size.X/1280f,size.Y/720f);
            var feet=hero.Visuals.GetGlobalTransformWithCanvas().Origin;
            float zoom=FrameScale*(showingHero?1f:1.35f);
            var center=feet+(showingHero?new Vector2(-12,-286):new Vector2(218,-246))*scale;
            bubble.Place(center,size,scale,zoom,65);
        }
        tree.ProcessFrame+=Tick;
        face.TreeExiting+=()=>tree.ProcessFrame-=Tick;
    }
}
