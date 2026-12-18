using System.Reflection;
using System.Runtime.Loader;
using System.Text.Json.Nodes;
using Godot;

namespace GPTRegent;

internal static class SkinSettings
{
    internal const string Art="cardArt", Frames="cardFrames", Hud="combatHud",
        CombatHover="combatHover", RoomHover="roomHover", Effects="battleEffects";
    internal static readonly string[] Keys=[Art,Frames,Hud,CombatHover,RoomHover,Effects];
    internal const string ExecutionMode="executionMode", ExecutionDamage="executionDamage";
    internal const string Never="never", ByCard="byCard", Eclipse="eclipse", Daybreak="daybreak";
    internal const int MaxDamageThreshold=500;
    private static JsonObject values=new();
    private static string file="";
    private static int scheduled;
    private static T Read<T>(string key,T fallback)=>
        values[key] is JsonValue node && node.TryGetValue<T>(out var value) ? value : fallback;
    internal static bool Enabled(string key)=>Read(key,true);
    internal static bool Alternate=>Enabled("alternateOutfit");
    internal static string Animation {
        get=>Read(ExecutionMode,ByCard) switch {Never=>Never,Eclipse=>Eclipse,Daybreak=>Daybreak,_=>ByCard};
        set=>values[ExecutionMode]=value;
    }
    internal static bool LordFilm=>Animation==Daybreak || (Animation==ByCard && !Alternate);
    internal static int MinimumDamage {
        get=>Math.Clamp(Read(ExecutionDamage,0),0,MaxDamageThreshold);
        set=>values[ExecutionDamage]=Math.Clamp(value,0,MaxDamageThreshold);
    }
    internal static string ActorRoot=>Alternate?"res://gpt_regent/alternate/":"res://gpt_regent/";
    internal static void Set(string key,bool value)=>values[key]=value;

    internal static void Init(){
        file=ProjectSettings.GlobalizePath("user://gpt_regent_settings.json");
#if COMBAT_TEST
        if(System.Environment.GetEnvironmentVariable("GPT_REGENT_CAPTURE") is {} capture)
            file=Path.Combine(capture,"gpt_regent_settings.json");
#endif
        Load();
        AppDomain.CurrentDomain.AssemblyLoad+=Loaded;
        TryRegister();
    }

    internal static void Load(){
        try{
            values=File.Exists(file)?JsonNode.Parse(File.ReadAllText(file))?.AsObject()??new():new();
        }catch(Exception e){values=new();GD.PushWarning("[GPTRegent] settings read: "+e.Message);}
    }
    internal static void Save(){
        try{
            File.WriteAllText(file+".tmp",values.ToJsonString());
            File.Move(file+".tmp",file,true);
        }catch(Exception e){GD.PushWarning("[GPTRegent] settings save: "+e.Message);}
    }

    private static void Loaded(object? sender,AssemblyLoadEventArgs e){
        if(e.LoadedAssembly.GetName().Name?.StartsWith("STS2-RitsuLib",StringComparison.Ordinal)==true)TryRegister();
    }
    private static void TryRegister(){
        var assemblies=AppDomain.CurrentDomain.GetAssemblies();
        if(!new[]{"STS2-RitsuLib.Runtime","STS2-RitsuLib.Shared","STS2-RitsuLib.Settings"}.All(
            name=>assemblies.Any(a=>a.GetName().Name==name)))return;
        if(Interlocked.Exchange(ref scheduled,1)!=0)return;
        AppDomain.CurrentDomain.AssemblyLoad-=Loaded;
        Callable.From(Register).CallDeferred();
    }
    private static void Register(){
        try{
            var main=typeof(SkinSettings).Assembly;
            var context=AssemblyLoadContext.GetLoadContext(main)!;
            context.Resolving+=ResolveRitsu;
            RitsuSettingsPage.Register(Keys,Enabled,Set,Save);
            GD.Print("[GPTRegent] RitsuLib settings registered");
        }catch(Exception e){GD.PushWarning("[GPTRegent] settings page: "+e.GetBaseException().Message);}
    }
    private static Assembly? ResolveRitsu(AssemblyLoadContext context,AssemblyName name)=>
        name.Name?.StartsWith("STS2-RitsuLib",StringComparison.Ordinal)==true
            ? AppDomain.CurrentDomain.GetAssemblies().FirstOrDefault(a=>a.GetName().Name==name.Name):null;
}
