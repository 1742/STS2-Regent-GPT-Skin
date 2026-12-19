using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Context;
using MegaCrit.Sts2.Core.Entities.RestSite;
using MegaCrit.Sts2.Core.Localization;
using MegaCrit.Sts2.Core.Runs;
using MegaCrit.Sts2.addons.mega_text;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Characters;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Events.Custom;
using MegaCrit.Sts2.Core.Nodes.RestSite;
using MegaCrit.Sts2.Core.Nodes.Screens.GameOverScreen;
using MegaCrit.Sts2.Core.Nodes.Screens.Shops;
using System.Reflection;

namespace GPTRegent;

internal static class RoomSkin
{
    private static readonly Dictionary<string,GodotObject> rigs=new();
    private static readonly Dictionary<(MethodBase,bool),Texture2D> hands=new();

    internal static void Init(SceneTree tree){
        tree.NodeAdded+=Added;
        var harmony=new Harmony("gpt.regent.cosmetic.hands");
        foreach(var (property,file) in new[]{("ArmPointingTexture","point"),("ArmRockTexture","rock"),
            ("ArmPaperTexture","paper"),("ArmScissorsTexture","scissors")}){
            try{
                var getter=AccessTools.PropertyGetter(typeof(CharacterModel),property);
                foreach(bool alternate in new[]{false,true}){
                    var folder=alternate?"alternate/hands":"hands";
                    using var image=new Image();
                    if(image.LoadPngFromBuffer(Godot.FileAccess.GetFileAsBytes($"res://gpt_regent/{folder}/{file}.sheet"))!=Error.Ok)
                        throw new IOException(file);
                    hands[(getter,alternate)]=ImageTexture.CreateFromImage(image);
                }
                harmony.Patch(getter,prefix:new HarmonyMethod(typeof(RoomSkin),nameof(Hand)));
            }catch(Exception e){GD.PushError("[GPTRegent] hand ",file," ",e);}
        }
    }

    private static bool Hand(CharacterModel __instance,MethodBase __originalMethod,ref Texture2D __result){
        if(__instance is not Regent || !AppearanceOwner.Active() || !hands.TryGetValue((__originalMethod,SkinSettings.Alternate),out var image))return true;
        __result=image;
        return false;
    }

    private static void ResetButton(NRestSiteButton button){
        try{
            if(button.Option is not HealRestSiteOption || !AppearanceOwner.Active() ||
                LocalContext.GetMe(RunManager.Instance.DebugOnlyGetState())?.Character is not Regent)return;
            var icon=button.GetNode<TextureRect>("%Icon");
            var label=button.GetNode<MegaLabel>("%Label");
            var tree=button.GetTree();
            void Refresh(){
                bool chinese=LocManager.Instance.Language is "zhs" or "zht";
                var key=chinese?"reset-zhs":"reset-eng";
                if(icon.Texture?.ResourceName==key)return;
                icon.Texture=HoverFace.Texture(key);
                icon.TextureFilter=CanvasItem.TextureFilterEnum.LinearWithMipmaps;
                label.SetTextAutoSize(chinese?"重置":"Reset");
            }
            Refresh();
            tree.ProcessFrame+=Refresh;
            button.TreeExiting+=()=>tree.ProcessFrame-=Refresh;
        }catch(Exception e){GD.PushError("[GPTRegent] reset button ",e);}
    }

    private static void Added(Node node){
        try{
            if(node is NRestSiteButton button)button.Ready+=()=>ResetButton(button);
            // Swap only the instance data before the room starts its own tracks.
            // Keep the original direct child, selection controls and player layout.
            if(node is Node2D sprite && sprite.Name=="SpineSprite" && sprite.GetParent() is NMerchantCharacter shop
                && shop.SceneFilePath.EndsWith("/regent_merchant.tscn",StringComparison.Ordinal) && AppearanceOwner.Active())
                Bind(sprite,"shop",.324f,Vector2.Zero);
            else if(node is Node2D rest && rest.Name=="SpineSprite2" && rest.GetParent() is NRestSiteCharacter seat
                && seat.Player?.Character is Regent && AppearanceOwner.Active(seat.Player))
                Bind(rest,"rest",.9f,new Vector2(18,182));
            else if(node is NCreatureVisuals visual && visual.SceneFilePath.EndsWith("/creature_visuals/regent.tscn",StringComparison.Ordinal)){
                // Fake Merchant and non-combat defeats create visuals without NCreature.
                for(Node? p=visual.GetParent();p!=null;p=p.GetParent()){
                    if(p is NCreature)break;
                    if(p is NFakeMerchant){
                        Callable.From(()=>{if(AppearanceOwner.Active())Skin.AttachIdle(visual);}).CallDeferred();
                        break;
                    }
                    if(p is not NGameOverScreen)continue;
                    Callable.From(()=>{if(AppearanceOwner.Active())Defeat(visual);}).CallDeferred();
                    break;
                }
            }
        }catch(Exception e){GD.PushError("[GPTRegent] room ",e);}
    }

    private static void Bind(Node2D sprite,string name,float scale,Vector2 origin){
        if(sprite.HasMeta("gpt_room"))return;
        var path=SkinSettings.ActorRoot+name+"/"+name;
        if(!rigs.TryGetValue(path,out var rig))rigs[path]=rig=Skin.Load(path);
        float side=Math.Sign(sprite.Scale.X);
        sprite.Call("set_skeleton_data_res",rig);
        sprite.Scale=new Vector2(side*scale,scale);
        sprite.Position=new Vector2(side*origin.X,origin.Y);
        sprite.TextureFilter=CanvasItem.TextureFilterEnum.LinearWithMipmaps;
        sprite.Call("set_normal_material",Skin.Detail);
        sprite.SetMeta("gpt_room",name);
        Callable.From(()=>DailyHover.Attach(sprite)).CallDeferred();
        GD.Print("[GPTRegent] room ",name);
    }

    private static void Defeat(NCreatureVisuals visual){
        if(!GodotObject.IsInstanceValid(visual)||!visual.IsInsideTree()||visual.HasNode("GPTDefeat")||visual.HasNode("GPTRegent"))return;
        var layer=new Node2D{Name="GPTDefeat",Position=new Vector2(-8,-6)};
        visual.AddChild(layer);
        var sprite=Motions.CreateDeath(layer);
        visual.GetNode<Node2D>("%Visuals").Hide();
        float duration=Motions.Duration("death");
        layer.CreateTween().TweenMethod(Callable.From<float>(t=>Motions.DeathFrame(sprite,t)),0f,duration,duration);
    }
}
