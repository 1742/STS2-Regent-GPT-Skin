#if VOID_LORD
namespace GPTRegent;
internal sealed partial class BattleEffects {
    private sealed partial class VoidScene {
        // Draw without replacement. Only live handoffs can outrank a random pick.
        // Cosmetic RNG is separate from combat, the drafts and the desync palette.
        readonly Random choices=new();
        readonly ShapeBag multi=new(Shape.Ellipse,Shape.Newton,Shape.Vortex);
        readonly ShapeBag skills=new(Shape.Mobius,Shape.Inverse,Shape.Bezier);
        readonly ShapeBag defenses=new(Shape.Envelope,Shape.Potential,Shape.Norm);
        readonly ShapeBag powers=new(Shape.Basis,Shape.Symmetry,Shape.Disk);
        Shape? Previous=>clock-last<2.5f?plot?.Kind:null;
        Shape DrawFrom(ShapeBag bag)=>bag.Take(choices,Previous);

        sealed class ShapeBag(params Shape[] pool) {
            int remaining;
            Shape? lastPick;
            internal Shape Take(Random random,Shape? previous){
                if(remaining==0)remaining=pool.Length;
                int best=-1,pick=0,ties=0;
                for(int i=0;i<remaining;i++){
                    var item=pool[i];
                    if(item==lastPick)continue;
                    int score=item==previous?0:previous is {} prev&&Transition(prev,item)!=""?2:1;
                    if(score<best)continue;
                    if(score>best){best=score;ties=0;}
                    if(random.Next(++ties)==0)pick=i;
                }
                var choice=pool[pick];
                pool[pick]=pool[--remaining];
                pool[remaining]=choice;
                lastPick=choice;
                return choice;
            }
        }
        static string Transition(Shape source,Shape to)=>(source,to) switch {
                (Shape.Circle or Shape.Chord,Shape.Ellipse)=>"Open",
                (Shape.Ellipse,Shape.Voronoi)=>"Partition",
                (Shape.Voronoi,Shape.Lorenz)=>"Chaos",
                (Shape.Lorenz,Shape.Singularity)=>"Collapse",
                (Shape.Newton,Shape.Chord)=>"Iterate",
                (Shape.Chord,Shape.Chladni)=>"Grain",
                (Shape.Chladni,Shape.Vortex)=>"Roll",
                (>=Shape.Mobius and <=Shape.Bezier,Shape.Ellipse)=>"Bridge"+(source-Shape.Mobius),
                _=>""
        };
    }
}
#endif
