using static System.MathF;
using V = System.Numerics.Vector2;
namespace AstraStudy;

// Absolute changes from the v017 rest directions in degrees. Upper arm,
// forearm and wrist are independent. Hands have their own axial rotation.
internal record struct Key(
    float X,float Y,float Hip,float Back,float Ribs,float Gaze,
    float Arm,float Fore,float Palm,float Near,float Bend,float Fingers,
    float Turn=0,float Lift=0,float Tail=0,float Roll=0
){
    public static Key operator +(Key a,Key b)=>new(
        a.X+b.X,a.Y+b.Y,a.Hip+b.Hip,a.Back+b.Back,a.Ribs+b.Ribs,a.Gaze+b.Gaze,
        a.Arm+b.Arm,a.Fore+b.Fore,a.Palm+b.Palm,a.Near+b.Near,a.Bend+b.Bend,a.Fingers+b.Fingers,
        a.Turn+b.Turn,a.Lift+b.Lift,a.Tail+b.Tail,a.Roll+b.Roll);
    public static Key operator *(Key a,float w)=>new(
        a.X*w,a.Y*w,a.Hip*w,a.Back*w,a.Ribs*w,a.Gaze*w,a.Arm*w,a.Fore*w,a.Palm*w,
        a.Near*w,a.Bend*w,a.Fingers*w,a.Turn*w,a.Lift*w,a.Tail*w,a.Roll*w);
}
internal record Score(Key Prepare,Key Strike,string NearHand,string FarHand,float Up,float Down);
internal sealed partial class Actor {
    static Score Block(int id)=>id switch {
        // Skill study: retain the first wheel's exact pickup and hold.
        77=>Block(59) with {Strike=new(48,-12,-4,-8,-12,-7,54,-51,-17,49,117,116,-31),Down=.235f},
        80=>Block(79),
        79=>Block(78) with {
            Prepare=Block(78).Prepare with {Arm=18,Fore=-29,Palm=-17},
            Strike=Block(78).Strike with {Arm=18,Fore=-29,Palm=-17}},
        78=>Block(59) with {
            Prepare=new(28,-15,-2,-4,-6,-5,49,-59,-26,38,140,150,-28),
            Strike=new(33,-13,-2,-5,-7,-6,50,-58,-26,33,125,119,-29),Down=.205f},
        // The near forefinger at the chin, the star over a low open hand.
        56=>new(new(-31,1,2,4,6,-9,18,-16,-8,8,156,161,-10),
                new(38,-14,-2,-6,-9,-5,65,-29,-23,41,110,100,18),"quill","decree",.53f,.179f),
        // Draw a chord out of the instrument, let go with the drawing hand.
        57=>new(new(-39,-9,3,6,7,2,82,-7,28,-32,145,115,26),
                new(34,-15,-2,-6,-10,-7,69,-23,-20,-62,11,-5,46),"thread","decree",.51f,.153f),
        // Weight off the feet. Two palms keep a sky in balance, then give way.
        58=>new(new(-9,2,0,3,6,6,91,4,7,-83,-71,-57,0,87,6),
                new(9,-21,-2,-4,-7,-13,36,-54,-54,-43,-15,5,0,9,1),"unfurl","decree",.6f,.201f),
        // Set a great vertical wheel with both hands and exchange the rims.
        59=>new(new(39,-20,-3,-7,-10,-6,49,-59,-26,38,140,150,-28),
                new(-21,2,1,3,6,-4,105,16,5,61,72,54,-35),"quill","far_hand",.53f,.19f),
        // Fold both arms; the tail takes custody of the star.
        60=>new(new(-23,3,1,3,5,3,-13,72,60,15,103,98,-25,0,34),
                new(22,-7,-1,-3,-5,-11,10,24,4,26,113,107,-14,0,-11),"thread","edge",.71f,.19f),
        // A stack of orbital planes rests over the fingers. A descending seal.
        61=>new(new(-43,3,3,6,11,3,126,30,19,-56,-22,-13,18),
                new(49,-22,-3,-9,-13,-8,60,-34,-33,-69,-57,-35,35),"unfurl","decree",.475f,.161f),
        // Unfold the orbits into the ribs of a fan at the shoulder.
        62=>new(new(-35,-4,2,6,8,6,10,31,37,-32,74,121,13),
                new(26,-10,-1,-4,-6,-3,78,-11,-12,-42,-13,4,21),"thread","edge",.44f,.16f),
        _=>throw new ArgumentException("Unknown score")
    };
    internal readonly int Id,Round;
    readonly Score sheet;
    internal string Phase {get;private set;}="idle";
    internal float Time,Age,Ready,Pulse,Settle,Prep;
    Key from,pose,velocity,entry;
    float readyFrom,pulseFrom,settleFrom;
    internal float Stars;
    // Only the multi-hit study arms this. Keep the idle rig and lag clocks
    // moving while the casting hand waits for the next contact.
    float sustain,beatAge=1;
    internal void VolleyContact(){
        if(Phase!="fire" || Age>.32f)return;
        sustain=.55f;beatAge=0;
    }
    internal void EndVolley()=>sustain=0;
    float wheelAngle,wheelSpeed;
    float rejoin,refillFrom=1;
    float thinking;
    float HeldAge=>Round>=8?thinking:Age;
    internal V HomeBias;
    static float Sat(float t)=>Math.Clamp(t,0,1);
    static float Smooth(float x){x=Sat(x);return x*x*(3-2*x);}
    static float Q(float x,float a,float b)=>Smooth((x-a)/(b-a));
    static float Mix(float a,float b,float t)=>a+(b-a)*t;
    static V Polar(float a,float r=1)=>new(Cos(a)*r,Sin(a)*r);
    const float Rad=PI/180;
    static float SinD(float a)=>Sin(a*Rad);
    void Enter(string next){
        if(Round>=14&&next is "aim" or "cancel"){
            // Keep a partial refill if the previous cast was interrupted.
            // A new grab creates its own star, never moves the falling one.
            rejoin=Phase=="fire"&&Age<.17f?0:propSize;
            refillFrom=1-Pulse;
        }
        from=pose;entry=velocity;readyFrom=Ready;pulseFrom=Pulse;settleFrom=Settle;
        Phase=next;Age=0;sustain=0;beatAge=1;
    }
    internal void Aim()=>Enter("aim");
    internal void Cancel()=>Enter("cancel");
    internal void Recoil()=>Enter("recoil");
    internal void Fire(){release=Orb;takeSize=propSize;Prep=Ready;Enter("fire");}
    internal void Reset(float clock){
        wheelAngle=wheelSpeed=0;
        rejoin=refillFrom=1;thinking=0;
        propSize=takeSize=1;Orb=release=default;Time=Stars=clock;HomeBias=default;Phase="idle";Age=Ready=Pulse=Settle=Prep=0;
        from=entry=pose=velocity=default;
        ClearLag();ClearSight();
    }
    float Duration=>Phase switch{
        "aim"=>sheet.Up*(1-.45f*readyFrom)*(latest?1-.245f*pulseFrom:1),
        "cancel"=>(latest?.172f:.20f)+(latest?.192f:.24f)*readyFrom,
        "recoil"=>.219f,
        "fire"=>sheet.Down,
        _=>1
    };
    Key Tween(Key target,float t){
        float w=Smooth(t);
        return from*(1-w)+target*w+entry*(Duration*Sat(t)*Pow(1-Sat(t),3)*.54f);
    }
    void Advance(float dt){
        Time+=dt;Stars+=dt;beatAge+=dt;
        if(sustain>0){
            sustain-=dt;
            // Stardust can land after the wrist has already passed the
            // hold point. Never rewind the arm to catch a late contact.
            if(Age<.255f)Age=Min(Age+dt,.255f);
        }else Age+=dt;
        if(Phase=="aim")thinking=Age;
        float t=Age/Duration;
        Key prev=pose;
        if(Round>=2 || Phase=="recoil")Perform(dt,t);
        else switch(Phase){
            case "aim":
                Ready=Mix(readyFrom,1,Smooth(t));Pulse=pulseFrom*(1-Q(t,0,.55f));
                Settle=Mix(settleFrom,1,Q(t,0,.85f));
                pose=Tween(sheet.Prepare,t);
                break;
            case "cancel":
                Ready=readyFrom*(1-Smooth(t));Pulse=pulseFrom*(1-Smooth(t));
                Settle=settleFrom*(1-Q(t,.1f,1));
                pose=Tween(default,t);
                if(t>=1)Phase="idle";
                break;
            case "fire":
                if(Id==77 || SpinningWheel){
                    float ease=Q(Age,SpinningWheel?.39f:.30f,.91f);
                    Ready=Mix(readyFrom,1,Smooth(t))*(1-ease);
                    Pulse=Mix(pulseFrom,1,Smooth(t))*(1-ease);
                    Settle=Mix(settleFrom,1,Q(t,0,.8f))*(1-ease);
                    pose=Tween(sheet.Strike,t)*(1-ease);
                    if(Age>=.91f)Phase="idle";
                    break;
                }
                float recover=Q(Age,.28f,.91f);
                Ready=readyFrom*(1-Q(t,0,1));
                Pulse=Mix(pulseFrom,1,Smooth(t))*(1-recover);
                Settle=Mix(settleFrom,1,Q(t,0,.6f))*(1-Q(Age,.42f,.97f));
                pose=Tween(sheet.Strike,t)*(1-recover);
                if(Age>=1.05f)Phase="idle";
                break;
        }
        if(SpinningWheel){
            // Integrate independently of the hand so a new grab cannot rewind the wheel.
            float drive=Phase=="fire"?Bump(Age,.055f,.14f,.215f):0;
            wheelSpeed=Min(27,wheelSpeed*Exp(-dt*(Age<.45f?1.45f:6f))+drive*412*dt);
            wheelAngle=(wheelAngle+wheelSpeed*dt)%(2*PI);
        }
        velocity=(pose+prev*(-1))*(1/dt);
        StepLag(dt);Track(dt);
    }
    internal void Tick(float dt){
        if(dt<=0)return;
        int n=(int)Ceiling(dt*119.99f);
        for(int i=0;i<n;i++)Advance(dt/n);
    }
}
