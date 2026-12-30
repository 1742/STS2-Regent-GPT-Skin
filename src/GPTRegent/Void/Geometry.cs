#if VOID_LORD
using Godot;
using MegaCrit.Sts2.Core.Combat.History.Entries;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Nodes.Cards;
using static System.MathF;

namespace GPTRegent;
internal sealed partial class BattleEffects {
    private sealed partial class VoidScene {
        enum Shape { Circle,Chord,Hull,Vortex,Singularity,Ellipse,Newton,Voronoi,Chladni,Lorenz,
                     Mobius,Inverse,Bezier,Envelope,Potential,Norm,Basis,Symmetry,Disk }
        static readonly Vector2 Palm=new(66,-117),Body=new(0,-107);
        static readonly Color Ink=new("191525"),Red=new("ef1640"),Gold=new("b08844"),Ivory=new("fff9ed");
        sealed class Plot(Shape shape,Vector2 target) {
            internal Shape Kind=shape;
            internal Vector2 Target=target;
            internal float Age,LastHit=-1,Frame;
            internal int Side;
            internal Transform2D Map;
            internal string Name="",Join="";
            internal bool Fresh=true;
            internal int Hits;
            internal CardPlayStartedEntry? Play;
            internal bool Spin;
            internal float Angle,Finish=-1,Kick;
            internal readonly HashSet<Creature> Wave=new();
            internal readonly List<Vector2> Sites=new();
            internal bool Attack=>Kind<=Shape.Lorenz;
        }
        Plot? plot;
        int singles;
        float last=-10;
        DamageReceivedEntry? previousHit;
        Vector2 Position(Creature? creature){
            if(creature!=null&&NCombatRoom.Instance?.GetCreatureNode(creature) is {} node && Live(node))
                return lines.ToLocal(node.VfxSpawnPosition);
            return new(540,-95);
        }
        void Start(Shape shape,Creature? target=null){
            var old=clock-last<2.5f?plot:null;
            last=clock;
            plot=new(shape,Position(target));
            if(shape is Shape.Voronoi or Shape.Chladni or Shape.Lorenz){
                foreach(var foe in host.owner.CombatState!.HittableEnemies)plot.Sites.Add(Position(foe));
                if(plot.Sites.Count>0)plot.Target=plot.Sites.Aggregate(Vector2.Zero,(v,p)=>v+p)/plot.Sites.Count;
            }
            BeginStroke(plot,old);
            Trace("E2 "+shape);
        }
        internal void Cast(CardPlayStartedEntry entry){
            var play=entry.CardPlay;var c=play.Card;
            if(clock-last>3)singles=0;
            if(c.Type==CardType.Power)Start(DrawFrom(powers));
            else if(c.Type==CardType.Skill){
                if(Motions.Select(c)!="guard")Start(DrawFrom(skills));
            }else if(c.Type==CardType.Attack){
                bool all=c.TargetType==TargetType.AllEnemies;
                bool repeated=c is SovereignBlade && c.DynamicVars.HitCount.IntValue>1;
                bool targetedMulti=!all&&play.Target!=null&&(repeated||
                    c is CelestialMight or LunarBlast or HeavenlyDrill||c.GetType().Name=="MyShinies");
                Shape shape=c switch{
                    Stardust=>Shape.Lorenz,
                    SevenStars or Radiate or AstralPulse=>Shape.Chladni,
                    _ when all=>repeated?Shape.Chladni:Shape.Voronoi,
                    _ when play.Target==null=>Shape.Lorenz,
                    _ when targetedMulti=>DrawFrom(multi),
                    _ when Previous==Shape.Newton=>Shape.Chord,
                    _ when Previous==Shape.Chladni=>Shape.Vortex,
                    _ when Previous is Shape.Lorenz or Shape.Vortex=>Shape.Singularity,
                    _=>(Shape)(singles%5)
                };
                if(!targetedMulti&&shape<=Shape.Singularity)singles=(int)shape+1;
                Start(shape,play.Target);
                plot!.Play=entry;
                plot.Spin=targetedMulti&&shape==Shape.Vortex;
                if(plot.Spin)Trace("E2 spin");
            }
        }
        internal void Block(bool manual){
            if(manual)Start(DrawFrom(defenses));
            shieldAge=0;
        }
        internal void EndSpin(CardPlayFinishedEntry ended){
            if(plot is {Spin:true, Finish:<0} p && p.Play?.CardPlay==ended.CardPlay){
                p.Finish=p.Age;
                Trace("E2 spin end "+p.Hits);
            }
        }
        internal void Impact(DamageReceivedEntry hit){
            if(hit==previousHit||plot is not {Attack:true} p||hit.CardSource!=p.Play?.CardPlay.Card)return;
            previousHit=hit;
            // A long seven-hit play still hands its final stroke to the next card.
            last=clock;
            var t=Position(hit.Receiver);
            if(p.Kind is Shape.Voronoi or Shape.Chladni){
                // Multiple history entries from the same area hit share one wave.
                if(p.Wave.Contains(hit.Receiver)){p.Wave.Clear();p.Kind=Shape.Chladni;}
                if(p.Wave.Count==0)p.Hits++;
                p.Wave.Add(hit.Receiver);
            }else{p.Target=t;p.Hits++;}
            // An unfamiliar targeted attack may only reveal its extra hits here.
            if(!p.Spin&&p.Hits==2&&p.Kind<=Shape.Singularity){
                p.Kind=DrawFrom(multi);
                p.Spin=p.Kind==Shape.Vortex;
                SetMap(p);
            }
            if(p.Spin)p.Kick=1;
            if(p.Kind is not Shape.Voronoi and not Shape.Chladni||p.Wave.Count==1)p.LastHit=p.Age;
            StrikeAt(p,t);
            Trace("E2 impact "+p.Hits);
        }
        static readonly Vector2 Pin=new(386,371);
        static readonly Vector2[] Foci=[new(817,406),new(1026,427)];
        readonly InkBook book=SharedInk??=new();
        static InkBook? SharedInk;
        readonly Node2D flashes=new(){Name="InkContacts",ZIndex=2};
        readonly Plate[] graphite=new Plate[10];
        readonly float[] reveal=new float[10];
        readonly Draft[] sheets=new Draft[2];
        int front=1;
        Draft? opening;
        Plate main=null!,remnant=null!;
        Plot? prior;
        float shieldAge=1;
        int depth;
        readonly List<(NCard node,CardModel source,Color tint,bool visible)> falling=new();
        float HandFrame(){
            if(plot is not {} p)return 0;
            int type=p.Attack?0:p.Kind<Shape.Envelope?1:p.Kind<Shape.Basis?2:3;
            float phase=p.Attack?p.Age/.90f:p.Age/1.39f;
            return phase>=1?0:361+45*type+44*phase;
        }
        Vector2 Tip(){
            Vector2 Sample(float f){
                int i=(int)f;
                return assets.Tip[i].Lerp(assets.Tip[Math.Min(540,i+1)],f-i);
            }
            float hand=HandFrame();
            return new Vector2(978-506,666-1525)*(205f/1513)+Sample(clock*15%360)+(hand>0?Sample(hand):Vector2.Zero);
        }
        void BindInk(){
            for(int i=0;i<graphite.Length;i++)graphite[i]=new(book,paper,"Graphite"+i);
            main=new(book,root,"Stroke");
            remnant=new(book,root,"Underlay");
            root.AddChild(flashes);

        }
        // Preserve cards in the hand, the targeting cursor and all queue choices.
        // Attenuate only the resolved card display while the drawing crosses it.
        void FadeCard(float amount){
            var model=host.lastPlay?.CardPlay.Card;
            if(amount>0&&model!=null&&NCombatRoom.Instance?.Ui.GetCardFromPlayContainer(model) is {} node&&
                !falling.Any(item=>item.node==node))falling.Add((node,model,node.Modulate,node.Body.Visible));
            for(int i=falling.Count-1;i>=0;i--){
                var (card,source,tint,wasVisible)=falling[i];
                if(!Live(card)||card.Model!=source){falling.RemoveAt(i);continue;}
                if(amount<=0||source.Pile?.Type==PileType.Hand){
                    card.Modulate=tint;card.Body.Visible=wasVisible;falling.RemoveAt(i);
                }else if(source.Pile?.Type is PileType.Discard or PileType.Exhaust){
                    // CardPileCmd reparents the same view into the flight layer and
                    // overwrites its colour. Let the flight complete behind the ink.
                    card.Body.Hide();
                }else card.Modulate=new(tint,tint.A*(1-.98f*amount));
            }
        }
        static Transform2D Align(Vector2 from,Vector2 to,Vector2 target){
            var d=target-Palm;
            var x=d.Normalized().Rotated(-(to-from).Angle());
            float mag=d.Length()/from.DistanceTo(to);
            var y=new Vector2(-x.Y,x.X);
            var basis=new Transform2D(x*mag,y*mag,Vector2.Zero);
            basis.Origin=Palm-basis*from;
            return basis;
        }
        static readonly Transform2D Arena=new(0,new Vector2(-320,-488));
        void SetMap(Plot p){
            p.Side=p.Target.DistanceTo(Palm)>538?1:0;
            p.Name=p.Kind.ToString();
            p.Map=Arena;
            if(p.Kind<=Shape.Singularity){
                p.Name+=p.Side;
                p.Map=Align(Pin,Foci[p.Side],p.Target);
            }else if(p.Kind is Shape.Ellipse or Shape.Newton){
                var d=p.Target-Palm;
                Vector2 x=new(d.X/431,(d.Y-35)/431);
                p.Map=new(x,Vector2.Down,Palm-x*386-Vector2.Down*371);
            }else if(p.Kind is Shape.Voronoi or Shape.Chladni && p.Sites.Count>0){
                // Register the plate on the living group. Additional targets receive
                // their own foreground marks at the actual damage positions.
                var a=p.Sites.MinBy(v=>v.X);var b=p.Sites.MaxBy(v=>v.X);
                if(b.X-a.X>120){
                    float sx=Math.Clamp((b.X-a.X)/209,.8f,1.38f);
                    p.Map=new(Vector2.Right*sx,Vector2.Down,(a+b)*.5f-new Vector2(921.5f*sx,416.5f));
                }else p.Map=new(0,a-Foci[0]);
            }
        }
        // Cosmetic only. Keep this independent of the game's and the glitch's RNG.
        static readonly Draft[] bag=Enum.GetValues<Draft>();
        static readonly Random draftRandom=new();
        static int cursor=bag.Length;
        static bool shuffled;
        static Draft NextDraft(){
            if(cursor==bag.Length){
                var previous=bag[^1];
                cursor=0;
#if COMBAT_TEST
                if(System.Environment.GetEnvironmentVariable("GPT_REGENT_DRAFTS")=="1")
                    return bag[cursor++];
#endif
                draftRandom.Shuffle(bag);
                if(shuffled&&bag[0]==previous){
                    int k=draftRandom.Next(1,bag.Length);
                    (bag[0],bag[k])=(bag[k],bag[0]);
                }
                shuffled=true;
            }
            return bag[cursor++];
        }
        void BeginStroke(Plot p,Plot? old){
            SetMap(p);
            if(old==null||depth==5){
                front^=1;
                // A very fast second handoff can reuse a still-fading bank.
                for(int i=front*5;i<front*5+5;i++){
                    if(reveal[i]>0)graphite[i].Hide();
                    reveal[i]=0;
                }
                sheets[front]=opening??NextDraft();
                opening=null;
                depth=0;
                Trace("E2 draft "+sheets[front]);
            }
            depth++;
            (main,remnant)=(remnant,main);main.Hide();
            prior=old;
            if(old==null){remnant.Hide();return;}
            p.Join=Transition(old.Kind,p.Kind);
            if(p.Join!="")Trace("E2 join "+p.Join);
        }
        // Prepare only while the transformation is idle. If a card arrives
        // early, the same lazy constructors remain safe and take precedence.
        int warmStage;
        void PrimeInk(){
            if(warmStage>=10||age<.12f+warmStage*.065f||!LivePlot.Ready)return;
            int stage=warmStage++;
            if(stage==3){
                opening=NextDraft();
                graphite[0].ShowDraft(opening.Value,0,Transform2D.Identity,1);
                graphite[0].Hide();
                return;
            }
#if COMBAT_TEST
            using var timer=new InkTimer("Warm",stage);
#endif
            switch(stage){
                case 0:_=main.Drawing;break;
                case 1:_=remnant.Drawing;break;
                case 2:remnant.Drawing.Prime(true);break;
                case 4:main.Drawing.PrepareDisk();break;
                case 5:remnant.Drawing.PrepareDisk();break;
                case 6:main.Drawing.PrepareSand();break;
                case 7:remnant.Drawing.PrepareSand();break;
                case 8:main.Drawing.Prime();break;
                case 9:remnant.Drawing.Prime();break;
            }
        }
        void Advance(float dt){
            if(plot==null&&depth==0)PrimeInk();
            shieldAge+=dt;
            UpdateStrikes(dt);
            float since=clock-last;
            FadeCard(Max(1-S(1.5f,2.1f,age),1-S(1.47f,1.76f,since)));
            var paperScale=Transform2D.Identity.Scaled(assets.Paper.GetSize()/new Vector2(1280,720));
            for(int j=0;j<graphite.Length;j++){
                int bank=j/5,i=j%5;
                bool active=bank==front&&i<depth&&since<1.26f+(4-i)*.12f;
                if(!active&&reveal[j]==0)continue;
                float speed=active?2.1f:bank==front?1.42f:1.85f+i*.24f;
                reveal[j]=Mathf.MoveToward(reveal[j],active?1:0,dt*speed);
                graphite[j].ShowDraft(sheets[bank],i,paperScale,reveal[j]);
            }
            if(plot is {} p){
                p.Age+=dt;
                float elapsed=p.Age-Max(0,p.LastHit);
                float alpha=p.Attack?1-S(.58f,1.13f,elapsed):S(0,.16f,p.Age)*(1-S(1.03f,1.42f,p.Age));
                float join=1-S(.22f,.45f,p.Age);
                if(prior!=null&&join>0){
                    if(p.Join!=""){
                        var page=book[p.Join];
                        remnant.Show(p.Join,Mathf.Lerp(page.Start,page.End,S(0,.45f,p.Age)),Arena,join);
                        alpha*=S(.13f,.39f,p.Age);
                    }else if(prior.Spin)remnant.Hide();
                    else remnant.Show(prior.Name,prior.Frame,prior.Map,join*.32f);
                }else{remnant.Hide();prior=null;}
                if(p.Spin)AdvanceSpin(p,dt,elapsed,alpha);
                else{
                    p.Frame=Sample(p);
                    main.Show(p.Name,p.Frame,p.Map,alpha);
                    if(elapsed>2.5f)plot=null;
                }
            }
            lines.QueueRedraw();
        }
        void AdvanceSpin(Plot p,float dt,float elapsed,float opacity){
            // Integrate rather than resetting the phase on each impact. Release
            // at card completion, including a miss or an early lethal hit.
            if(p.Finish<0&&elapsed>2.5f)p.Finish=p.Age;
            float close=p.Finish<0?0:p.Age-p.Finish;
            p.Angle+=dt*(4.3f+3.1f*p.Kick+8*S(.04f,.38f,close));
            p.Kick*=Exp(-dt*8);
            if(close<.68f){
#if COMBAT_TEST
                using var meter=new InkTimer("Spin",(int)(p.Angle*100));
#endif
                main.Drawing.SpinVortex(p.Name,p.Map,p.Age,p.Angle,p.LastHit<0?-1:elapsed,close,opacity);
            }else main.Hide();
            if(close>2.5f)plot=null;
        }
        float Sample(Plot p){
            var page=book[p.Name];
            if(!p.Attack)return Mathf.Lerp(page.Start,page.End,Math.Clamp(p.Age/1.42f,0,1));
            if(p.Kind==Shape.Lorenz)return 17+p.Age*31;
            float contact=p.Kind switch {
                Shape.Ellipse=>48+20*Max(0,p.Hits-1),
                Shape.Newton=>48+20*(Max(0,p.Hits-1)%4),
                Shape.Voronoi=>78,
                Shape.Chladni=>48+10*Max(0,p.Hits-1),
                _=>0
            };
            if(p.LastHit<0)return Mathf.Lerp(page.Start,contact-3,S(0,.37f,p.Age));
            float u=p.Age-p.LastHit;
            if(p.Fresh){
                p.Frame=Min(contact,Max(p.Frame,contact-(p.Hits==1?7:14)));
                p.Fresh=false;
            }
            if(p.Kind==Shape.Chladni){
                if(p.Hits>1)return contact-10+10*S(0,.26f,u);
                return Mathf.Lerp(p.Frame,contact,S(0,.085f,u));
            }
            if(p.Kind==Shape.Ellipse&&p.Hits>4)return contact-16+20*S(0,.32f,u);
            float snap=p.Kind==Shape.Singularity?.3f:p.Kind<=Shape.Singularity?.12f:.085f;
            return u<snap?Mathf.Lerp(p.Frame,contact,S(0,snap,u)):Min(contact+8,contact+(u-snap)*30);
        }
    }
}
#endif
