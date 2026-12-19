using System.Reflection;
using System.Reflection.Emit;
using System.Runtime.CompilerServices;
using HarmonyLib;
using MegaCrit.Sts2.Core.Commands;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Models.Cards;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    // The extra slash accompanies the temporary debuff, after the attack.
    // Restrict the substitution to this call site and this active card play.
    // Debuffs resolve sequentially and can outlive the visual nodes.
    private static readonly ConditionalWeakTable<CardPlay,object> ReplacedDyingStars=new();
    private static void PatchDyingStar(){
        var state=AccessTools.Method(typeof(DyingStar),"OnPlay")
            .GetCustomAttribute<AsyncStateMachineAttribute>()!.StateMachineType;
        new Harmony("gpt.regent.cosmetic.pulse").Patch(AccessTools.Method(state,"MoveNext"),
            transpiler:new HarmonyMethod(typeof(BattleEffects),nameof(WrapDyingStar)));
    }
    private static IEnumerable<CodeInstruction> WrapDyingStar(IEnumerable<CodeInstruction> instructions,MethodBase original){
        var play=AccessTools.GetDeclaredFields(original.DeclaringType!).Single(f=>f.FieldType==typeof(CardPlay));
        var method=AccessTools.Method(typeof(VfxCmd),nameof(VfxCmd.PlayOnCreature),new[]{typeof(Creature),typeof(string),typeof(bool)});
        var code=instructions.ToList();
        var call=code.Single(i=>i.Calls(method));
        int index=code.IndexOf(call);
        call.opcode=OpCodes.Ldarg_0;call.operand=null;
        code.InsertRange(index+1,new[]{
            new CodeInstruction(OpCodes.Ldfld,play),
            new CodeInstruction(OpCodes.Call,AccessTools.Method(typeof(BattleEffects),nameof(DyingStarSlash)))
        });
        return code;
    }
    private static void DyingStarSlash(Creature target,string path,bool force,CardPlay play){
        if(Execution.Replacing(play))return;
        if(path=="vfx/vfx_attack_slash"&&ReplacedDyingStars.TryGetValue(play,out _)){
            Trace("pulse slash replaced");return;
        }
        VfxCmd.PlayOnCreature(target,path,force);
    }
}
