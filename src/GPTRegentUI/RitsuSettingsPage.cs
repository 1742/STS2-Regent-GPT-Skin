using System.Runtime.CompilerServices;
using MegaCrit.Sts2.Core.Localization;
using STS2RitsuLib;
using STS2RitsuLib.Settings;
using STS2RitsuLib.Utils.Persistence;

namespace GPTRegentUI;

internal static class RitsuSettingsPage
{
    [MethodImpl(MethodImplOptions.NoInlining)]
    public static void Register(string[] keys, Func<string,bool> read, Action<string,bool> write, Action save)
    {
        const string id="GPTRegentUI";
        static ModSettingsText Text(string zh,string en) =>
            ModSettingsText.DynamicFullRefreshOnly(()=>LocManager.Instance?.Language is "zhs" or "zht" ? zh : en);

        var title=Text("GPT 储君界面","GPT Regent UI");
        RitsuLibFramework.RegisterModSettings(id,page=>{
            page.WithTitle(title).WithModDisplayName(title)
                .WithDescription(Text("调整卡框和战斗界面。","Customize frames and combat UI."));
            page.AddSection("visuals",section=>{
                section.WithTitle(Text("外观","Appearance"));
                void Toggle(string key,ModSettingsText label,ModSettingsText description){
                    var binding=ModSettingsBindings.Callback(id,key,()=>read(key),v=>write(key,v),save,SaveScope.Global);
                    section.AddToggle(key,label,binding,description);
                }
                foreach(var key in keys){
                    switch(key){
                        case SkinSettings.Frames:
                            Toggle(key,Text("自定义卡牌框","Custom card frames"),
                                Text("关闭后，下次加载卡牌时使用原版牌框和费用角标。卡面插画单独设置。","Turn off to restore the original frames and cost icons when cards next load. Card art is set separately."));
                            break;
                        case SkinSettings.Hud:
                            Toggle(key,Text("自定义战斗界面","Custom combat UI"),
                                Text("下一场战斗生效。控制抽牌堆、弃牌堆、消耗堆、能量与星辉计数器和结束回合按钮的外观。","Applies from the next combat. Changes the draw, discard and exhaust piles, energy and star counters, and End Turn button."));
                            break;
                    }
                }
            });
        });
    }
}
