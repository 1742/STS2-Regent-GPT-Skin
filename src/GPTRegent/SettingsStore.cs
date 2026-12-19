using System.Reflection;
using System.Runtime.Loader;
using System.Text.Json.Nodes;
using Godot;

#if REGENT_CARDS
namespace GPTRegentCards;
#elif REGENT_UI
namespace GPTRegentUI;
#else
namespace GPTRegent;
#endif

internal static partial class SkinSettings
{
    static partial void ImportDefaults();
    private static JsonObject values=new();
    private static string file="";
    private static int scheduled;
    private static T Read<T>(string key,T fallback)=>
        values[key] is JsonValue node && node.TryGetValue<T>(out var value) ? value : fallback;
    internal static bool Enabled(string key)=>Read(key,true);
    internal static void Set(string key,bool value)=>values[key]=value;

    internal static void Init(){
        file=ProjectSettings.GlobalizePath("user://"+SettingsName);
#if COMBAT_TEST
        if(System.Environment.GetEnvironmentVariable("GPT_REGENT_CAPTURE") is {} capture)
            file=Path.Combine(capture,SettingsName);
#endif
        Load();
        if(!File.Exists(file))ImportDefaults();
        AppDomain.CurrentDomain.AssemblyLoad+=Loaded;
        TryRegister();
    }

    internal static void Load(){
        try{
            values=File.Exists(file)?JsonNode.Parse(File.ReadAllText(file))?.AsObject()??new():new();
        }catch(Exception e){values=new();GD.PushWarning($"[{ModId}] settings read: "+e.Message);}
    }
    internal static void Save(){
        try{
            File.WriteAllText(file+".tmp",values.ToJsonString());
            File.Move(file+".tmp",file,true);
        }catch(Exception e){GD.PushWarning($"[{ModId}] settings save: "+e.Message);}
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
            GD.Print($"[{ModId}] RitsuLib settings registered");
        }catch(Exception e){GD.PushWarning($"[{ModId}] settings page: "+e.GetBaseException().Message);}
    }
    private static Assembly? ResolveRitsu(AssemblyLoadContext context,AssemblyName name)=>
        name.Name?.StartsWith("STS2-RitsuLib",StringComparison.Ordinal)==true
            ? AppDomain.CurrentDomain.GetAssemblies().FirstOrDefault(a=>a.GetName().Name==name.Name):null;
}
