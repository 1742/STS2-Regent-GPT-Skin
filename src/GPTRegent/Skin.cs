using Godot;
using MegaCrit.Sts2.Core.Modding;
using MegaCrit.Sts2.Core.Models.Characters;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Screens.CharacterSelect;

namespace GPTRegent;

[ModInitializer(nameof(Init))]
public static class Skin
{
    private static readonly Dictionary<string,GodotObject> rigs=new();
    private static readonly HashSet<Node2D> previews=new();
    // Keep mip filtering on the moving mesh, but sample closer to the
    // detail level of the baked action frames. Preserve lighting and fades.
    private static ShaderMaterial? detail;
    internal static ShaderMaterial Detail=>detail??=new ShaderMaterial{Shader=new Shader{Code="""
        shader_type canvas_item;
        varying vec4 tint;
        void vertex(){ tint=COLOR; }
        void fragment(){ COLOR=tint*texture(TEXTURE,UV,-0.8); }
        """}};

    public static void Init()
    {
        var tree = (SceneTree)Engine.GetMainLoop();
        SkinSettings.Init();
        AppearanceSelect.Init(tree);
        RoomSkin.Init(tree);
        tree.NodeAdded += node =>
        {
            // Skin Changer replaces Visuals without creating a new NCreature.
            if(node is NCreatureVisuals visual && AppearanceOwner.Managed)
                Callable.From(()=>{
                    if(!GodotObject.IsInstanceValid(visual)||!visual.IsInsideTree())return;
                    for(Node? p=visual.GetParent();p!=null;p=p.GetParent())
                        if(p is NCreature owner){
                            if(owner.Visuals==visual&&owner.Entity?.Player?.Character is Regent){
                                if(visual.SpineBody!=null)
                                    foreach(var f in visual.FindChildren("*","",true,false).OfType<MegaCrit.Sts2.Core.Nodes.Vfx.Utilities.NSpineSpriteBoneFollower>()){
                                        f.SetSpineSprite(visual.SpineBody,f.Get("_boneName").AsString());
                                    }
                                Attach(owner);
                            }
                            break;
                        }
                }).CallDeferred();
            if (node is NCreature creature && creature.Entity?.Player?.Character is Regent)
                Callable.From(() => Attach(creature)).CallDeferred();
        };
        BattleEffects.Init();
        Execution.Init(tree);
        GD.Print("[GPTRegent] palm rig, ten motions");
#if COMBAT_TEST
        CombatTest.Start(tree);
#endif
    }

    internal static GodotObject Load(string path)
    {
        var atlas = ClassDB.Instantiate("SpineAtlasResource").AsGodotObject();
        atlas.Call("load_from_atlas_file", path + ".atlas");
        var file = ClassDB.Instantiate("SpineSkeletonFileResource").AsGodotObject();
        file.Call("load_from_file", path + ".spine-json");
        var resource = ClassDB.Instantiate("SpineSkeletonDataResource").AsGodotObject();
        resource.Call("set_atlas_res", atlas);
        resource.Call("set_skeleton_file_res", file);
        if (!resource.Call("is_skeleton_data_loaded").AsBool())
            throw new InvalidOperationException("Cannot load "+path);
        return resource;
    }

    private static void Attach(NCreature creature)
    {
        if (!GodotObject.IsInstanceValid(creature) || !creature.IsInsideTree()) return;
        for(Node? p=creature.GetParent();p!=null;p=p.GetParent()){
            if(p is not NCharacterSelectScreen)continue;
            if(AppearanceOwner.Active())AttachIdle(creature.Visuals,preview:true);
            return;
        }
        if(AppearanceOwner.Active(creature.Entity?.Player))AttachIdle(creature.Visuals,creature);
    }

    private static GodotObject IdleData(){
#if C1_LOCAL
        // The shared Spine clock handles hurt tracks and events. C1 supplies the artwork.
        const string path="res://gpt_regent/regent-study";
#else
        var path=SkinSettings.ActorRoot+"regent-study";
#endif
        if(!rigs.TryGetValue(path,out var data))rigs[path]=data=Load(path);
        return data;
    }

    internal static void RefreshPreviews(){
#if !C1_LOCAL
        // C1 shares a single Spine body across outfits. Rebinding it would
        // invalidate the palm bone held by the preview's orrery.
        foreach(var body in previews.ToArray()){
            if(!GodotObject.IsInstanceValid(body)||!body.IsInsideTree())continue;
            body.Call("set_skeleton_data_res",IdleData());
            body.Call("get_animation_state").AsGodotObject().Call("set_animation","idle_loop",true,0);
        }
#endif
    }

    internal static void AttachIdle(NCreatureVisuals root, NCreature? creature = null,bool preview=false)
    {
        if (!GodotObject.IsInstanceValid(root) || !root.IsInsideTree()) return;
        if (root.HasNode("GPTRegent")) return;
        var original = root.GetNodeOrNull<Node2D>("Visuals");
        if (original == null || !original.IsClass("SpineSprite")) return;
        var tint = original.Modulate;
        Node2D? layer = null;
        try
        {
            var data=IdleData();
            layer = new Node2D { Name = "GPTRegent" };
            root.AddChild(layer);
            var shadow = new Polygon2D { Name = "Shadow", Color = new Color(0,0,0,.29f),
                Polygon = Enumerable.Range(0,48).Select(i =>
                    new Vector2(48*MathF.Cos(i*MathF.Tau/48),6*MathF.Sin(i*MathF.Tau/48))).ToArray() };
            shadow.Position=new Vector2(-11,0);
            layer.AddChild(shadow);
            var body = (Node2D)ClassDB.Instantiate("SpineSprite").AsGodotObject();
            body.Name = "Body";
            body.TextureFilter = CanvasItem.TextureFilterEnum.LinearWithMipmaps;
            body.Scale = Vector2.One * .205f;
            layer.AddChild(body);
            body.Call("set_skeleton_data_res",data);
#if COMBAT_TEST
            // The comparison starts with the stock Spine material for A/B.
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_FILTER")!="1")
#endif
                body.Call("set_normal_material",Detail);
            var state = body.Call("get_animation_state").AsGodotObject();
            state.Call("set_animation","idle_loop",true,0);
            // Leave the game's animator and event listeners running behind the idle layer.
            layer.TreeExiting += () =>
            {
                if (GodotObject.IsInstanceValid(original)) original.Modulate = tint;
            };
            // The defeat screen reparents the entire visual subtree.
            layer.TreeEntered += () => original.Modulate = Colors.Transparent;
            original.Modulate = Colors.Transparent;
            GD.Print("[GPTRegent] attached ",body.GetPath());
            if(preview){
#if C1_LOCAL
                Motions.AttachRoomC1(layer,body,true);
#else
                previews.Add(body);
                body.TreeExiting+=()=>previews.Remove(body);
#endif
            }
            else if (creature != null)
            {
                BattleEffects.Attach(creature,layer,body);
                HoverFace.Attach(creature);
#if WARDROBE
                Wardrobe.Attach(creature);
#endif
            }
            else
            {
                // Keep the feet anchored below the fake merchant's dialogue bubble.
                layer.Scale = Vector2.One * .84f;
#if C1_LOCAL
                if(SkinSettings.Alternate){Motions.AttachRoomC1(layer,body,false);return;}
#endif
                var motions = new Motions(layer,body);
                var tree = layer.GetTree();
                void Tick() => motions.Step((float)body.GetProcessDeltaTime(),1);
                tree.ProcessFrame += Tick;
                layer.TreeExiting += () => tree.ProcessFrame -= Tick;
            }
        }
        catch (Exception e)
        {
            original.Modulate = tint;
            layer?.QueueFree();
            GD.PushError("[GPTRegent] ",e);
        }
    }
}
