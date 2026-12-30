using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Characters;

namespace GPTRegent;

internal static class AppearanceSelect
{
    internal static void Init(){
        if(AppearanceOwner.Managed){
            // A previously selected skin may still return its private keys after
            // its localization table has been unmounted. Resolve before lookup.
            var hooks=new Harmony("gpt.regent.select.keys");
            foreach(var (property,postfix) in new[]{
                (nameof(CharacterModel.CharacterSelectTitle),nameof(Title)),
                (nameof(CharacterModel.CharacterSelectDesc),nameof(Description))}){
                try{
                    hooks.Patch(AccessTools.PropertyGetter(typeof(CharacterModel),property),
                        postfix:new HarmonyMethod(typeof(AppearanceSelect),postfix){priority=Priority.Last});
                }catch(Exception e){GD.PushWarning("[GPTRegent] "+property+": "+e.Message);}
            }
        }
    }

    private static void Title(CharacterModel __instance,ref string __result){
        if(__instance is Regent && AppearanceOwner.Active())__result="REGENT.title";
    }

    private static void Description(CharacterModel __instance,ref string __result){
        if(__instance is Regent && AppearanceOwner.Active())__result="REGENT.description";
    }
}
