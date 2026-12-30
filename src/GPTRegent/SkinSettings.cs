using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Cards;

namespace GPTRegent;

internal static partial class SkinSettings
{
    private const string SettingsName="gpt_regent_settings.json", ModId="GPTRegent";
    internal const string CombatHover="combatHover", RoomHover="roomHover", Effects="battleEffects";
    internal const string RestButton="restButton";
    internal const string SecondForm="lordForm";
    internal static readonly string[] Keys=[CombatHover,RoomHover,RestButton,Effects,SecondForm];
    internal const string ExecutionMode="executionMode", ExecutionDamage="executionDamage";
    internal const string SoloExecution="soloExecution", CoopExecution="coopExecution";
    internal static bool SoloEnabled=>Enabled(SoloExecution);
    internal static bool CoopEnabled=>Read(CoopExecution,false);
    internal const string Never="never", ByCard="byCard", Eclipse="eclipse", Daybreak="daybreak";
    internal const int MaxDamageThreshold=500;
#if COMBAT_TEST
    internal static bool Alternate=>true;
#endif
    internal static string Animation {
        get=>Read(ExecutionMode,ByCard) switch {Never=>Never,Eclipse=>Eclipse,Daybreak=>Daybreak,_=>ByCard};
        set=>values[ExecutionMode]=value;
    }
    internal static bool LordFilm(CardModel? card)=>Animation==Daybreak ||
        (Animation==ByCard && card is SovereignBlade or BeatIntoShape or WroughtInWar);
    internal static int MinimumDamage {
        get=>Math.Clamp(Read(ExecutionDamage,100),0,MaxDamageThreshold);
        set=>values[ExecutionDamage]=Math.Clamp(value,0,MaxDamageThreshold);
    }
    internal const string ActorRoot="res://gpt_regent/alternate/";
}
