using System.Text.Json;
using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Localization;
using MegaCrit.Sts2.Core.Modding;
using MegaCrit.Sts2.Core.Models.Characters;
using MegaCrit.Sts2.Core.Nodes.Screens.CharacterSelect;
using MegaCrit.Sts2.addons.mega_text;
using System.Runtime.CompilerServices;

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
        var hooks = new Harmony("gpt.regent.text");
        hooks.Patch(notify,
            prefix: new HarmonyMethod(typeof(Dialogue), nameof(Apply)));
        hooks.Patch(AccessTools.Method(typeof(NCharacterSelectScreen), nameof(NCharacterSelectScreen.SelectCharacter)),
            prefix: new HarmonyMethod(typeof(Dialogue), nameof(LayoutDescription)));
    }

    // The screen reuses one label for every character, including locked entries.
    private static readonly ConditionalWeakTable<MegaRichTextLabel, Action> Restore = new();

    private static void LayoutDescription(NCharacterSelectScreen __instance, NCharacterSelectButton __0)
    {
        var label = __instance.GetNodeOrNull<MegaRichTextLabel>("InfoPanel/VBoxContainer/DescriptionLabel");
        if (label == null) return;
        if (Restore.TryGetValue(label, out var restore)) {
            restore();
            Restore.Remove(label);
        }
        if (__0.IsRandom || __0.IsLocked || __0.Character is not Regent ||
            LocManager.Instance?.Language is not ("eng" or "zhs")) return;

        var minimum = label.CustomMinimumSize;
        var fit = label.FitContent;
        var auto = label.AutoSizeEnabled;
        var scroll = label.ScrollActive;
        var clip = label.ClipContents;
        var mouse = label.MouseFilter;
        Restore.Add(label, () => {
            label.GetVScrollBar().Value = 0;
            label.CustomMinimumSize = minimum;
            label.FitContent = fit;
            label.AutoSizeEnabled = auto;
            label.ScrollActive = scroll;
            label.ClipContents = clip;
            label.MouseFilter = mouse;
        });
        // Reserve three lines in the 1920x1080 layout so the relic stays on the plate.
        label.AutoSizeEnabled = false;
        label.FitContent = false;
        label.CustomMinimumSize = new Vector2(minimum.X, 108);
        label.ScrollActive = true;
        label.ClipContents = true;
        label.MouseFilter = Control.MouseFilterEnum.Stop;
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
