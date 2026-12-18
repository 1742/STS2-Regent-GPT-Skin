using static System.MathF;
namespace AstraStudy;
internal sealed partial class Actor {
    static Score Phrase(int id)=>id switch{
        57=>new(new(-42,-8,2,6,7,1,85,-6,21,-22,149,101,24),
                new(24,-10,-2,-4,-6,-4,77,-19,-7,-70,-58,-48,39),"thread","edge",.54f,.204f),
        58=>new(new(-13,2,1,3,5,5,99,7,16,-89,-77,-74,3,91,8),
                new(17,-23,-2,-5,-8,-12,30,-55,-54,-52,-30,-12,3,0,-3),"unfurl","decree",.65f,.221f),
        59=>new(new(34,-15,-2,-6,-9,-7,58,-62,-24,46,134,142,-27),
                new(-14,3,2,3,7,-4,115,19,14,52,56,58,-25),"quill","far_hand",.5f,.185f),
        61=>new(new(-44,3,2,6,10,2,123,32,24,-55,-21,3,16),
                new(44,-16,-2,-8,-12,-5,60,-22,-9,-80,-55,-48,35),"unfurl","decree",.495f,.167f),
        62=>new(new(-28,-6,3,7,8,4,25,24,34,-34,86,105,12),
                new(26,-10,-2,-5,-8,-3,80,-14,-8,7,54,66,24),"thread","edge",.51f,.169f),
        _=>Block(id)
    };
    // Phase envelopes use the *actual* outgoing pose. Staggering is measured
    // from the new input; there is no catch-up of a missing anticipation.
    static Key Ripple(Key k,float t,float spread,float elbow=0,float head=0){
        float W(float lag)=>Q(t,lag*spread,1+lag*spread);
        var hip=W(0);var back=W(.32f);var chest=W(.65f);
        var look=W(head);var upper=W(.68f);var fore=W(.92f);var wrist=W(1.2f);
        var shoulder=W(.54f+elbow);var sleeve=W(.93f+elbow);var fingers=W(1.22f+elbow);
        return new(k.X*hip,k.Y*hip,k.Hip*hip,k.Back*back,k.Ribs*chest,k.Gaze*look,
            k.Arm*upper,k.Fore*fore,k.Palm*wrist,k.Near*shoulder,k.Bend*sleeve,k.Fingers*fingers,
            k.Turn*chest,k.Lift*back,k.Tail*fingers,k.Roll*wrist);
    }
    static float Bump(float t,float l,float m,float r)=>Q(t,l,m)*(1-Q(t,m,r));
    Key AimPose(float t){
        float a=Age,cycle=2*PI*a;
        float h=Q(t,.78f,1.42f),breath=Sin(cycle/3.35f+.41f)*h;
        float turn=Sin(cycle/2.72f+.7f)*h,thrum=Sin(cycle/2.3f)*h;
        float check=Bump(a%7.6f,2.35f,2.96f,3.84f)+.58f*Bump(a%7.6f,5.5f,5.92f,6.46f);
        Key hold=new(8*turn,5*breath,turn,-turn,breath,-2.5f*check+breath,
            3*breath,2*turn+3*check,3*turn+2*check,-3*thrum,3*turn,3*thrum,3*turn,0,1.6f*thrum);
        hold+=Family switch {
            57=>new Key{Near=-4*check,Bend=7*check,Fingers=9*check,Fore=2*check},
            58=>new Key{Lift=16*thrum,Arm=4*turn,Near=4*turn,Tail=2*turn,Fore=5*check},
            59=>new Key{Bend=-10*check,Fingers=-8*check,Arm=7*check,Gaze=-3*check},
            61=>new Key{Arm=4*check,Palm=5*check,Bend=-5*check,Near=-4*check},
            62=>new Key{Fore=5*check,Palm=9*check,Gaze=3*check},
            _=>default
        };
        if(latest)return PrepareNext(t,check,turn,breath,thrum);
        var end=sheet.Prepare+hold;
        float intake=Bump(t,0,.175f,.49f)*(1-readyFrom);
        float arc=Bump(t,.105f,.48f,.98f)*(1-readyFrom);
        float floatOver=Bump(t,.72f,.975f,1.42f);
        var shift=new Key{X=-.17f*end.X,Y=-8,Back=-1.7f,Ribs=-2.1f,Gaze=-2,Arm=-5,Fore=-8,Palm=-8}*intake;
        shift+= (Family switch{
            57=>new Key{Near=35,Bend=36,Fingers=20,Arm=-17,Fore=-9,Gaze=-4,Turn=-28},
            58=>new Key{Near=-7,Bend=12,Fingers=11,Arm=3,Fore=20,Palm=13,Gaze=4,Lift=-20},
            59=>new Key{Near=-22,Bend=18,Fingers=8,Arm=-13,Fore=13},
            61=>new Key{Near=6,Bend=12,Arm=-12,Fore=12,Palm=8,Gaze=2},
            62=>new Key{Near=13,Bend=13,Fingers=11,Arm=23,Fore=-17,Palm=-33},
            _=>default
        })*arc;
        shift+=new Key{Arm=3,Fore=5,Palm=4,Bend=-5,Ribs=1,Gaze=2,Y=5}*floatOver;
        if(Id==67)shift+=new Key{Near=14,Bend=-12,Arm=13,Fore=-19,Gaze=6}*arc;
        return from+Ripple(end+from*(-1),t,.135f,Id==57?-.52f:.1f,.12f)+shift;
    }
    Key Cast(float t){
        float a=Age;
        if(latest)return ReleaseNext(t);
        var target=sheet.Strike;
        // The fastest taps get a distinct short delivery; never force an elbow
        // all the way from relaxed to drawn in the first few release frames.
        var tap=Family switch{
            57=>new Key{Arm=60,Fore=-11,Palm=7,Near=-39,Bend=-12,Fingers=3},
            58=>new Key{Arm=42,Fore=-48,Palm=-38,Near=-48,Bend=-21,Fingers=-9},
            59=>new Key{Arm=72,Fore=16,Palm=5,Near=19,Bend=54,Fingers=61},
            61=>new Key{Arm=54,Fore=-23,Palm=-16,Near=-54,Bend=-33,Fingers=-27},
            _=>new Key{Arm=61,Fore=-12,Palm=-13,Near=4,Bend=37,Fingers=45}
        };
        tap.X=39;tap.Y=-13;tap.Back=-6;tap.Ribs=-10;tap.Gaze=-6;tap.Turn=18;
        float blend=Smooth(Prep);
        target=target*blend+tap*(1-blend);
        var p=from+Ripple(target+from*(-1),t*1.32f,.275f,Id==57?-.44f:.11f,.38f);
        float snap=Bump(t,.1f,.52f,1.02f);
        float coast=Bump(t,.65f,1.14f,2.46f);
        float rest=Bump(a,.28f,.50f,.87f);
        p+=new Key{Ribs=-2,Y=-3,Gaze=-1.6f,Fore=-6,Palm=-10,Near=-3,Fingers=-8}*coast;
        p+=new Key{Palm=14,Fore=8,Bend=13,Gaze=3.5f}*snap;
        p+=(Family switch{
            57=>new Key{Near=-15,Bend=-10,Fingers=-28,Arm=3,Fore=-8},
            58=>new Key{Near=-7,Bend=-14,Arm=14,Lift=10,Palm=15},
            59=>new Key{Turn=-25,Near=23,Bend=9,Arm=25,Fore=-24},
            61=>new Key{Arm=13,Fore=1,Palm=9,Near=3,Gaze=-3},
            62=>new Key{Arm=11,Fore=22,Palm=20},
            _=>default
        })*(snap*Prep);
        if(Id==67)p+=new Key{Arm=-27,Fore=1,Near=14,Bend=-11,Palm=-24}*(snap*Prep);
        var back=Ripple(target,(a-.252f)/.537f,.203f,.2f,1.26f);
        p+=back*(-1);
        p+=new Key{X=-9,Y=2,Arm=-3,Fore=7,Palm=5,Near=4,Bend=6}*Bump(a,.61f,.817f,1.014f);
        p+=new Key{Arm=-11,Fore=-8,Palm=-12,Near=7,Bend=7,Gaze=-3}*rest;
        return p;
    }
    void Perform(float dt,float t){
        float lead=Sat(t);
        var inertia=entry*(Duration*lead*Pow(1-lead,4));
        switch(Phase){
            case "aim":
                Ready=Mix(readyFrom,1,Q(t,.055f,1.08f));
                Pulse=pulseFrom*(1-Q(t,0,latest?.54f:.74f));Settle=Mix(settleFrom,1,Q(t,0,.82f));
                pose=AimPose(t)+inertia;
                break;
            case "recoil":
                Ready=readyFrom*(1-Q(t,.01f,.91f));Pulse=pulseFrom*(1-Q(t,.055f,.88f));
                Settle=settleFrom*(1-Q(t,.32f,1.16f));
                pose=from+Ripple(from,t,.111f,0,.02f)*(-1)+inertia*.6f;
                if(t>1.23f)Phase="idle";
                break;
            case "cancel":
                Ready=readyFrom*(1-Q(t,.05f,1.05f));Pulse=pulseFrom*(1-Q(t,0,.75f));
                Settle=settleFrom*(1-Q(t,.21f,1.18f));
                pose=from+Ripple(from,t,.14f,0,.32f)*(-1)+inertia;
                pose+=new Key{Arm=-8,Fore=4,Bend=6,Fingers=10,Y=-5}*(Bump(t,.1f,.57f,1.06f)*readyFrom);
                if(t>1.2f)Phase="idle";
                break;
            case "fire":
                Ready=readyFrom*(1-Q(t,.05f,1.02f));
                Pulse=Mix(pulseFrom,1,Q(t,.01f,.92f))*(1-Q(Age,.51f,.95f));
                Settle=Mix(settleFrom,1,Q(t,0,.67f))*(1-Q(Age,.45f,1));
                pose=Cast(t)+inertia;
                if(beatAge<.32f){
                    float press=Bump(beatAge,0,.065f,.29f);
                    pose+=new Key{X=8,Y=-6,Ribs=-1.15f,Arm=-2,Fore=-3,Palm=-6,Near=2}*press;
                }
                if(Age>=1.085f)Phase="idle";
                break;
        }
    }
}
