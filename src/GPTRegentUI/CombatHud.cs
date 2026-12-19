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

    private static void Set(Node root,string path,string name){
        var image=root.GetNode<TextureRect>(path);
        image.Texture=art[name];
        image.TextureFilter=Filter;
    }

    private static void Apply(NCombatUi __instance,CombatState __0){
        try{
            if(!SkinSettings.Enabled(SkinSettings.Hud) || LocalContext.GetMe(__0)?.Character is not Regent)return;
            var ui=__instance;
            var button=ui.EndTurnButton;
            // OnEnable restores the cached texture each turn. Keep that cache local to the button.
            button.Set("_normalTexture",art["turn"]);
            button.Set("_glowTexture",art["glow"]);
            Set(button,"Visuals/Image","turn");
            Set(button,"Visuals/Glow","glow");
            Set(button,"Visuals/GlowVfx","glow");
            Set(ui.DrawPile,"Icon","draw");
            Set(ui.DrawPile,"CountContainer/Background","drawCount");
            Set(ui.DiscardPile,"Icon","discard");
            Set(ui.DiscardPile,"CountContainer/Background","discardCount");

            // Keep the original hover target, slide-in animation and live count label.
            var icon=ui.ExhaustPile.GetNode<TextureRect>("Icon");
            if(icon.HasNode("GPTRing"))return;
            icon.Texture=null;
            Sprite2D Layer(string name,string texture){
                var sprite=new Sprite2D{Name=name,Texture=art[texture],TextureFilter=Filter,
                    Position=new Vector2(40,40),Scale=Vector2.One*.25f};
                icon.AddChild(sprite);
                return sprite;
            }
            var ring=Layer("GPTRing","ring");
            Layer("GPTCards","cards");
            ring.CreateTween().SetLoops().TweenProperty(ring,"rotation",Mathf.Tau,18).From(0f);
        }catch(Exception e){GD.PushError("[GPTRegentUI] HUD attach ",e);}
    }
}
