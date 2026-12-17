using static System.MathF;
using V=System.Numerics.Vector2;

namespace AstraStudy;
internal sealed partial class Actor {
    static Score Revision(int id)=>id switch{
        76=>new(new(-39,7,3,6,8,2,82,1,21,-48,96,79,-22),
                new(35,-22,-3,-6,-10,-6,19,-57,-44,-56,88,87,29),"resting","seal",.545f,.173f),
        75=>new(new(-24,7,2,4,5,7,13,149,162,-26,115,105,-24),
                new(26,-15,-2,-6,-9,-6,8,138,151,-35,106,98,-19),"resting","edge",.565f,.152f),
        73=>new(new(-15,3,1,4,8,4,98,26,13,-69,-64,-60,33),
                new(57,-22,-2,-6,-13,-8,42,-46,-28,-46,-8,-26,4),"unfurl","decree",.636f,.163f),
        74=>new(new(-33,7,3,6,8,8,27,130,155,-19,119,100,-31),
                new(36,-18,-3,-9,-12,-12,29,123,150,-23,118,98,-23),"quill","edge",.597f,.173f),
        68=>new(new(-28,1,2,4,6,-3,130,14,-1,53,122,116,-21),
                new(48,-18,-2,-8,-12,-5,68,-33,-6,-15,78,108,30),"quill","decree",.512f,.157f),
        69=>new(new(-43,4,3,6,10,3,124,33,18,-54,-25,-2,17),
                new(46,-14,-3,-7,-10,-4,66,-23,2,-73,-56,-36,33),"unfurl","edge",.458f,.145f),
        70=>new(new(-14,4,1,3,5,4,98,7,9,-82,-73,-63,0,79,5),
                new(34,-20,-2,-6,-9,-9,33,-52,-38,-80,-64,-44,28,0,-1),"unfurl","decree",.598f,.172f),
        71=>new(new(37,-13,-3,-6,-9,-9,33,-35,-22,16,158,165,-28),
                new(-31,2,3,4,7,-1,103,13,13,-16,93,98,23),"quill","edge",.53f,.177f),
        72=>new(new(30,-10,-2,-5,-7,-4,31,-33,-14,15,149,153,-22),
                new(-34,3,3,5,8,1,109,15,16,-18,91,100,23),"quill","edge",.53f,.174f),
        _=>Final(id)
    };
    bool polish=>Round>=6;
    bool latest=>Id>=68;
    Key PrepareNext(float t,float check,float turn,float breath,float sweep){
        if(Id==76)return SightPose(t,check,turn,breath,sweep);
        if(Dragon)return DragonAim(t,check,turn,breath,sweep);
        float q=Age%7.6f;
        // Look at the offending bead, nudge it back into place, look up again.
        float answer=Bump(q,2.86f,3.23f,3.84f);
        float reach=Bump(t,.15f,.45f,1.02f)*(1-readyFrom);
        float curl=Sin(Age*1.84f)*Q(t,1,1.45f);
        var variation=Id switch{
            68=>new Key{Near=6*check-4*answer,Bend=-6*check+9*answer,Fingers=-9*check+11*answer,
                        Fore=3*turn,Palm=4*sweep-7*answer,Arm=-3*check,Ribs=-check,Gaze=-4*check+3*answer},
            69=>new Key{Near=-5*curl,Arm=4*turn,Fore=4*breath+4*answer,Palm=5*answer,Gaze=2*check-3*answer},
            70=>new Key{Lift=13*curl,Arm=5*turn,Fore=5*turn,Near=7*turn,Bend=8*turn,
                        Ribs=1.8f*turn,Tail=1.8f*turn,Gaze=-3*check},
            72=>new Key{Near=1.4f*check,Bend=-2*answer,Fingers=2*answer,Arm=4*turn,Fore=6*breath,Gaze=-4*check+2*answer},
            71=>new Key{Near=3*check,Bend=-5*answer,Fingers=8*answer,Arm=5*turn,Fore=4*breath,Gaze=-4*check+2*answer},
            _=>default
        };
        Key path=Id switch{
            68=>new Key{Arm=13,Fore=-20,Palm=-26,Near=-11,Bend=-12,Fingers=-15,Gaze=-4,Turn=9},
            69=>new Key{Arm=-14,Fore=12,Palm=7,Near=9,Bend=12,Gaze=3},
            70=>new Key{Fore=17,Palm=12,Near=-5,Bend=8,Gaze=5,Lift=-18,Tail=-4},
            72=>new Key{Near=26,Bend=8,Arm=12,Fore=-17,Gaze=-3,Turn=-11},
            71=>new Key{Near=20,Bend=12,Arm=26,Fore=-2,Gaze=3,Turn=-11},
            _=>default
        };
        variation+=new Key{X=7*turn,Y=5*breath,Hip=turn,Back=-turn,Ribs=breath,Gaze=breath,
            Arm=2*breath,Fore=2*sweep,Palm=2*turn,Near=-3*sweep,Bend=3*turn,Fingers=2*sweep,Tail=1.4f*sweep};
        var aim=sheet.Prepare+variation;
        if(polish&&Id==68)aim+=new Key{Bend=-3,Near=-3,Arm=-2,Fore=-2,Fingers=-4};
        if(Round>=7&&Id==68){
            // A bead slips below the plane after a sustained aim. The near
            // fingers meet it and tip it back up. No lockout during the check.
            float catchIt=Bump(q,2.09f,2.72f,3.17f);
            float fix=Bump(q,2.76f,3.11f,3.72f);
            aim+=new Key{Bend=-8*catchIt+4*fix,Fingers=-14*catchIt+10*fix,
                Gaze=-2*catchIt+3*fix,Arm=1.8f*catchIt,Fore=1.6f*catchIt,
                Near=-5*catchIt+3*fix,Back=-1.3f*catchIt,Turn=-12*catchIt};
        }
        if(CompactSeal){
            aim.Near*=.39f;aim.Bend*=.27f;aim.Fingers*=.42f;
            path.Near*=.4f;path.Bend*=.4f;
        }
        float stagger=Id==68?.26f:Id==71?-.24f:.02f;
        var k=from+Ripple(aim+from*(-1),t,.14f,stagger,.06f);
        float breatheIn=Bump(t,0,.16f,.45f)*(1-readyFrom);
        k+=new Key{X=-.14f*aim.X,Y=-6,Ribs=-1.5f,Gaze=-1,Arm=-3,Fore=-5}*breatheIn;
        k+=path*reach;
        k+=new Key{Arm=3,Fore=3,Palm=4,Bend=-3,Ribs=1,Gaze=1.4f,Y=4}*Bump(t,.70f,.99f,1.39f);
        if(CompactSeal)k.Roll=Mix(from.Roll,.96f,Q(t,.07f,1.29f))+.03f*turn;
        return k;
    }
    Key ReleaseNext(float t){
        if(Id==76)return SightCast(t);
        if(Dragon)return DragonCast(t);
        float a=Age;
        Key quick=Id switch{
            68=>new(44,-12,-2,-7,-10,-4,54,-29,-14,-28,39,61,22),
            69=>new(39,-12,-2,-5,-9,-5,60,-18,4,-49,-33,-13,24),
            70=>new(28,-15,-2,-5,-9,-7,36,-51,-41,-61,-42,-27,21),
            _=>new(-27,2,2,6,7,2,88,15,17,-14,44,66,14)
        };
        float weight=Q(Prep,.07f,.96f);
        Key aim=quick*(1-weight)+sheet.Strike*weight;
        if(polish){
            if(Id==68)aim+=new Key{Near=-7,Bend=13,Arm=-2,Fore=2,Gaze=-1.2f};
            if(Id==69)aim+=new Key{Palm=-14,Fore=-6,Bend=9};
            if(Id==70)aim+=new Key{Arm=-5,Palm=-8,Bend=-6};
        }
        if(CompactSeal){
            aim.Near*=.45f;aim.Bend*=.38f;aim.Fingers*=.45f;
        }
        float near=Id switch{68=>-.22f,69=>.46f,70=>.67f,_=>0};
        Key p=from+Ripple(aim+from*(-1),t*1.31f,.276f,near,.38f);
        // Keep the star's first movement inside the gap between the hands.
        // The shoulder opens before the wrist turns over. A single accent
        // survives the first five frames; the meteor enters at about frame 7.
        var sweep=Id switch{
            68=>new Key{Near=3,Bend=-14,Fingers=-16,Arm=6,Fore=3,Palm=-7,Turn=7},
            69=>new Key{Near=4,Bend=8,Arm=14,Fore=7,Palm=20},
            70=>new Key{Arm=17,Fore=9,Palm=8,Bend=-8,Lift=14},
            _=>new Key{Arm=26,Bend=-10,Palm=-9,Turn=-13}
        };
        p+=sweep*Bump(t,.04f,.47f,.99f);
        p+=new Key{Ribs=-1.8f,Y=-3,Gaze=-2.2f,Fore=-5,Palm=-7,Near=-3,Fingers=-5}*Bump(t,.6f,1.13f,2.55f);
        var handOff=Id switch {
            68=>new Key{Near=-19,Bend=11,Fingers=6,Palm=6,Arm=4,Turn=9},
            69=>new Key{Arm=-8,Fore=-2,Palm=-10,Bend=8,Fingers=12},
            70=>new Key{Near=18,Bend=30,Fingers=25,Arm=-7,Fore=-9,Palm=-13},
            _=>new Key{Bend=8,Arm=-14,Palm=-9}
        };
        if(polish&&Id==68)handOff+=new Key{Near=4,Bend=-9,Fingers=-6};
        p+=handOff*Bump(a,.135f,.311f,.661f);
        p+=Ripple(aim,(a-.263f)/.49f,.19f,.23f,1.8f)*(-1);
        p+=new Key{Arm=-7,Fore=-7,Palm=-8,Near=5,Bend=7,Gaze=-2.8f}*Bump(a,.29f,.492f,.838f);
        p+=new Key{X=-7,Y=3,Arm=-2,Fore=6,Palm=5,Near=3,Bend=5}*Bump(a,.58f,.785f,.991f);
        if(CompactSeal)p.Roll=from.Roll*(1-Q(a,.12f,.63f))
            +.28f*(1-weight)*(1-from.Roll)*Bump(a,.01f,.145f,.49f);
        return p;
    }
}
