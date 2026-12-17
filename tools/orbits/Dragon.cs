using static System.MathF;
using V=System.Numerics.Vector2;

namespace AstraStudy;
internal sealed partial class Actor {
    // Tail mechanics study, R9. Lay the rest spine through the centre of the
    // scale plates in the atlas. Each rib rotates in the tangent plane of a
    // fixed-length segment. No triangle is stretched to drag the tip to a hand.
    readonly V[] tailLine=[new(266,-52),new(201,-121),new(136,-207),new(88,-274),new(61,-345),
                       new(57,-398),new(68,-465),new(93,-511),new(126,-539),new(169,-555)];
    readonly V[] coil=new V[10],axes=new V[10];
    readonly float[] tangent=new float[9];
    V tailTip;
    bool Dragon=>Id is 73 or 74 or 75 or 76;
    // Keep the seal choreography independent of the nine-segment tail.
    bool CompactSeal=>Round>=22 && Id==69;
    bool RaisedTail=>Id is 75 or 76 || CompactSeal;
    bool ArticulatedTail=>Dragon || CompactSeal;
    float upperPitch,forePitch;
    void FoldDepth(Key p){
        // Across the chest the far forearm passes towards camera. The
        // projected centre lines may cross, without folding the real elbow
        // through itself. Preserve the two lengths in 3D.
        float outwards=Q(p.Fore,17,73);
        float pass=Bump(p.Fore,25,84,150);
        upperPitch=(12*outwards+7*pass)*Rad;
        forePitch=(24*outwards+18*pass)*Rad;
        J("far_elbow").offset*=Cos(upperPitch);
        J("far_hand").offset*=Cos(forePitch);
    }
    // At the short edge-on pass, fold both sides into the elbow before
    // changing which panel faces us. Avoid two ghost sleeves on opposite sides.
    V Tuck(V p,bool turned){
        float t=turned?1-Q(pose.Fore,64,124):Q(pose.Fore,12,65);
        if(t<=0)return p;
        V a=Point("far_elbow"),b=Point("far_hand");
        float y=p.Y-a.Y;
        var centre=a.X+(b.X-a.X)*Sat(y/Max(b.Y-a.Y,33));
        float x=centre+47*Tanh((p.X-centre)/59);
        return V.Lerp(p,new V(x,a.Y+Max(y,-70)),t);
    }
    void Fold(float opacity=1){
        var mesh=rig.parts["fold"];
        V start=Point("far_elbow"),end=Point("far_hand");
        var forward=(end-start)/136;
        V down=V.Normalize(new V(-forward.Y,forward.X)+new V(0,-1.3f));
        if(Id==75)down=V.Normalize(V.Lerp(new V(-.91f,-.36f),new V(-.17f,-.92f),Q(pose.Fore,53,148)));
        for(int j=0;j<mesh.P.Length;j++){
            float u=mesh.v[2*j]-84,v=mesh.v[2*j+1]-78;
            var point=start+forward*u+down*v;
            mesh.P[j]=canvas.Map(Id==75?Tuck(point,true):point);
        }
        canvas.Render(mesh,opacity);
    }
    void TailPose(){
        float drive=RaisedTail?Math.Clamp(pose.Roll,0,1.05f):pose.Roll;
        ReadOnlySpan<float> curve=Id==73?[-163,-181,-204,-231,-257,-288,-291,-311,-332]:
            [-155,-181,-209,-232,-241,-258,-268,-274,-282];
        var origin=Point("tail1");
        coil[0]=origin;
        for(int k=0;k<9;k++){
            var delta=tailLine[k+1]-tailLine[k];
            var a=Atan2(delta.Y,delta.X);
            var delay=k/8f;
            var finish=curve[k]+delay*3*Sin(2.63f*Time-2*delay);
            if(RaisedTail)finish+=delay*(7*Sin(2.11f*Time-3.8f*delay)+3*Sin(5.22f*Time-4.7f*delay));
            float e=drive-.16f*Sin(PI*drive)*delay;
            tangent[k]=(finish*Rad-a)*e;
            var dir=Polar(a+tangent[k],delta.Length());
            // Foreshorten the outward arc as the tail passes behind her.
            dir.X*=1-.18f*Pow(Sin(PI*drive),2);
            if((Id==76||CompactSeal)&&Round>=16)dir.X*=1-.085f*Q(drive,.23f,.78f);
            coil[k+1]=coil[k]+dir;
        }
        for(int k=0;k<10;k++)axes[k]=Polar((tangent[MaxI(0,k-1)]+tangent[MinI(8,k)])*.5f);
        tailTip=coil[9];
    }
    static int MinI(int a,int b)=>a<b?a:b;
    static int MaxI(int a,int b)=>a>b?a:b;
    V TailPoint(V uv,V native){
        V p=new(uv.X-5,918-uv.Y);
        float best=float.MaxValue,u=0;int n=0;
        for(int k=0;k<9;k++){
            var delta=tailLine[k+1]-tailLine[k];
            float t=Sat(V.Dot(delta,p-tailLine[k])/delta.LengthSquared());
            float d=(p-tailLine[k]-t*delta).LengthSquared();
            if(d<best){best=d;u=t;n=k;}
        }
        V dxy=p-V.Lerp(tailLine[n],tailLine[n+1],u);
        var ax=V.Normalize(V.Lerp(axes[n],axes[n+1],u));
        var wp=V.Lerp(coil[n],coil[n+1],u)+dxy.X*ax+dxy.Y*new V(-ax.Y,ax.X);
        var diff=native-(coil[0]+p-tailLine[0]);
        return wp+diff*(1-Q(pose.Roll,0,.5f));
    }

    Key DragonAim(float t,float check,float turn,float breath,float sweep){
        float spread=Id==73?.195f:.11f;
        float early=Bump(t,.0f,.22f,.53f);
        float reach=Bump(t,.22f,.57f,1);
        var p=sheet.Prepare+new Key{X=9*turn,Y=6*breath,Hip=turn,Ribs=breath,Gaze=-3.6f*check+breath,
            Arm=3*turn,Fore=3*sweep,Palm=3*breath,Near=turn*3,Bend=turn*3,Fingers=3*sweep,Turn=2*turn};
        if(Id==74&&Round>=10)p+=new Key{Arm=-15,Fore=12,Near=-12,Bend=8,Fingers=22,Ribs=-2};
        if(Id==73&&Round>=10)p+=new Key{Near=12,Bend=12,Fingers=31,Arm=-14,Fore=-7};
        if(Id==75)p+=new Key{Arm=-turn*2,Fore=-3*sweep+turn*1.7f,Bend=-3*turn+1.7f*breath,
            Near=-2*turn,Fingers=-3*sweep-3*check,Gaze=3*Bump(Age%7.6f,2.92f,3.37f,4.36f)};
        var move=from+Ripple(p+from*(-1),t,spread,.12f,.08f);
        move+=new Key{X=6,Y=-10,Back=-1,Ribs=-2,Gaze=-3,Near=4,Arm=6,Fore=-8}*(early*(1-readyFrom));
        move+=(Id==73?new Key{Arm=11,Fore=-14,Palm=-15,Near=9,Bend=15}:
                       new Key{Arm=11,Fore=17,Palm=24,Near=-34,Bend=-29,Fingers=-22})*(reach*(1-readyFrom));
        move.Roll=Mix(from.Roll,1,Q(t,.02f,1.1f));
        if(Id==75){
            move+=new Key{Arm=-8,Fore=-8,Near=14,Bend=29,Fingers=31,Palm=-7}*(reach*(1-readyFrom));
            move.Roll+=.025f*sweep-.023f*check;
        }
        return move;
    }
    Key DragonCast(float t){
        float weight=Q(Prep,.033f,.89f);
        var tap=Id==73?new Key(39,-12,-2,-7,-10,-5,58,-32,-18,-62,-32,-32,18):
            new Key(20,-12,-2,-5,-9,-8,53,-30,-8,-25,45,67,20);
        var goal=sheet.Strike*weight+tap*(1-weight);
        if(Id==75)goal+=new Key{Gaze=2,Arm=-11,Fore=10,Near=-19,Bend=-7,Fingers=-33}*(1-weight);
        if(Id==74&&Round>=10)goal+=new Key{Arm=-15,Fore=14,Near=-13,Bend=11,Fingers=24}*weight;
        var p=from+Ripple(goal+from*(-1),t*1.3f,.22f,.55f,-.05f);
        var beat=Id==75?new Key{Fore=1,Palm=3,Gaze=-2,Y=-6,Bend=-1}:new Key{Fore=12,Palm=17,Gaze=-3,Y=-4,Bend=-12};
        p+=beat*Bump(t,.10f,.5f,1);
        p+=new Key{Gaze=-3,Ribs=-2,Y=-4}*Bump(t,.43f,.97f,2.1f);
        p+=Ripple(goal,(Age-.29f)/.49f,.21f,.23f,.31f)*(-1);
        p+=new Key{X=-9,Arm=-5,Fore=5,Near=-4,Bend=10}*Bump(Age,.38f,.6f,.94f);
        p.Roll=from.Roll*(1-Q(Age,.029f,.45f));
        if(Id==75){
            p.Roll=from.Roll*(1-Q(Age,.0f,.365f));
            if(Round>=14)p.Roll+=.31f*(1-weight)*(1-from.Roll)*Bump(Age,.008f,.143f,.48f);
            p+=new Key{Gaze=6.2f,Ribs=1.7f,X=6}*Bump(Age,.135f,.31f,.55f);
        }
        return p;
    }
}
