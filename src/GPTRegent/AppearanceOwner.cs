using System.Reflection;
using Godot;
using MegaCrit.Sts2.Core.Entities.Players;

namespace GPTRegent;

// Optional Skin Changer author API. A preview player has no real seat.
internal static class AppearanceOwner
{
    private delegate bool SeatQuery(Player player,string group,out string? provider);
    private static readonly Func<string,string?>? selected=Bind<Func<string,string?>>(
        "SkinService","GetSelectedRuntimeProvider",typeof(string));
    private static readonly SeatQuery? seat=Bind<SeatQuery>("MultiplayerSkinSync",
        "TryGetPlayerSelectedRuntimeProvider",typeof(Player),typeof(string),typeof(string).MakeByRefType());

    private static T? Bind<T>(string type,string method,params Type[] args) where T:Delegate {
        try {
            var assembly=AppDomain.CurrentDomain.GetAssemblies()
                .FirstOrDefault(a=>a.GetName().Name=="Gurio.SkinChanger");
            return assembly?.GetType("STS2SkinChanger.Core."+type)?
                .GetMethod(method,BindingFlags.Static|BindingFlags.Public|BindingFlags.NonPublic,null,args,null)?
                .CreateDelegate<T>();
        } catch(Exception e) {
            GD.PushWarning("[GPTRegent] "+method+": "+e.Message);
            return null;
        }
    }

    internal static bool Managed=>selected!=null;
    internal static bool Active(Player? player=null){
        if(selected==null)return true;
        try {
            if(player!=null && seat!=null && seat(player,"regent",out var provider))
                return provider=="GPTRegent";
            return selected("regent")=="GPTRegent";
        }catch(Exception){return false;}
    }
}
