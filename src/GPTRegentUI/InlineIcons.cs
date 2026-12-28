using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Helpers;
using MegaCrit.Sts2.Core.HoverTips;
using MegaCrit.Sts2.Core.Models;
using System.Reflection;

namespace GPTRegentUI;

internal static class InlineIcons
{
    private const string Stock="res://images/packed/sprite_fonts/";
    internal const string Folder="res://gpt_regent/inline/";
    private const string Energy=Folder+"energy.png";
    private const string Star=Folder+"star.png";
    private static Texture2D? energyTipIcon;

    internal static void Init(){
        try{
            // BBCode textures must reload from the PCK after the game evicts its cache.
            if(!ResourceLoader.Exists(Energy,"Texture2D") || !ResourceLoader.Exists(Star,"Texture2D"))
                throw new IOException("Missing inline textures in GPTRegentUI.pck");
            energyTipIcon=ResourceLoader.Load<Texture2D>(Energy,cacheMode:ResourceLoader.CacheMode.Ignore);
            // Both normal and upgrade descriptions pass through this overload.
            var format=typeof(CardModel).GetMethods(BindingFlags.NonPublic|BindingFlags.Instance)
                .Single(m=>m.Name==nameof(CardModel.GetDescriptionForPile)&&m.GetParameters().Length==3);
            var harmony=new Harmony("gpt.regent.cosmetic.inline");
            harmony.Patch(format,
                postfix:new HarmonyMethod(typeof(InlineIcons),nameof(Replace)));
            harmony.Patch(AccessTools.Method(typeof(HoverTipFactory),"ForEnergyWithIconPath"),
                postfix:new HarmonyMethod(typeof(InlineIcons),nameof(ReplaceEnergyTip)));
        }catch(Exception e){GD.PushError("[GPTRegentUI] inline icons ",e);}
    }

    // The factory already resolved the local character. Preserve its localized
    // text and tip ID by updating only the icon on the boxed HoverTip struct.
    private static void ReplaceEnergyTip(IHoverTip __result){
        if(GPTRegent.AppearanceOwner.Active() && energyTipIcon is not null && __result is HoverTip tip && tip.Icon?.ResourcePath==EnergyIconHelper.GetPath("regent"))
            AccessTools.PropertySetter(typeof(HoverTip),nameof(HoverTip.Icon)).Invoke(__result,new object[]{energyTipIcon});
    }

    private static void Replace(CardModel __instance,ref string __result){
        if(!__result.Contains(Stock,StringComparison.Ordinal))return;
        // The star sprite is shared across characters. Use the game's owner/pool
        // selection and change only image tags, preserving counts and formatting.
        if(EnergyIconHelper.GetPrefix(__instance)!="regent" || !GPTRegent.AppearanceOwner.Active())return;
        __result=__result.Replace("[img]"+Stock+"regent_energy_icon.png[/img]","[img]"+Energy+"[/img]")
            .Replace("[img]"+Stock+"star_icon.png[/img]","[img]"+Star+"[/img]");
    }
}
