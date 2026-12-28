using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Models.CardPools;
using MegaCrit.Sts2.Core.Nodes.Cards;

namespace GPTRegentUI;

internal static class CardFrames
{
    private static ImageTexture sol=null!, luna=null!;
    private static ShaderMaterial gold=null!;
    private sealed record Defaults(Texture2D Star,CanvasItem.TextureFilterEnum EnergyFilter,CanvasItem.TextureFilterEnum StarFilter);
    private static readonly System.Runtime.CompilerServices.ConditionalWeakTable<NCard,Defaults> originals=new();

    private static ImageTexture Load(string name){
        using var stream=typeof(CardFrames).Assembly.GetManifestResourceStream($"GPTRegent.{name}.png")!;
        using var bytes=new MemoryStream();
        stream.CopyTo(bytes);
        using var image=new Image();
        if(image.LoadPngFromBuffer(bytes.ToArray())!=Error.Ok)throw new IOException(name);
        image.FixAlphaEdges();
        image.GenerateMipmaps();
        return ImageTexture.CreateFromImage(image);
    }

    internal static void Init(){
        try{
            sol=Load("sol");luna=Load("luna");
            // Stock frames have a red bevel and a nearly neutral, textured text panel.
            gold=new ShaderMaterial{Shader=new Shader{Code="""
                shader_type canvas_item;
                varying vec4 tint;
                void vertex(){ tint=COLOR; }
                void fragment(){
                    vec4 tex=texture(TEXTURE,UV);
                    float rim=smoothstep(0.075,0.25,tex.r-tex.g);
                    float level=tex.r*255.0;
                    vec3 edge=mix(vec3(164.,99.,57.),vec3(233.,187.,117.),clamp((level-119.)/36.,0.,1.));
                    edge=mix(edge,vec3(255.,242.,202.),clamp((level-155.)/47.,0.,1.));
                    edge*=min(level/119.,1.);
                    vec3 panel=vec3(64.,45.,71.)*(tex.g*255./56.);
                    COLOR=tint*vec4(mix(panel,edge,rim)/255.,tex.a);
                }
                """}};
            new Harmony("gpt.regent.cosmetic.frames").Patch(AccessTools.Method(typeof(NCard),"Reload"),
                postfix:new HarmonyMethod(typeof(CardFrames),nameof(Apply)));
        }catch(Exception e){GD.PushError("[GPTRegentUI] card frames ",e);}
    }

    internal static void Refresh(Node hand){
        foreach(var card in hand.FindChildren("*","",true,false).OfType<NCard>()){
            if(!card.IsNodeReady()||card.Model==null)continue;
            Apply(card);
            if(card.Model.VisualCardPool is RegentCardPool)
                card.UpdateVisuals(card.DisplayingPile,MegaCrit.Sts2.Core.Entities.Cards.CardPreviewMode.Normal);
        }
    }
    private static void Apply(NCard __instance){
        if(!__instance.IsNodeReady() || __instance.Model==null)return;
        var star=__instance.GetNode<TextureRect>("%StarIcon");
        var energy=__instance.GetNode<TextureRect>("%EnergyIcon");
        // Reload already resets energy and frame. Restore the scene's star on pooled cards.
        if(!GPTRegent.AppearanceOwner.Active() || !SkinSettings.Enabled(SkinSettings.Frames) || __instance.Model.VisualCardPool is not RegentCardPool){
            if(originals.TryGetValue(__instance,out var old)){
                var frame=__instance.GetNode<TextureRect>("%Frame");
                if(frame.Material==gold)frame.Material=__instance.Model.FrameMaterial;
                if(energy.Texture==sol)energy.Texture=__instance.Model.EnergyIcon;
                if(star.Texture==luna)star.Texture=old.Star;
                energy.TextureFilter=old.EnergyFilter;
                star.TextureFilter=old.StarFilter;
                originals.Remove(__instance);
            }
            return;
        }
        if(!originals.TryGetValue(__instance,out _))
            originals.Add(__instance,new(star.Texture,energy.TextureFilter,star.TextureFilter));
        energy.TextureFilter=star.TextureFilter=CanvasItem.TextureFilterEnum.LinearWithMipmaps;
        star.Texture=luna;
        energy.Texture=sol;
        __instance.GetNode<TextureRect>("%Frame").Material=gold;
    }
}
