using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Models;

namespace GPTRegent;

internal static class Portraits
{
    private const string Prefix = "GPTRegent.Art.";
    private static readonly Dictionary<string,Texture2D> cache = new();
    internal static readonly HashSet<string> Keys = typeof(Portraits).Assembly.GetManifestResourceNames()
        .Where(n=>n.StartsWith(Prefix) && n.EndsWith(".small.webp"))
        .Select(n=>n[Prefix.Length..].Split('.')[0]).ToHashSet();

    internal static void Init(){
        var h=new Harmony("gpt.regent.cosmetic.portraits");
        foreach(var property in new[]{"Portrait","BigPortrait"})
            h.Patch(AccessTools.PropertyGetter(typeof(CardModel),property),
                prefix:new HarmonyMethod(typeof(Portraits),property));
    }

    private static bool Portrait(CardModel __instance,ref Texture2D __result)=>Use(__instance,"small",ref __result);
    private static bool BigPortrait(CardModel __instance,ref Texture2D __result)=>Use(__instance,"big",ref __result);

    private static bool Use(CardModel card,string size,ref Texture2D result){
        if(!SkinSettings.Enabled(SkinSettings.Art))return true;
        var key=card.Id.Entry.ToLowerInvariant();
        if(!Keys.Contains(key))return true;
        var name=Prefix+key+"."+size+".webp";
        if(!cache.TryGetValue(name,out var texture)){
            using var stream=typeof(Portraits).Assembly.GetManifestResourceStream(name);
            if(stream==null)return true;
            using var bytes=new MemoryStream();
            stream.CopyTo(bytes);
            using var image=new Image();
            if(image.LoadWebpFromBuffer(bytes.ToArray())!=Error.Ok)return true;
            image.GenerateMipmaps();
            texture=ImageTexture.CreateFromImage(image);
            texture.ResourceName=name;
            cache.Add(name,texture);
        }
        result=texture;
        return false;
    }
}
