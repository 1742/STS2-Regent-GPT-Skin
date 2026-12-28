namespace GPTRegent;

internal static partial class SkinSettings
{
    private const string SettingsName="gpt_regent_settings.json", ModId="GPTRegent";
    internal const string CombatHover="combatHover", RoomHover="roomHover", Effects="battleEffects";
    internal const string RestButton="restButton";
    internal static readonly string[] Keys=[CombatHover,RoomHover,RestButton,Effects];
    internal const string ExecutionMode="executionMode", ExecutionDamage="executionDamage";
    internal const string SoloExecution="soloExecution", CoopExecution="coopExecution";
    internal static bool SoloEnabled=>Enabled(SoloExecution);
    internal static bool CoopEnabled=>Read(CoopExecution,false);
    internal const string Never="never", ByCard="byCard", Eclipse="eclipse", Daybreak="daybreak";
    internal const int MaxDamageThreshold=500;
    // Transient solo combat override. Never serialize it into either outfit preference.
    internal static bool? LocalLook {get;set;}
    internal static bool Alternate=>LocalLook ?? (AppearanceOwner.Managed ? AppearanceSettings.Current.Outfit==Outfit.Astra : Enabled("alternateOutfit"));
    internal static string Animation {
        get=>Read(ExecutionMode,ByCard) switch {Never=>Never,Eclipse=>Eclipse,Daybreak=>Daybreak,_=>ByCard};
        set=>values[ExecutionMode]=value;
    }
    internal static bool LordFilm=>Animation==Daybreak || (Animation==ByCard && !Alternate);
    internal static int MinimumDamage {
        get=>Math.Clamp(Read(ExecutionDamage,100),0,MaxDamageThreshold);
        set=>values[ExecutionDamage]=Math.Clamp(value,0,MaxDamageThreshold);
    }
    internal static string ActorRoot=>Alternate?"res://gpt_regent/alternate/":"res://gpt_regent/";
}
