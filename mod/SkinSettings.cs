using System.Reflection;
using System.Runtime.Loader;
using System.Text.Json;
using Godot;

namespace GPTRegent;

internal static class SkinSettings
{
    internal const string Art="cardArt", CombatHover="combatHover", RoomHover="roomHover", Effects="battleEffects";
    internal static readonly string[] Keys=[Art,CombatHover,RoomHover,Effects];
    private static Dictionary<string,bool> values=new();
    private static string file="";
    private static int scheduled;
    internal static bool Enabled(string key)=>values.GetValueOrDefault(key,true);
    internal static bool Alternate=>values.GetValueOrDefault("alternateOutfit",true);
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
            values=File.Exists(file)?JsonSerializer.Deserialize<Dictionary<string,bool>>(File.ReadAllText(file))??new():new();
        }catch(Exception e){values=new();GD.PushWarning("[GPTRegent] settings read: "+e.Message);}
    }
    internal static void Save(){
        try{
            File.WriteAllText(file+".tmp",JsonSerializer.Serialize(values));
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
            using var stream=main.GetManifestResourceStream("GPTRegent.RitsuBridge.dll")!;
            var page=context.LoadFromStream(stream).GetType("GPTRegent.RitsuBridge.Page",true)!;
            page.GetMethod("Register")!.Invoke(null,[Keys,(Func<string,bool>)Enabled,(Action<string,bool>)Set,(Action)Save]);
            GD.Print("[GPTRegent] RitsuLib settings registered");
        }catch(Exception e){GD.PushWarning("[GPTRegent] settings page: "+e.GetBaseException().Message);}
    }
    private static Assembly? ResolveRitsu(AssemblyLoadContext context,AssemblyName name)=>
        name.Name?.StartsWith("STS2-RitsuLib",StringComparison.Ordinal)==true
            ? AppDomain.CurrentDomain.GetAssemblies().FirstOrDefault(a=>a.GetName().Name==name.Name):null;
}
