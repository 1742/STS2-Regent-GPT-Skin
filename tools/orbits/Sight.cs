using V=System.Numerics.Vector2;
using static System.MathF;
namespace AstraStudy;

internal sealed partial class Actor {
    // Locations are in the unscaled combat UI, Y up relative to the eye.
    // Follow a confirmed hover, never sweep the eyes round with a loose cursor.
    float bearing,attention,range,eyeY,eyeX,lookNeck,lookVelocity,fixTime,level,levelRate,depth,depthRate;
    internal float NeckDegrees=>NeckTarget;
    internal float SightDegrees=>level;
    internal V DirectionOfEye=>new(eyeX,eyeY);
    internal void LoseTarget()=>watching=false;
    bool watching;
    internal void Sight(float dx,float dy,bool changed){
        if(Round<15)return;
        float d=Max(45,Abs(dx));
        bearing=Math.Clamp(Atan2(dy,d)/Rad,-38,24);
        range=Q(d,495,990)*2-1;
        if(changed||!watching)fixTime=0;
        watching=true;
    }
    void ClearSight(){
        bearing=attention=range=eyeY=eyeX=lookNeck=lookVelocity=fixTime=level=levelRate=depth=depthRate=0;
        watching=false;
    }
    void Track(float dt){
        if(Round<15)return;
        bool intent=watching&&(Phase=="aim"||Phase=="fire"&&Age<.27f);
        float smooth=1-Exp(-dt*32);
        attention=Mix(attention,intent?1:0,smooth);
        fixTime+=dt;
        float elevation=Math.Clamp((bearing+10)*.21f,-5,5);
        // The glance precedes the neck by several frames. A very short flick
        // across a neighbour must not pull the whole torso after it.
        float rise=elevation+1.52f*range;
        eyeY=Mix(eyeY,attention*Math.Clamp(elevation*.49f-.45f,-2.1f,1.82f),smooth);
        eyeX=Mix(eyeX,attention*(.96f*range+.62f),smooth);
        if(fixTime>.037f||!intent){
            const float k=21;
            lookVelocity+=dt*(k*k*(rise*attention-lookNeck)-2*k*lookVelocity);
            lookNeck+=dt*lookVelocity;
        }
        const float rate=15f;
        levelRate+=dt*(rate*rate*(attention*Math.Clamp(bearing+8,-13,18)-level)-2*rate*levelRate);
        level+=dt*levelRate;
        depthRate+=dt*(rate*rate*(attention*range-depth)-2*rate*depthRate);depth+=dt*depthRate;
        if(Phase=="idle")ClearSight();
    }
    float Inspecting=>Id==68?Bump(HeldAge%7.6f,2.04f,2.66f,3.48f):Id==72?.78f:0;
    float NeckTarget=>lookNeck*Settle*(1-Inspecting*.83f)*(1-Pulse*.58f);
    // R15. See the enemy through the armillary, then turn the plane of
    // the instrument like a dial. The other hand steadies her at the waist.
    Key SightPose(float t,float check,float turn,float breath,float sweep){
        float hold=Q(t,.81f,1.34f);
        float set=Bump(t,0,.19f,.47f)*(1-readyFrom);
        float toSide=Bump(t,.12f,.54f,1.04f)*(1-readyFrom);
        float study=Bump(Age%7.6f,1.49f,2.07f,2.64f);
        float lockOn=Bump(Age%7.6f,2.17f,2.44f,3.08f);
        var rest=sheet.Prepare;
        if(Round>=17)rest+=new Key{Arm=9,Fore=35,Palm=-4,Near=2,Bend=-19,Fingers=-28,Turn=-9,Gaze=-4};
        else if(Round>=16)rest+=new Key{Arm=-38,Fore=-22,Palm=-30,Near=2,Bend=-15,Fingers=-27,Turn=-9,Gaze=-3};
        var end=rest+new Key{
            X=5*turn+20*study,Y=5*breath-5*study,Hip=turn,Back=-turn-1.6f*study,
            Ribs=1.2f*breath-2.4f*study,Gaze=1.4f*sweep-4*study+1.7f*lockOn,
            Arm=2*turn-6*study+2*lockOn,Fore=3*breath+4*study,Palm=-7*study+11*lockOn+3*breath,
            Near=-1.5f*breath,Bend=1.1f*turn,Fingers=4*sweep,Tail=1.5f*turn};
        var p=from+Ripple(end+from*(-1),t,.17f,-.43f,.03f);
        if(Round>=17)p+=new Key{Y=3,Arm=4,Fore=10,Palm=-13,Gaze=3}*toSide;
        p+=new Key{Y=-10,X=6,Back=-1.2f,Gaze=-2,Arm=-4,Fore=-4}*set;
        p+=new Key{Arm=12,Fore=-22,Palm=-11,Near=-22,Bend=-14,Fingers=-21,Turn=13,Gaze=-4}*toSide;
        p+=new Key{Fore=3,Palm=6,Y=4,Ribs=1}*Bump(t,.76f,1.09f,1.47f);
        p.Roll=Mix(from.Roll,Round>=16?.96f:.83f,Q(t,.08f,1.38f))+.035f*turn*hold;
        return p;
    }
    Key SightCast(float t){
        float weight=Q(Prep,.085f,.94f);
        var light=new Key(28,-14,-3,-6,-9,-4,33,-47,-28,-36,17,41,27);
        var key=light*(1-weight)+sheet.Strike*weight;
        if(Round>=17)key+=new Key{Arm=17,Fore=13,Palm=4,Near=1,Bend=-7,Fingers=-32,Turn=-9}*weight;
        else if(Round>=16)key+=new Key{Arm=29,Fore=10,Palm=-9,Near=6,Bend=-9,Fingers=-27,Turn=-9}*weight;
        var p=from+Ripple(key+from*(-1),t*(Round>=18?1.19f:1.25f),Round>=18?.265f:.217f,.26f,-.02f);
        p+=new Key{Arm=Round>=18?0:Round>=17?4:16,Fore=Round>=18?-5:Round>=17?-12:11,Palm=Round>=18?-11:Round>=17?-17:28,Gaze=-2,Turn=7}*Bump(t,.035f,.41f,.89f);
        p+=new Key{X=5,Y=-6,Arm=-5,Fore=-6,Palm=-10,Bend=5,Gaze=-2}*Bump(t,.70f,1.12f,2.18f);
        p+=new Key{X=-18,Back=3,Gaze=4,Arm=-11,Fore=8,Palm=21,Near=-7,Bend=13}*Bump(Age,.24f,.46f,.85f);
        p+=Ripple(key,(Age-.32f)/.475f,.18f,.16f,1.3f)*(-1);
        p.Roll=from.Roll*(1-Q(Age,.036f,.443f))+.16f*(1-.56f*weight)*Bump(Age,.022f,.119f,.394f);
        return p;
    }
    float LensRoll=>(Round>=17?1.699f-.087f*depth:PI*.51f)+.082f*Sin(2*Time)+.16f*Bump(HeldAge%7.6f,2.35f,2.96f,3.84f);
    float Inclination=>.93f+.086f*Sin(Time*1.68f);
    const float Nock=1.02f;
    V SightAxis=>Round<17?Polar(LensRoll,168):-ContactVector(LensRoll,Inclination);
    V ContactVector(float angle,float narrow)=>Polar(angle,168*Cos(Nock))+Polar(angle+.5f*PI,168*Sin(Nock)*Cos(narrow));
    V Meridian(float angle,float narrow,float flat){
        // Roll the contact point along the visible rim as the meridian
        // tips. A fixed parameter on an ellipse would go under the finger.
        V x=Polar(angle),y=new(-x.Y,x.X);
        float thin=Cos(narrow);
        V start=ContactVector(LensRoll,Inclination);
        V drive=V.Lerp(start,new V(-80,34),flat);
        V uv=V.Normalize(new V(V.Dot(x,drive),V.Dot(y,drive)/thin));
        return 168*(x*uv.X+y*(thin*uv.Y));
    }
    V Fingertips=>Point("far_hand",145,-9);
    V LensCenter=>Round>=16?Fingertips+SightAxis:Point("far_hand",107,25)+new V(57,157+12*Sin(Time*1.74f));
    V AimEye=>Point("head",39,45);
    float SightDistance=>Round>=17?382+33*depth+12*Bump(HeldAge%7.6f,1.74f,2.07f,2.65f):376;
    V Readout=>AimEye+new V(SightDistance,SightDistance*Tan((level-8)*Rad));
    internal float SightError=>V.Distance(Readout,LensCenter);
    void Calibrate(){
        // The lower pole of the tilted meridian rests on two fingers. Aim
        // with the arm, not a sliding prop. Solve on the positive elbow side.
        float w=Round>=18?Q(Ready,.04f,.925f)*(1-Q(Pulse,0,.995f)):Q(Ready,.32f,.973f)*(1-Q(Pulse,.018f,.44f));
        if(w<.00001f)return;
        ref Joint upper=ref J("far_upper");
        ref Joint elbow=ref J("far_elbow");
        ref Joint hand=ref J("far_hand");
        var u=elbow.center-upper.center;var v=hand.center-elbow.center;
        if(Round>=19){
            // At the upper-left tick a horizontal hand would fold back over
            // the forearm. The two fingers and forearm can be treated as a
            // bent link whose effective length follows from the chosen pitch.
            // Solve that link first, then solve the elbow from the real wrist.
            V toTick=Readout-SightAxis-upper.center;
            float span=toTick.Length();
            float angleLimit=48*Rad;
            V around=new V(v.Length(),0)+Polar(-angleLimit)*145+Polar(-angleLimit-PI/2)*9;
            float shortArm=u.Length(),longArm=around.Length();
            float outer=Acos(Math.Clamp((shortArm*shortArm+span*span-longArm*longArm)/(2*shortArm*Max(1,span)),-1,1));
            V joint=Polar(Atan2(toTick.Y,toTick.X)-outer,shortArm);
            V reach=toTick-joint;
            float minPalm=Atan2(reach.Y,reach.X)-Atan2(around.Y,around.X)-angleLimit;
            float bend=minPalm/Rad-hand.rotation;
            float ease=.5f*(bend+Sqrt(bend*bend+3.5f*3.5f));
            hand.rotation+=Min(72,ease)*w;
            hand.axis=Polar(hand.rotation*Rad);
        }
        var desired=hand.center+Readout-LensCenter-upper.center;
        var dxy=V.Lerp(u+v,desired,w);
        float a=u.Length(),b=v.Length(),d=Math.Clamp(dxy.Length(),Abs(a-b)+6,a+b-4);
        float arc=Acos(Math.Clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
        float angle=Atan2(dxy.Y,dxy.X);
        var one=Polar(angle-arc,a);
        var two=Polar(angle,d)-one;
        static void Set(ref Joint j,V prev,V next){
            j.rotation+=Atan2(prev.X*next.Y-prev.Y*next.X,V.Dot(prev,next))/Rad;
            j.axis=Polar(j.rotation*Rad);
        }
        Set(ref upper,u,one);Set(ref elbow,v,two);
        elbow.center=upper.center+one;hand.center=elbow.center+two;
    }
    void Dial(V center,float size,float angle,float narrow,float alpha){
        if(alpha<=.011f)return;
        V axis=Polar(angle,size*168),other=Polar(angle+PI*.5f,size*168*Cos(narrow));
        if(Round>=17){
            // Bring the notch into register. No target reticle on the enemy.
            float flat=Phase=="fire"?Q(Age,0,.084f):0;
            var load=center+(Round>=20?Meridian(angle,narrow,flat):ContactVector(angle,narrow))*size;
            canvas.Star(load,20,PI*.5f,alpha);
        }
        for(int k=0;k<2;k++){
            float start=k*PI+.24f;
            Arc(center,axis,other,start,PI-.48f,4.6f,Gold,alpha,31);
            for(int i=0;i<5;i++){
                float theta=start+i*(PI-.48f)/4;
                V line=axis*Cos(theta)+other*Sin(theta);
                canvas.Line(center+line*.931f,center+line*1.07f,3.7f,Light,alpha);
            }
            canvas.Star(center+axis*(k==0?1:-1),k==1?18:22,PI/2,alpha);
        }
    }
}
