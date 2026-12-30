using System.Runtime.CompilerServices;
using MegaCrit.Sts2.Core.Localization;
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
                if(labels.Length!=2+page.Sections.Count()+2*entries.Length+choices.Options.Count() || labels.Any(s=>string.IsNullOrWhiteSpace(s) || (lang=="zhs")!=s.Any(c=>c>='一' && c<='鿿')))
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
        var page=ModSettingsRegistry.GetPages().Single(p=>p.ModId.StartsWith("GPTRegent",StringComparison.Ordinal));
        var toggles=page.Sections.SelectMany(s=>s.Entries).OfType<ToggleModSettingsEntryDefinition>();
        var binding=toggles.Single(t=>t.Id==key).Binding;
        binding.Write(value);
        binding.Save();
        if(binding.Read()!=value)throw new InvalidOperationException(key);
    }
#endif
    [MethodImpl(MethodImplOptions.NoInlining)]
    public static void Append(object builder,string[] keys, Func<string,bool> read, Action<string,bool> write, Action save)
    {
        const string id="GPTRegent";
        static ModSettingsText Text(string zh,string en) =>
            ModSettingsText.DynamicFullRefreshOnly(()=>LocManager.Instance?.Language is "zhs" or "zht" ? zh : en);

        var page=(ModSettingsPageBuilder)builder;
        page.AddSection("visuals",section=>{
            section.WithTitle(Text("外观","Appearance"));
            void Toggle(string key,ModSettingsText label,ModSettingsText description){
                var binding=ModSettingsBindings.Callback(id,key,()=>read(key),v=>write(key,v),save,SaveScope.Global);
                section.AddToggle(key,label,binding,description);
            }
            foreach(var key in keys){
                switch(key){
                    case "combatHover":
                        Toggle(key,Text("战斗悬停表情","Combat hover expressions"),
                            Text("指向储君或对应手牌时显示插画。Lord 形态下自动隐藏。","Show an illustration when hovering over the Regent or a supported card in hand. Hidden in Lord form."));
                        break;
                    case "roomHover":
                        Toggle(key,Text("商店与篝火悬停插画","Shop and rest site hover art"),
                            Text("指向房间里的储君时显示插画。","Show an illustration when hovering over the Regent at a shop or rest site."));
                        break;
                    case SkinSettings.RestButton:
                        Toggle(key,Text("替换篝火休息按钮","Replace rest site button"),
                            Text("下次进入篝火时，将休息按钮换成「重置」，回血效果不变。","Replace Rest with Reset at the next rest site. Healing stays the same."));
                        break;
                    case SkinSettings.SecondForm:
                        Toggle(key,Text("Lord 第二形态","Lord transformation"),
                            Text("需开启战斗特效。单人战斗中首次打出虚空形态、创世纪、封印王座或剑圣时变身，持续至战斗结束。含快速闪烁，下场战斗生效。",
                                "Requires combat effects. In solo combat, the first Void Form, Genesis, The Sealed Throne or Sword Sage transforms Astra until combat ends. Includes rapid flashes. Applies next combat."));
                        break;
                    case "battleEffects":
                        Toggle(key,Text("自定义战斗特效","Custom combat effects"),
                            Text("下一场战斗生效。关闭后使用原版特效，保留龙娘的出牌动作。","Applies from the next combat. Turn off to use the original effects and keep the skin’s card-play animations."));
                        break;
                }
            }
        });
        page.AddSection("execution",section=>{
            section.WithTitle(Text("处决动画","Finishers"));
            section.AddToggle(SkinSettings.SoloExecution,Text("单人处决","Solo finishers"),
                ModSettingsBindings.Callback(id,SkinSettings.SoloExecution,()=>SkinSettings.SoloEnabled,
                    v=>write(SkinSettings.SoloExecution,v),save,SaveScope.Global),
                Text("单人战斗中播放处决动画。","Play finishers in solo combat."));
            section.AddToggle(SkinSettings.CoopExecution,Text("多人处决（仅本机）","Multiplayer finishers (local only)"),
                ModSettingsBindings.Callback(id,SkinSettings.CoopExecution,()=>SkinSettings.CoopEnabled,
                    v=>write(SkinSettings.CoopExecution,v),save,SaveScope.Global),
                Text("轮到你的攻击结算时，预计能结束战斗就直接播放处决。仅自己可见，点击或按 Esc 跳过。",
                    "Replace your attack animation locally when it is expected to win combat. Click or press Esc to skip."));
            var mode=ModSettingsBindings.Callback(id,SkinSettings.ExecutionMode,
                ()=>SkinSettings.Animation,v=>SkinSettings.Animation=v,save,SaveScope.Global);
            section.AddChoice(SkinSettings.ExecutionMode,Text("动画选择","Animation"),mode,
                new ModSettingsChoiceOption<string>[]{
                    new(SkinSettings.Never,Text("从不","Never")),
                    new(SkinSettings.ByCard,Text("按攻击牌","Match attack card")),
                    new(SkinSettings.Eclipse,Text("执月遮幕","Lunar Veil")),
                    new(SkinSettings.Daybreak,Text("碎星开天","Daybreak"))
                },!FilmQueue.SupportedPlatform
                    ? Text("处决仅支持 Windows x64。当前平台已自动停用处决，保留你的选择。",
                        "Finishers require Windows x64. They are disabled on this platform. Your selection is preserved.")
                    : !FilmQueue.Available
                    ? Text("H.264 解码失败，处决已停用。重启游戏后重试。",
                        "H.264 decoding failed. Finishers are disabled until restart.")
                    : Text("需开启战斗特效。手动打出致胜攻击时，君王之剑、锻打成型和战火铸就用「碎星开天」，其余用「执月遮幕」。Lord 形态下暂停处决。",
                        "Requires combat effects. For manual lethal attacks, Sovereign Blade, Beat into Shape and Wrought in War use Daybreak. Others use Lunar Veil. Finishers are disabled in Lord form."));
            var minimum=ModSettingsBindings.Callback(id,SkinSettings.ExecutionDamage,
                ()=>SkinSettings.MinimumDamage,v=>SkinSettings.MinimumDamage=v,save,SaveScope.Global);
            section.AddIntSlider(SkinSettings.ExecutionDamage,Text("处决最低伤害","Minimum finisher damage"),
                minimum,0,SkinSettings.MaxDamageThreshold,description:Text(
                    "累计本牌对最后目标的伤害，扣除格挡，含溢出。设为 0 不限伤害。",
                    "Total damage to the last target after block, including overkill. Set to 0 for no minimum."));
        });
    }
}
