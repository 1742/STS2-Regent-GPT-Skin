using Godot;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Commands;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Entities.Players;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Nodes.HoverTips;
using MegaCrit.Sts2.Core.Saves;
using MegaCrit.Sts2.Core.Settings;

namespace GPTRegent;

internal sealed partial class DuetTest
{
    internal static async Task Run(SceneTree tree,Player player,Node2D layer,string path,string poses){
        var d=Active=new DuetTest(player.Creature,layer,poses,path);
        var prefs=SaveManager.Instance.PrefsSave;
        var old=prefs.FastMode;
        var combat=CombatManager.Instance.DebugOnlyGetState()!;
        var hand=player.PlayerCombatState!.Hand;
        var enemies=combat.HittableEnemies.ToArray();
        async Task Wait(double t)=>await tree.ToSignal(tree.CreateTimer(t),SceneTreeTimer.SignalName.Timeout);
        var added=new List<CardModel>();
        async Task Add<T>() where T:CardModel{
            var card=combat.CreateCard<T>(player);
            await CardPileCmd.AddGeneratedCardToCombat(card,PileType.Hand,player);
            added.Add(card);
        }
        async Task Clear(){if(hand.Cards.Count>0)await CardPileCmd.RemoveFromCombat(hand.Cards.ToList());}
        var record=System.Environment.GetEnvironmentVariable("GPT_DUET_RECORD")=="1";
        int frame=0;
        string tag="init";
        using var frames=new StreamWriter(Path.Combine(path,"frames.csv"));
        frames.WriteLine("ms,frame,tag,cel,x,state,stage");
        var last=0UL;
        void Capture(){
            var ms=Time.GetTicksMsec();
            if(!record||tag=="init"||ms-last<15)return;
            last=ms;
            using var image=tree.Root.GetTexture().GetImage();
            if(image.SaveJpg(Path.Combine(path,$"f{frame:D5}.jpg"),.94f)!=Error.Ok)throw new IOException("capture");
            frames.WriteLine(FormattableString.Invariant($"{ms},{frame++},{tag},{d.cel},{d.x:F1},{d.phase},{d.number}"));
        }
        void Mark(string id){tag=id;d.Note("case-"+id);}
        try{
            prefs.FastMode=FastModeType.Normal;
            NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
            foreach(var foe in enemies){await CreatureCmd.SetMaxHp(foe,500);await CreatureCmd.SetCurrentHp(foe,500);}
            await Clear();await Add<VoidForm>();await Wait(.4);
            int round=combat.RoundNumber;
            RenderingServer.FramePostDraw+=Capture;
            Mark("void");await Wait(.55);
            if(!hand.Cards.OfType<VoidForm>().First().TryManualPlay(null))throw new Exception("void rejected");
            for(int i=0;i<200&&(combat.RoundNumber==round||!d.enabled);i++)await Wait(.10);
            for(int i=0;i<80&&(CombatManager.Instance.IsEnemyTurnStarted||hand.Cards.Count<5);i++)await Wait(.1);
            await Wait(.65);
            if(!d.enabled||combat.RoundNumber==round)throw new Exception("form missing");
            await Clear();
            await PlayerCmd.GainEnergy(40,player);
            var practice=System.Environment.GetEnvironmentVariable("GPT_DUET_PRACTICE");
            if(practice is "play" or "check"){
                NHoverTipSet.shouldBlockHoverTips=false;
                int startRound=combat.RoundNumber;
                for(int batch=1;CombatManager.Instance.IsInProgress&&combat.RoundNumber==startRound&&!CombatManager.Instance.IsEnemyTurnStarted;batch++){
                    if(player.PlayerCombatState!.Energy<10)await PlayerCmd.GainEnergy(40,player);
                    added.Clear();
                    foreach(char c in "AAADAAAD"){
                        if(c=='D')await Add<DefendRegent>();else await Add<StrikeRegent>();
                    }
                    d.Note("practice-"+batch);
                    if(practice=="check"){
                        await Wait(.5);
                        if(hand.Cards.Count!=8)throw new Exception("practice hand");
                        if(batch==2){
                            if(string.Concat(d.sequence)!="123123"||d.aborts!=2||d.hero.Block!=10||d.phase!=Phase.Home)
                                throw new Exception("practice recycle");
                            GD.Print("[duet] PASS practice");return;
                        }
                        foreach(var card in added){
                            if(!card.TryManualPlay(card is StrikeRegent?enemies[0]:null))throw new Exception("practice input");
                            await Wait(.47);
                        }
                    }
                    while(CombatManager.Instance.IsInProgress&&combat.RoundNumber==startRound&&!CombatManager.Instance.IsEnemyTurnStarted&&
                          (hand.Cards.Count>0||player.PlayerCombatState!.PlayPile.Cards.Count>0||d.phase!=Phase.Home))await Wait(.12);
                }
                return;
            }
            var failures=new List<string>();
            async Task Case(string id,string cards,string expected,int damage,int count,double delay,FastModeType mode=FastModeType.Normal){
                prefs.FastMode=mode;
                added.Clear();
                foreach(var ch in cards){
                    if(ch=='D')await Add<DefendRegent>();
                    else if(ch=='S'){await PlayerCmd.SetStars(7,player);await Add<SevenStars>();}
                    else if(ch=='X'){await PlayerCmd.SetStars(4,player);await Add<Stardust>();}
                    else await Add<StrikeRegent>();
                }
                await Wait(.39);
                var queue=added.ToArray();
                int hp=enemies.Sum(e=>e.CurrentHp),armor=enemies.Sum(e=>e.Block),block=d.hero.Block,before=d.swings,contacts=d.contacts,aborted=d.aborts,relinked=d.relinks,backs=d.returns;
                d.sequence.Clear();Mark(id);
                await Wait(.24);
                for(int i=0;i<queue.Length;i++){
                    char ch=cards[i];
                    var victim=ch=='A'?enemies[0]:ch=='B'?enemies[1]:null;
                    d.Note("input-"+ch);
                    if(!queue[i].TryManualPlay(victim))throw new Exception("Rejected "+id+" "+i);
                    if(i==queue.Length-1)break;
                    if(id=="resume"){
                        for(int j=0;j<110&&d.phase!=Phase.Withdraw;j++)await Wait(.015);
                        if(d.phase!=Phase.Withdraw)throw new Exception("missed recovery");
                        await Wait(.072);
                    }else await Wait(delay);
                }
                await Wait(1.35);
                for(int i=0;i<150&&(d.phase!=Phase.Home||d.contacts<contacts+count||queue.Any(c=>hand.Cards.Contains(c)));i++)await Wait(.04);
                await Wait(.18);
                var seq=string.Concat(d.sequence);
                var dealt=hp-enemies.Sum(e=>e.CurrentHp);
                var absorbed=armor-enemies.Sum(e=>e.Block);
                string line=$"{id} sequence={seq} hp={dealt} absorbed={absorbed} shield={d.hero.Block-block} swings={d.swings-before} contacts={d.contacts-contacts} aborts={d.aborts-aborted} relink={d.relinks-relinked} returns={d.returns-backs} idle={d.phase==Phase.Home}";
                GD.Print("[duet] RESULT ",line);
                File.AppendAllText(Path.Combine(path,"results.txt"),line+"\n");
                if(d.phase!=Phase.Home||d.x!=0||seq!=expected||dealt+absorbed!=damage||d.swings-before!=expected.Length||d.contacts-contacts!=count||
                   d.hero.Block-block!=(cards.Contains('D')?5:0)||d.aborts-aborted!=(cards.Contains('D')?1:0)||id=="resume"&&d.relinks==relinked||
                   d.returns-backs!=(id is "late" or "guard" or "queue"?2:1))
                    failures.Add(id);
                Mark("gap");
                await Clear();
            }
            await Case("single","A","1",6,1,.55);
            await Case("pair","AA","12",12,2,.55);
            await Case("triple","AAA","123",18,3,.55);
            await Case("guard","ADA","11",12,2,.46);
            await Case("guard2","AAD","12",12,2,.46);
            await Case("resume","AA","12",12,2,.7);
            await Case("late","AA","11",12,2,.93);
            await Case("switch","AAB","121",18,3,.51);
            await Case("fast","AAA","123",18,3,.24,FastModeType.Fast);
            await Case("queue","AADA","121",18,3,.12);
            await Case("seven","S","1",98,14,.5);
            await Case("dust","X","1",20,4,.5);
            if(failures.Count>0)throw new Exception("validation "+string.Join(",",failures));
            if(d.attacks!=d.swings)throw new Exception("swing mismatch");
            GD.Print("[duet] PASS swings=",d.swings," contacts=",d.contacts," returns=",d.returns);
        }finally{
            RenderingServer.FramePostDraw-=Capture;
            prefs.FastMode=old;NHoverTipSet.shouldBlockHoverTips=false;
            d.Dispose();
        }
    }
}
