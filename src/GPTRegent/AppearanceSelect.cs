using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Characters;
using MegaCrit.Sts2.Core.Localization;
using MegaCrit.Sts2.Core.Nodes.Screens.CharacterSelect;

namespace GPTRegent;

internal static class AppearanceSelect
{
    internal static void Init(SceneTree tree){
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
        tree.NodeAdded+=node=>{
            if(node is ColorRect {Name:var name} bg && name=="GPTSanctuary")
                Callable.From(()=>Attach(bg)).CallDeferred();
        };
    }

    private static void Title(CharacterModel __instance,ref string __result){
        if(__instance is Regent && AppearanceOwner.Active())__result="REGENT.title";
    }

    private static void Description(CharacterModel __instance,ref string __result){
        if(__instance is Regent && AppearanceOwner.Active())__result="REGENT.description";
    }

    private static void Attach(ColorRect bg){
        if(!GodotObject.IsInstanceValid(bg)||!bg.IsInsideTree())return;
        Node? parent=bg;
        while(parent!=null && parent is not NCharacterSelectScreen)parent=parent.GetParent();
        if(parent is not Control screen || bg.Material is not ShaderMaterial shader)return;
        var panel=screen.GetNode<Control>("InfoPanel");
        var button=new Button{Name="GPTAppearance",CustomMinimumSize=new Vector2(230,54)};
        button.AddThemeFontSizeOverride("font_size",28);
        button.AddThemeStyleboxOverride("focus",new StyleBoxEmpty());
        // Only the button needs to sit above the lobby list's transparent margin.
        // Leave the player rows and the rest of InfoPanel in their original order.
        bool multiplayer=screen.GetNodeOrNull<Control>("RemotePlayerContainer")?.Visible==true;
        (multiplayer ? screen : panel).AddChild(button);
        var plate=panel.GetNode<Control>("NinePatchRect");
        // Skin Changer may create or hide its selector after the background attaches.
        var tree=screen.GetTree();
        var dropdownPath=new NodePath("STS2SkinSelector/SkinDropdown");
        void PositionButton(){
            if(!button.IsVisibleInTree())return;
            Vector2 target;
            if(screen.GetNodeOrNull<Control>(dropdownPath) is {} dropdown && dropdown.IsVisibleInTree()){
                var rect=dropdown.GetGlobalRect();
                target=new Vector2(rect.GetCenter().X-button.Size.X/2,rect.Position.Y-12-button.Size.Y);
            }else{
                // The nine-patch has a transparent gutter before its visible left edge.
                target=plate.GlobalPosition+new Vector2(10,-4-button.Size.Y);
            }
            if(!button.GlobalPosition.IsEqualApprox(target))button.GlobalPosition=target;
        }
        tree.ProcessFrame+=PositionButton;
        button.TreeExiting+=()=>{
            tree.ProcessFrame-=PositionButton;
            dropdownPath.Dispose();
        };
        void Label(bool alt){
            bool zh=LocManager.Instance?.Language is "zhs" or "zht";
            var name=alt?"Astra":"Lord";
            button.Text=$"{(zh?"外观":"Outfit")}   ‹  {name}  ›";
        }
        bool displayed=SkinSettings.Alternate;
        shader.SetShaderParameter("alternate",displayed);
        Label(displayed);
        var veil=new ColorRect {
            Name="GPTOutfitFade",Color=new Color(0.035f,0.04f,0.085f),
            MouseFilter=Control.MouseFilterEnum.Ignore,Modulate=Colors.Transparent
        };
        bg.AddChild(veil);
        veil.SetAnchorsAndOffsetsPreset(Control.LayoutPreset.FullRect);
        Tween? fade=null;
        button.Pressed+=()=>{
            if(!bg.IsVisibleInTree()||!AppearanceOwner.Active())return;
            bool target=!SkinSettings.Alternate;
            SkinSettings.Set("alternateOutfit",target);
            SkinSettings.Save();
            Label(target);
            fade?.Kill();
            fade=bg.CreateTween().SetTrans(Tween.TransitionType.Sine).SetEase(Tween.EaseType.InOut);
            if(target!=displayed){
                fade.TweenProperty(veil,"modulate:a",1f,.20*(1.0-veil.Modulate.A));
                fade.TweenCallback(Callable.From(()=>{
                    shader.SetShaderParameter("alternate",target);
                    displayed=target;
                    Skin.RefreshPreviews();
                }));
            }
            fade.TweenProperty(veil,"modulate:a",0f,.32);
        };
        void Refresh(){
            if(!GodotObject.IsInstanceValid(button))return;
            button.Visible=bg.IsVisibleInTree() && AppearanceOwner.Active();
            PositionButton();
        }
        bg.VisibilityChanged+=Refresh;
        Refresh();
        bg.TreeExiting+=()=>{if(GodotObject.IsInstanceValid(button)){button.Hide();button.QueueFree();}};
    }
}
