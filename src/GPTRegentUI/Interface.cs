using Godot;
using MegaCrit.Sts2.Core.Modding;
using MegaCrit.Sts2.Core.Nodes.Combat;

namespace GPTRegentUI;

[ModInitializer(nameof(Init))]
public static class Interface
{
    public static void Init(){
        SkinSettings.Init();
        InlineIcons.Init();
        CardFrames.Init();
        CombatHud.Init();
        ((SceneTree)Engine.GetMainLoop()).NodeAdded += node =>
        {
            if(node is NEnergyCounter counter && counter.SceneFilePath.EndsWith("/regent_energy_counter.tscn",StringComparison.Ordinal))
                Callable.From(()=>Counters.Attach(counter)).CallDeferred();
        };
        GD.Print("[GPTRegentUI] initialized");
    }
}
