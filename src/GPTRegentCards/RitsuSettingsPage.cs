using System.Runtime.CompilerServices;
using System.Text.Json.Nodes;
using MegaCrit.Sts2.Core.Localization;
using STS2RitsuLib.Settings;
using STS2RitsuLib.Utils.Persistence;

namespace GPTRegentCards;

internal static partial class SkinSettings
{
    private const string SettingsName="gpt_regent_cards_settings.json";
    internal const string ModId="GPTRegentCards", Art="cardArt";
    private static readonly string[] Keys=[Art];

    static partial void ImportDefaults(){
        var previous=Path.Combine(Path.GetDirectoryName(file)!,"gpt_regent_settings.json");
        if(!File.Exists(previous))return;
        try{
            if(JsonNode.Parse(File.ReadAllText(previous))?[Art] is JsonValue node &&
               node.TryGetValue<bool>(out var enabled)){
                Set(Art,enabled);
                Save();
            }
        }catch(Exception e){Godot.GD.PushWarning("[GPTRegentCards] settings migration: "+e.Message);}
    }
}

internal static class RitsuSettingsPage
{
    [MethodImpl(MethodImplOptions.NoInlining)]
    public static void Append(object builder,string[] keys,Func<string,bool> read,Action<string,bool> write,Action save){
        const string id=SkinSettings.ModId;
        static ModSettingsText Text(string zh,string en)=>
            ModSettingsText.DynamicFullRefreshOnly(()=>LocManager.Instance?.Language is "zhs" or "zht"?zh:en);
        var page=(ModSettingsPageBuilder)builder;
        page.AddSection("cards",section=>{
            section.WithTitle(Text("卡面","Card art"));
            var key=SkinSettings.Art;
            var binding=ModSettingsBindings.Callback(id,key,()=>read(key),v=>write(key,v),save,SaveScope.Global);
            section.AddToggle(key,Text("自定义卡面","Custom card art"),binding,
                Text("控制 95 张卡牌的插画和详情大图。重新打开卡牌页面后生效。",
                     "Toggle 95 card illustrations and their inspection art. Reopen the card screen to apply."));
        });
    }
}
