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
        var hooks = new Harmony("gpt.regent.text");
        hooks.Patch(AccessTools.Method(typeof(LocTable), nameof(LocTable.GetRawText)),
            postfix: new HarmonyMethod(typeof(Dialogue), nameof(Translate)) { priority = Priority.Last });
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
        if (!GPTRegent.AppearanceOwner.Active() || __0.IsRandom || __0.IsLocked || __0.Character is not Regent ||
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

    // Never merge into the shared table. A skin switch can reuse it without a locale reload.
    private static readonly Dictionary<(string, string), Dictionary<string, string>> Tables = new();

    private static void Translate(string ____name, string __0, ref string __result)
    {
        if (____name is not ("characters" or "ancients")) return;
        var lang = LocManager.Instance?.Language;
        if (lang is not ("eng" or "zhs")) return;
        if (!Tables.TryGetValue((lang, ____name), out var entries)) {
            try {
                var path = $"res://GPTRegentText/dialogue/{lang}/{____name}.json";
                entries = JsonSerializer.Deserialize<Dictionary<string, string>>(Godot.FileAccess.GetFileAsString(path)) ?? new();
            } catch (Exception e) {
                GD.PushWarning($"[GPTRegentText] {lang}/{____name}: {e.Message}");
                entries = new();
            }
            Tables[(lang, ____name)] = entries;
        }
        if (entries.TryGetValue(__0, out var value) && GPTRegent.AppearanceOwner.Active())
            __result = value;
    }
}
