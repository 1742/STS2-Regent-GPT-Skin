using Godot;
using MegaCrit.Sts2.Core.Localization;
using MegaCrit.Sts2.Core.Nodes.Screens.CharacterSelect;

namespace GPTRegent;

internal static class AppearanceSelect
{
    internal static void Init(SceneTree tree){
        tree.NodeAdded+=node=>{
            if(node is ColorRect {Name:var name} bg && name=="GPTSanctuary")
                Callable.From(()=>Attach(bg)).CallDeferred();
        };
    }

    private static void Attach(ColorRect bg){
        if(!GodotObject.IsInstanceValid(bg)||!bg.IsInsideTree())return;
        Node? parent=bg;
        while(parent!=null && parent is not NCharacterSelectScreen)parent=parent.GetParent();
        if(parent is not Control screen || bg.Material is not ShaderMaterial shader)return;
        var panel=screen.GetNode<Control>("InfoPanel");
        var plate=panel.GetNode<NinePatchRect>("NinePatchRect");
        var button=new Button{Name="GPTAppearance",CustomMinimumSize=new Vector2(230,54)};
        button.AddThemeFontSizeOverride("font_size",28);
        button.AddThemeStyleboxOverride("focus",new StyleBoxEmpty());
        panel.AddChild(button);
        button.Position=new Vector2(plate.Position.X+12,plate.Position.Y-button.Size.Y-4);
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
                }));
            }
            fade.TweenProperty(veil,"modulate:a",0f,.32);
        };
        bg.VisibilityChanged+=()=>button.Visible=bg.IsVisibleInTree();
        button.Visible=bg.IsVisibleInTree();
        bg.TreeExiting+=()=>{if(GodotObject.IsInstanceValid(button)){button.Hide();button.QueueFree();}};
    }
}
