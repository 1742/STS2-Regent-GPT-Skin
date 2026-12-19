using Godot;
using System.Text.Json.Nodes;

namespace GPTRegentUI;

internal static partial class SkinSettings
{
    private const string SettingsName="gpt_regent_ui_settings.json", ModId="GPTRegentUI";
    internal const string Frames="cardFrames", Hud="combatHud";
    internal static readonly string[] Keys=[Frames,Hud];

    static partial void ImportDefaults(){
        var previous=Path.Combine(Path.GetDirectoryName(file)!,"gpt_regent_settings.json");
        if(!File.Exists(previous))return;
        try{
            var old=JsonNode.Parse(File.ReadAllText(previous));
            foreach(var key in Keys)
                if(old?[key] is JsonValue node && node.TryGetValue<bool>(out var enabled))
                    Set(key,enabled);
        }catch(Exception e){GD.PushWarning("[GPTRegentUI] settings migration: "+e.Message);}
    }
}
