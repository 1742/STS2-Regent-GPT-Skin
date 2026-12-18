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
                var entries=page.Sections.SelectMany(s=>s.Entries).ToArray();
                var choices=entries.OfType<ChoiceModSettingsEntryDefinition<string>>().Single();
                var labels=new[]{page.Title?.Resolve(),page.Description?.Resolve()}
                    .Concat(page.Sections.Select(s=>s.Title?.Resolve()))
                    .Concat(entries.SelectMany(e=>new[]{e.Label?.Resolve(),e.Description?.Resolve()}))
                    .Concat(choices.Options.Select(o=>o.Label.Resolve())).ToArray();
                if(labels.Length!=24 || labels.Any(s=>string.IsNullOrWhiteSpace(s) || (lang=="zhs")!=s.Any(c=>c>='一' && c<='鿿')))
                    throw new InvalidOperationException("Incomplete settings localization: "+lang);
                Godot.GD.Print("[test] ",lang," ",string.Join(" | ",labels));
            }
        }finally{loc.SetLanguage(previous);}
    }
    public static void SetExecution(string mode,int damage){
        var entries=ModSettingsRegistry.GetPages().Single(p=>p.ModId=="GPTRegent").Sections
            .Single(s=>s.Id=="execution").Entries;
        var choice=entries.OfType<ChoiceModSettingsEntryDefinition<string>>().Single();
        var slider=entries.OfType<IntSliderModSettingsEntryDefinition>().Single();
        if(!choice.Options.Any(o=>o.Value==mode) || damage<slider.MinValue || damage>slider.MaxValue)
            throw new InvalidOperationException("Invalid execution option");
        choice.Binding.Write(mode);
        slider.Binding.Write(damage);
        slider.Binding.Save();
        SkinSettings.Load();
        if(choice.Binding.Read()!=mode || slider.Binding.Read()!=damage)
            throw new InvalidOperationException("Execution settings did not persist");
    }
    public static void Exercise(string key,bool value){
        var page=ModSettingsRegistry.GetPages().Single(p=>p.ModId=="GPTRegent");
        var toggles=page.Sections.SelectMany(s=>s.Entries).OfType<ToggleModSettingsEntryDefinition>().ToArray();
        if(toggles.Length!=SkinSettings.Keys.Length)throw new InvalidOperationException("Unexpected switch count");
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
                .WithDescription(Text("调整卡面、卡框、战斗界面、悬停插画、战斗特效和处决动画。","Customize card art, frames, combat UI, hover illustrations, combat effects and finishers."));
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
                        case SkinSettings.Frames:
                            Toggle(key,Text("自定义卡牌框","Custom card frames"),
                                Text("关闭后，下次加载卡牌时使用原版牌框和费用角标。卡面插画单独设置。","Turn off to restore the original frames and cost icons when cards next load. Card art is set separately."));
                            break;
                        case SkinSettings.Hud:
                            Toggle(key,Text("自定义战斗界面","Custom combat UI"),
                                Text("下一场战斗生效。控制抽牌堆、弃牌堆、消耗堆、能量与星辉计数器和结束回合按钮的外观。","Applies from the next combat. Changes the draw, discard and exhaust piles, energy and star counters, and End Turn button."));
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
            page.AddSection("execution",section=>{
                section.WithTitle(Text("单人处决","Solo finishers"));
                var mode=ModSettingsBindings.Callback(id,SkinSettings.ExecutionMode,
                    ()=>SkinSettings.Animation,v=>SkinSettings.Animation=v,save,SaveScope.Global);
                section.AddChoice(SkinSettings.ExecutionMode,Text("处决动画","Finisher animation"),mode,
                    new ModSettingsChoiceOption<string>[]{
                        new(SkinSettings.Never,Text("从不","Never")),
                        new(SkinSettings.ByCard,Text("跟随外观","Match outfit")),
                        new(SkinSettings.Eclipse,Text("执月遮幕","Lunar Veil")),
                        new(SkinSettings.Daybreak,Text("碎星开天","Daybreak"))
                    },!FilmQueue.SupportedPlatform
                        ? Text("处决仅支持 Windows x64。当前平台已自动停用处决，保留你的选择。",
                            "Finishers require Windows x64. They are disabled on this platform. Your selection is preserved.")
                        : !FilmQueue.Available
                        ? Text("H.264 解码失败，处决已停用。重启游戏后重试。",
                            "H.264 decoding failed. Finishers are disabled until restart.")
                        : Text("开启战斗特效后，手动打出攻击牌结束战斗时触发。跟随外观时，Astra 使用「执月遮幕」，Lord 使用「碎星开天」。",
                            "Requires combat effects and a manually played lethal attack. Match outfit uses Lunar Veil for Astra and Daybreak for Lord."));
                var minimum=ModSettingsBindings.Callback(id,SkinSettings.ExecutionDamage,
                    ()=>SkinSettings.MinimumDamage,v=>SkinSettings.MinimumDamage=v,save,SaveScope.Global);
                section.AddIntSlider(SkinSettings.ExecutionDamage,Text("处决最低伤害","Minimum finisher damage"),
                    minimum,0,SkinSettings.MaxDamageThreshold,description:Text(
                        "累计本牌对最后目标的伤害，扣除格挡，含溢出。设为 0 不限伤害。",
                        "Total damage to the last target after block, including overkill. Set to 0 for no minimum."));
            });
        });
    }
}
