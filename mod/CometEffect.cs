using System.Reflection;
using System.Reflection.Emit;
using System.Runtime.CompilerServices;
using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Nodes.Vfx;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    // Only wrap missiles created inside the three matching cards. Keep the original node alive
    // for its wait and shake, leaving other users of the factory untouched.
    private CardPlay? bombardment;
    private static bool cometPatched;
    private static void PatchComet(){
        PatchMissile(typeof(Comet));
        cometPatched=true;
    }
    private static void PatchMissile(Type card){
        var state=AccessTools.Method(card,"OnPlay")
            .GetCustomAttribute<AsyncStateMachineAttribute>()!.StateMachineType;
        new Harmony("gpt.regent.cosmetic.comet").Patch(AccessTools.Method(state,"MoveNext"),
            transpiler:new HarmonyMethod(typeof(BattleEffects),nameof(WrapMissile)));
    }
    private static IEnumerable<CodeInstruction> WrapMissile(IEnumerable<CodeInstruction> instructions,MethodBase original){
        var play=AccessTools.GetDeclaredFields(original.DeclaringType!).Single(f=>f.FieldType==typeof(CardPlay));
        var large=original.DeclaringType!.DeclaringType==typeof(Bombardment);
        var create=AccessTools.Method(large?typeof(NLargeMagicMissileVfx):typeof(NSmallMagicMissileVfx),"Create");
        var code=instructions.ToList();
        int index=code.FindIndex(i=>i.Calls(create));
        if(index<0||code.Count(i=>i.Calls(create))!=1)throw new MissingMethodException("Card missile");
        code.InsertRange(index+1,new[]{
            new CodeInstruction(OpCodes.Ldarg_0),new CodeInstruction(OpCodes.Ldfld,play),
            new CodeInstruction(OpCodes.Call,AccessTools.Method(typeof(BattleEffects),large?nameof(ReplaceLarge):nameof(ReplaceMissile)))
        });
        return code;
    }
    private static NLargeMagicMissileVfx? ReplaceLarge(NLargeMagicMissileVfx? missile,CardPlay play){
        if(Execution.Replacing(play)){missile?.Hide();return missile;}
        try{
            if(missile!=null&&play.Card is Bombardment&&Strike.Ready&&play.Target is {} target&&
                Active.TryGetValue(play.Player.Creature,out var host)&&host.effectsEnabled&&Live(host.layer)&&host.death==null&&
                NCombatRoom.Instance?.GetCreatureNode(target) is {} victim&&Live(victim)){
                var fx=new Strike(host,victim);
                host.playing.Add(fx);
                fx.Hit(target);
                host.bombardment=play;
                missile.Hide();
                Trace("bombardment missile hidden");
            }
        }catch(Exception e){GD.PushError("[GPTRegent] bombardment ",e);}
        return missile;
    }
    private static NSmallMagicMissileVfx? ReplaceMissile(NSmallMagicMissileVfx? missile,CardPlay play){
        if(Execution.Replacing(play)){missile?.Hide();return missile;}
        try{
            if(missile!=null&&play.Card is GuidingStar&&Starlight.Ready&&play.Target is {} enemy&&
                Active.TryGetValue(play.Player.Creature,out var caster)&&caster.effectsEnabled&&Live(caster.layer)&&caster.death==null&&
                NCombatRoom.Instance?.GetCreatureNode(enemy) is {} node&&Live(node)){
                var stars=new Starlight(caster,true);
                caster.playing.Add(stars);stars.Launch(node);
                missile.Hide();Trace("guiding missile hidden");
            }
            if(play.Card is Comet&&missile!=null&&Strike.Ready&&play.Target is {} target&&
                Active.TryGetValue(play.Player.Creature,out var host)&&host.effectsEnabled&&Live(host.layer)&&host.death==null&&
                NCombatRoom.Instance?.GetCreatureNode(target) is {} victim&&Live(victim)){
                host.motions.Play("attack",true);
                var fx=new Strike(host,victim);
                host.playing.Add(fx);
                fx.Hit(target);
                missile.Hide();
                Trace("comet missile hidden");
            }
        }catch(Exception e){GD.PushError("[GPTRegent] missile ",e);}
        return missile;
    }
}
