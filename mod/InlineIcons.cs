using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Helpers;
using MegaCrit.Sts2.Core.HoverTips;
using MegaCrit.Sts2.Core.Models;
using System.Reflection;

namespace GPTRegent;

internal static class InlineIcons
{
    private const string Stock="res://images/packed/sprite_fonts/";
    internal const string Folder="res://gpt_regent/inline/";
    // Godot's resource cache holds weak references. Keep both BBCode textures alive.
    private static readonly List<ImageTexture> icons=new();

    internal static void Init(){
        try{
            foreach(string name in new[]{"energy","star"}){
                using var source=typeof(InlineIcons).Assembly.GetManifestResourceStream($"GPTRegent.{name}.png")!;
                using var bytes=new MemoryStream();
                source.CopyTo(bytes);
                using var image=new Image();
                if(image.LoadPngFromBuffer(bytes.ToArray())!=Error.Ok || image.GetSize()!=new Vector2I(24,24))
                    throw new IOException(name);
                image.FixAlphaEdges();
                image.GenerateMipmaps();
                var texture=ImageTexture.CreateFromImage(image);
                texture.TakeOverPath(Folder+name+".png");
                icons.Add(texture);
            }
            // Both normal and upgrade descriptions pass through this overload.
            var format=typeof(CardModel).GetMethods(BindingFlags.NonPublic|BindingFlags.Instance)
                .Single(m=>m.Name==nameof(CardModel.GetDescriptionForPile)&&m.GetParameters().Length==3);
            var harmony=new Harmony("gpt.regent.cosmetic.inline");
            harmony.Patch(format,
                postfix:new HarmonyMethod(typeof(InlineIcons),nameof(Replace)));
            harmony.Patch(AccessTools.Method(typeof(HoverTipFactory),"ForEnergyWithIconPath"),
                postfix:new HarmonyMethod(typeof(InlineIcons),nameof(ReplaceEnergyTip)));
        }catch(Exception e){GD.PushError("[GPTRegent] inline icons ",e);}
    }

    // The factory already resolved the local character. Preserve its localized
    // text and tip ID by updating only the icon on the boxed HoverTip struct.
    private static void ReplaceEnergyTip(IHoverTip __result){
        if(__result is HoverTip tip && tip.Icon?.ResourcePath==EnergyIconHelper.GetPath("regent"))
            AccessTools.PropertySetter(typeof(HoverTip),nameof(HoverTip.Icon)).Invoke(__result,new object[]{icons[0]});
    }

    private static void Replace(CardModel __instance,ref string __result){
        if(!__result.Contains(Stock,StringComparison.Ordinal))return;
        // The star sprite is shared across characters. Use the game's owner/pool
        // selection and change only image tags, preserving counts and formatting.
        if(EnergyIconHelper.GetPrefix(__instance)!="regent")return;
        __result=__result.Replace("[img]"+Stock+"regent_energy_icon.png[/img]","[img]"+Folder+"energy.png[/img]")
            .Replace("[img]"+Stock+"star_icon.png[/img]","[img]"+Folder+"star.png[/img]");
    }
}
