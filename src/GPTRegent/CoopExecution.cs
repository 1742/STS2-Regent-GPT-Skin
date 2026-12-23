using Godot;
using MegaCrit.Sts2.Core.Context;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Multiplayer.Game;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Runs;

namespace GPTRegent;

internal static partial class Execution
{
    private static bool Solo(Creature owner)=>SkinSettings.SoloEnabled &&
        owner.CombatState?.Players.Count==1 && RunManager.Instance.NetService.Type==NetGameType.Singleplayer;
    private static bool LocalCoop(Creature owner)=>SkinSettings.CoopEnabled &&
        RunManager.Instance.NetService.Type is NetGameType.Host or NetGameType.Client &&
        LocalContext.IsMe(owner) && owner.CombatState?.Players.Count>1;

    internal static bool DeferRelease(Creature owner)=>CanForecast && LocalCoop(owner) &&
        FilmQueue.Available && SkinSettings.Animation!=SkinSettings.Never && SkinSettings.Enabled(SkinSettings.Effects);

    private static NRun? watchedRun;
    private static bool localLethal;

    // A forecast only replaces the local presentation. A kill by a different
    // source, a nonlethal result or a shortfall must never earn this card a poster.
    private static void WatchCoop(NRun run){
        watchedRun=run;
        run.TreeExiting+=LeaveCoop;
    }

    private static void UnwatchRun(){
        if(GodotObject.IsInstanceValid(watchedRun))watchedRun!.TreeExiting-=LeaveCoop;
        watchedRun=null;
        localLethal=false;
    }

    private static void LeaveCoop(){
        waiting.Clear();
        if(watchedRun!=null)Close();
        else DiscardPrepared();
    }
}
