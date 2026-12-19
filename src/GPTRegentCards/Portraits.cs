using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Modding;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Nodes.Cards;
using MegaCrit.Sts2.Core.Entities.Cards;

namespace GPTRegentCards;

// Skin Changer isolates the pack and supplies its own portrait hooks.
// Native loading uses an imported large texture and a small WebP.
[ModInitializer(nameof(Init))]
public static class Portraits
{
    private const string Root = "res://GPTRegentCards/";
    private static readonly Dictionary<string,Texture2D> cache = new();
    private static readonly HashSet<string> ids = new();

    public static void Init(){
        // Skin Changer normally isolates this DLL. If it also invokes Init,
        // leave both rendering and settings to its category priorities.
        var getter=AccessTools.PropertyGetter(typeof(CardModel),nameof(CardModel.Portrait));
        if(Harmony.GetPatchInfo(getter)?.Owners.Contains("Gurio.SkinChanger")==true)return;
        SkinSettings.Init();
        ids.UnionWith(Godot.FileAccess.GetFileAsString(Root+"ids.txt").Split('\n',StringSplitOptions.RemoveEmptyEntries));
        var h=new Harmony("gpt.regent.cards");
        foreach(var property in new[]{"Portrait","BigPortrait"})
            h.Patch(AccessTools.PropertyGetter(typeof(CardModel),property),
                postfix:new HarmonyMethod(typeof(Portraits),property));
        // CZN also writes the portrait node after the model getter has returned.
        foreach(var method in new[]{"UpdatePortrait","_EnterTree"})
            h.Patch(AccessTools.Method(typeof(NCard),method),
                postfix:new HarmonyMethod(typeof(Portraits),nameof(Refresh)){
                    after=["local.czncore.presentation"],priority=Priority.Last
                });
        GD.Print("[GPTRegentCards] native portraits ",ids.Count);
    }

    private static void Refresh(NCard __instance){
        if(!SkinSettings.Enabled(SkinSettings.Art) || __instance.Model is not {} card ||
           !ids.Contains(card.Id.Entry.ToLowerInvariant()))return;
        var path=card.Rarity==CardRarity.Ancient?"%AncientPortrait":"%Portrait";
        if(__instance.GetNodeOrNull<TextureRect>(path) is {} node &&
           card.Portrait is {} texture && node.Texture!=texture)
            node.Texture=texture;
    }

    private static void Portrait(CardModel __instance,ref Texture2D __result)=>Use(__instance,false,ref __result);
    private static void BigPortrait(CardModel __instance,ref Texture2D __result)=>Use(__instance,true,ref __result);

    private static void Use(CardModel card,bool big,ref Texture2D result){
        if(!SkinSettings.Enabled(SkinSettings.Art))return;
        var key=card.Id.Entry.ToLowerInvariant();
        if(!ids.Contains(key))return;
        var name="GPTRegent.Art."+key+(big?".big.webp":".small.webp");
        if(!cache.TryGetValue(name,out var texture)){
            if(big){
                texture=ResourceLoader.Load<Texture2D>("res://images/packed/card_portraits/regent/"+key+".webp");
                if(texture==null)return;
            }else{
                using var image=new Image();
                if(image.LoadWebpFromBuffer(Godot.FileAccess.GetFileAsBytes(Root+"small/"+key+".bin"))!=Error.Ok)return;
                image.GenerateMipmaps();
                texture=ImageTexture.CreateFromImage(image);
            }
            texture.ResourceName=name;
            cache.Add(name,texture);
        }
        result=texture;
    }
}
