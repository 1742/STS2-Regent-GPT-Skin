using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Context;
using MegaCrit.Sts2.Core.Models.Characters;
using MegaCrit.Sts2.Core.Nodes.Combat;

namespace GPTRegentUI;

internal static class CombatHud
{
    private static readonly Dictionary<string,ImageTexture> art=new();
    private const CanvasItem.TextureFilterEnum Filter=CanvasItem.TextureFilterEnum.LinearWithMipmaps;

    internal static void Init(){
        try{
            foreach(var name in new[]{"turn","glow","draw","discard","drawCount","discardCount","ring","cards"}){
                using var source=typeof(CombatHud).Assembly.GetManifestResourceStream($"GPTRegent.Piles.{name}.png")
                    ?? throw new IOException(name);
                using var bytes=new MemoryStream();
                source.CopyTo(bytes);
                using var image=new Image();
                if(image.LoadPngFromBuffer(bytes.ToArray())!=Error.Ok)throw new IOException(name);
                image.FixAlphaEdges();
                image.GenerateMipmaps();
                art[name]=ImageTexture.CreateFromImage(image);
            }
            new Harmony("gpt.regent.cosmetic.hud").Patch(AccessTools.Method(typeof(NCombatUi),nameof(NCombatUi.Activate)),
                postfix:new HarmonyMethod(typeof(CombatHud),nameof(Apply)));
        }catch(Exception e){GD.PushError("[GPTRegentUI] HUD init ",e);}
    }

    private static void Apply(NCombatUi __instance,CombatState __0){
        var ui=__instance;
        if(LocalContext.GetMe(__0)?.Character is not Regent||ui.HasMeta("gpt_hud_watch"))return;
        ui.SetMeta("gpt_hud_watch",true);
        var tree=ui.GetTree();
        bool? current=null;
        var restore=new Stack<Action>();
        void Sync(){
            bool active=GPTRegent.AppearanceOwner.Active();
            if(current==active)return;
            var first=current==null;
            current=active;
            try{
                while(restore.TryPop(out var undo))undo();
                if(active&&SkinSettings.Enabled(SkinSettings.Hud))Install(ui,restore);
                if(!first){
                    Counters.Refresh(ui.EnergyCounterContainer,active);
                    CardFrames.Refresh(ui.Hand);
                }
            }catch(Exception e){GD.PushError("[GPTRegentUI] switch ",e);}
        }
        Sync();
        if(GPTRegent.AppearanceOwner.Managed){
            tree.ProcessFrame+=Sync;
            ui.TreeExiting+=()=>{tree.ProcessFrame-=Sync;ui.RemoveMeta("gpt_hud_watch");};
        }
    }

    private static void Install(NCombatUi ui,Stack<Action> restore){
        var button=ui.EndTurnButton;
        void Cache(string key,string name){
            var old=button.Get(key).As<Texture2D>();
            var own=art[name];
            button.Set(key,own);
            restore.Push(()=>{
                if(GodotObject.IsInstanceValid(button)&&button.Get(key).As<Texture2D>()==own)button.Set(key,old);
            });
        }
        void Set(Node root,string path,string? name){
            var image=root.GetNode<TextureRect>(path);
            var old=image.Texture;
            var filter=image.TextureFilter;
            var own=name==null?null:art[name];
            image.Texture=own;
            if(own!=null)image.TextureFilter=Filter;
            restore.Push(()=>{
                if(!GodotObject.IsInstanceValid(image))return;
                if(image.Texture==own)image.Texture=old;
                if(own!=null&&image.TextureFilter==Filter)image.TextureFilter=filter;
            });
        }
        Cache("_normalTexture","turn");
        Cache("_glowTexture","glow");
        Set(button,"Visuals/Image","turn");
        Set(button,"Visuals/Glow","glow");
        Set(button,"Visuals/GlowVfx","glow");
        Set(ui.DrawPile,"Icon","draw");
        Set(ui.DrawPile,"CountContainer/Background","drawCount");
        Set(ui.DiscardPile,"Icon","discard");
        Set(ui.DiscardPile,"CountContainer/Background","discardCount");
        var icon=ui.ExhaustPile.GetNode<TextureRect>("Icon");
        Set(ui.ExhaustPile,"Icon",null);
        Sprite2D Layer(string name,string texture){
            var sprite=new Sprite2D{Name=name,Texture=art[texture],TextureFilter=Filter,
                Position=new Vector2(40,40),Scale=Vector2.One*.25f};
            icon.AddChild(sprite);
            restore.Push(()=>{
                if(!GodotObject.IsInstanceValid(sprite))return;
                sprite.GetParent()?.RemoveChild(sprite);
                sprite.QueueFree();
            });
            return sprite;
        }
        var ring=Layer("GPTRing","ring");
        Layer("GPTCards","cards");
        ring.CreateTween().SetLoops().TweenProperty(ring,"rotation",Mathf.Tau,18).From(0f);
    }
}
