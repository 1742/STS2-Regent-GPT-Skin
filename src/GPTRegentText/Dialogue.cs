using System.Text.Json;
using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Localization;
using MegaCrit.Sts2.Core.Modding;

namespace GPTRegentText;

[ModInitializer(nameof(Init))]
public static class Dialogue
{
    public static void Init()
    {
        // Character skins can load another Regent table after the standalone
        // pack. Resolve conflicts before UI listeners refresh their labels.
        var notify = AccessTools.Method(typeof(LocManager), "TriggerLocaleChange");
        if (notify == null) {
            GD.PushWarning("[GPTRegentText] Using normal game localization order.");
            return;
        }
        new Harmony("gpt.regent.text").Patch(notify,
            prefix: new HarmonyMethod(typeof(Dialogue), nameof(Apply)));
    }

    private static void Apply(LocManager __instance)
    {
        var lang = __instance.Language;
        if (lang is not ("eng" or "zhs")) return;
        foreach (var name in new[] { "characters", "ancients" }) {
            try {
                var path = $"res://GPTRegentText/localization/{lang}/{name}.json";
                var json = Godot.FileAccess.GetFileAsString(path);
                var entries = JsonSerializer.Deserialize<Dictionary<string, string>>(json);
                if (entries != null) __instance.GetTable(name).MergeWith(entries);
            } catch (Exception e) {
                GD.PushWarning($"[GPTRegentText] {lang}/{name}: {e.Message}");
            }
        }
    }
}
