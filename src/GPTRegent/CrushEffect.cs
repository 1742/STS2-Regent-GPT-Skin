using System.Reflection;
using System.Reflection.Emit;
using System.Runtime.CompilerServices;
using HarmonyLib;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Nodes.Vfx;
using MegaCrit.Sts2.Core.Nodes.Vfx.Cards;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private static bool crushPatched;

    private Landing? StartLanding(CardPlay play)
    {
        if(!Landing.Ready||death!=null)return null;
        bool area=play.Card is CrashLanding or CrushUnder;
        var enemies=NCombatRoom.Instance?.CreatureNodes
            .Where(n=>n.Entity.IsEnemy&&n.Entity.IsAlive&&(area||n.Entity==play.Target)).ToArray();
        if(enemies is not {Length:>0})return null;
        var landing=new Landing(this,enemies,play);
        playing.Add(landing);
        return landing;
    }

    // Scope the replacement to this card's factory call. Other users of
    // NSpikeSplashVfx, and plays without a live transformation, stay vanilla.
    private static void PatchCrush()
    {
        var state=AccessTools.Method(typeof(CrushUnder),"OnPlay")
            .GetCustomAttribute<AsyncStateMachineAttribute>()!.StateMachineType;
        new Harmony("gpt.regent.cosmetic.crush").Patch(AccessTools.Method(state,"MoveNext"),
            transpiler:new HarmonyMethod(typeof(BattleEffects),nameof(WrapSpikes)));
        crushPatched=true;
    }

    private static IEnumerable<CodeInstruction> WrapSpikes(IEnumerable<CodeInstruction> instructions,MethodBase original)
    {
        var play=AccessTools.GetDeclaredFields(original.DeclaringType!).Single(f=>f.FieldType==typeof(CardPlay));
        var create=AccessTools.Method(typeof(NSpikeSplashVfx),"Create",new[]{typeof(Creature),typeof(VfxColor)});
        var code=instructions.ToList();
        var call=code.Single(i=>i.Calls(create));
        int index=code.IndexOf(call);
        call.opcode=OpCodes.Ldarg_0;
        call.operand=null;
        code.InsertRange(index+1,new[]{
            new CodeInstruction(OpCodes.Ldfld,play),
            new CodeInstruction(OpCodes.Call,AccessTools.Method(typeof(BattleEffects),nameof(ReplaceSpikes)))
        });
        return code;
    }

    private static NSpikeSplashVfx? ReplaceSpikes(Creature target,VfxColor color,CardPlay play)
    {
        if(Execution.Replacing(play))return null;
        if(Active.TryGetValue(play.Player.Creature,out var host)&&host.LandingFor(play)!=null){
            Trace("crush spikes replaced");
            return null;
        }
        return NSpikeSplashVfx.Create(target,color);
    }

    private Landing? LandingFor(CardPlay play)=>playing.OfType<Landing>().FirstOrDefault(f=>f.Play==play);
}
