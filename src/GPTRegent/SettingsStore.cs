using STS2RitsuLib;
using STS2RitsuLib.Settings;
using MegaCrit.Sts2.Core.Localization;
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
        // The optional packs share only BCL delegates across mod load contexts.
        // Collect on Init, then assemble one page after all initializers return.
        AssemblyLoadContext.GetLoadContext(typeof(SkinSettings).Assembly)!.Resolving+=ResolveRitsu;
        var domain=AppDomain.CurrentDomain;
        if(domain.GetData(PageKey) is not Dictionary<string,Action<object>> sections){
            sections=new();
            domain.SetData(PageKey,sections);
        }
        sections[ModId]=AppendSections;
        domain.AssemblyLoad+=Loaded;
        TryRegister();
    }

    internal static void Load(){
        try{
            values=File.Exists(file)?JsonNode.Parse(File.ReadAllText(file))?.AsObject()??new():new();
#if !REGENT_CARDS && !REGENT_UI
            values.Remove("alternateOutfit");
#endif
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
    private const string PageKey="GPTRegent.Settings.Sections.v1";
    private static void AppendSections(object page){
        RitsuSettingsPage.Append(page,Keys,Enabled,Set,Save);
    }
    private static void Register(){
        try{
            var sections=(Dictionary<string,Action<object>>)AppDomain.CurrentDomain.GetData(PageKey)!;
            string[] order=["GPTRegent","GPTRegentUI","GPTRegentCards"];
            if(order.First(sections.ContainsKey)!=ModId)return;
            CombinedPage.Register(ModId,order.Where(sections.ContainsKey).Select(k=>sections[k]).ToArray());
            GD.Print($"[{ModId}] RitsuLib settings registered: ",sections.Count," packs");
        }catch(Exception e){GD.PushWarning($"[{ModId}] settings page: "+e);}
    }
    private static Assembly? ResolveRitsu(AssemblyLoadContext context,AssemblyName name)=>
        name.Name?.StartsWith("STS2-RitsuLib",StringComparison.Ordinal)==true
            ? AppDomain.CurrentDomain.GetAssemblies().FirstOrDefault(a=>a.GetName().Name==name.Name):null;
}

internal static class CombinedPage
{
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    internal static void Register(string id,Action<object>[] sections){
        static ModSettingsText Text(string zh,string en)=>
            ModSettingsText.DynamicFullRefreshOnly(()=>LocManager.Instance?.Language is "zhs" or "zht"?zh:en);
        var title=Text("GPT 储君美化","GPT Regent Cosmetics");
        RitsuLibFramework.RegisterModSettings(id,page=>{
            page.WithTitle(title).WithModDisplayName(title)
                .WithDescription(Text("调整已启用的储君外观组件。","Customize the enabled Regent cosmetics."));
            foreach(var append in sections)append(page);
        });
    }
}
