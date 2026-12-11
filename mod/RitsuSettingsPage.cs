using System.Runtime.CompilerServices;
using MegaCrit.Sts2.Core.Localization;
using STS2RitsuLib;
using STS2RitsuLib.Settings;
using STS2RitsuLib.Utils.Persistence;

namespace GPTRegent;

internal static class RitsuSettingsPage
{
#if COMBAT_TEST
    public static void CheckLanguages(){
        var page=ModSettingsRegistry.GetPages().Single(p=>p.ModId=="GPTRegent");
        var loc=LocManager.Instance;
        string previous=loc.Language;
        try{
            foreach(string lang in new[]{"eng","zhs"}){
                loc.SetLanguage(lang);
                var section=page.Sections.Single();
                var labels=new[]{page.Title?.Resolve(),page.Description?.Resolve(),section.Title?.Resolve()}
                    .Concat(section.Entries.SelectMany(e=>new[]{e.Label?.Resolve(),e.Description?.Resolve()})).ToArray();
                if(labels.Length!=11 || labels.Any(s=>string.IsNullOrWhiteSpace(s) || (lang=="zhs")!=s.Any(c=>c>='一' && c<='鿿')))
                    throw new InvalidOperationException("Incomplete settings localization: "+lang);
                Godot.GD.Print("[test] ",lang," ",string.Join(" | ",labels));
            }
        }finally{loc.SetLanguage(previous);}
    }
    public static void Exercise(string key,bool value){
        var page=ModSettingsRegistry.GetPages().Single(p=>p.ModId=="GPTRegent");
        var toggles=page.Sections.SelectMany(s=>s.Entries).OfType<ToggleModSettingsEntryDefinition>().ToArray();
        if(toggles.Length!=4)throw new InvalidOperationException("Expected four switches");
        var binding=toggles.Single(t=>t.Id==key).Binding;
        binding.Write(value);
        binding.Save();
        if(binding.Read()!=value)throw new InvalidOperationException(key);
    }
#endif
    [MethodImpl(MethodImplOptions.NoInlining)]
    public static void Register(string[] keys, Func<string,bool> read, Action<string,bool> write, Action save)
    {
        const string id="GPTRegent";
        static ModSettingsText Text(string zh,string en) =>
            ModSettingsText.DynamicFullRefreshOnly(()=>LocManager.Instance?.Language is "zhs" or "zht" ? zh : en);

        var title=Text("GPT 储君美化","GPT Regent Cosmetics");
        RitsuLibFramework.RegisterModSettings(id,page=>{
            page.WithTitle(title).WithModDisplayName(title)
                .WithDescription(Text("控制卡面、悬停插画和战斗特效的开关。","Toggle card art, hover illustrations, and combat effects."));
            page.AddSection("visuals",section=>{
                section.WithTitle(Text("外观","Appearance"));
                void Toggle(string key,ModSettingsText label,ModSettingsText description){
                    var binding=ModSettingsBindings.Callback(id,key,()=>read(key),v=>write(key,v),save,SaveScope.Global);
                    section.AddToggle(key,label,binding,description);
                }
                foreach(var key in keys){
                    switch(key){
                        case "cardArt":
                            Toggle(key,Text("自定义卡面","Custom card art"),
                                Text("下次显示卡牌时生效，含详情大图。","Applies the next time a card is shown, including in the detail view."));
                            break;
                        case "combatHover":
                            Toggle(key,Text("战斗悬停表情","Combat hover expressions"),
                                Text("指向储君或对应手牌时显示插画。","Show an illustration when hovering over the Regent or a supported card in hand."));
                            break;
                        case "roomHover":
                            Toggle(key,Text("商店与篝火悬停插画","Shop and rest site hover art"),
                                Text("指向房间里的储君时显示插画。","Show an illustration when hovering over the Regent at a shop or rest site."));
                            break;
                        case "battleEffects":
                            Toggle(key,Text("自定义战斗特效","Custom combat effects"),
                                Text("下一场战斗生效。关闭后使用原版特效，保留龙娘的出牌动作。","Applies from the next combat. Turn off to use the original effects and keep the skin’s card-play animations."));
                            break;
                    }
                }
            });
        });
    }
}
