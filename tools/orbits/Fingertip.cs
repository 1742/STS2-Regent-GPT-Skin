using static System.MathF;
using V=System.Numerics.Vector2;

namespace AstraStudy;
internal sealed partial class Actor {
    V Suspension=>Point("far_hand",Round>=8?133:119,Round>=8?-40:-46);
    V Counterweight=>Suspension+new V(16*Sin(Time*2.67f),-201-7*Sin(Time*2.07f));
    V NearIndex {
        get {
            var hand=J("near_hand");
            float angle=(hand.rotation-97)*Rad;
            return hand.center+Polar(angle,137)+Polar(angle+PI/2,Id==72?24:14);
        }
    }
    // The star is hung from the far fingers. The other hand must be able
    // to *touch* its lower arc, even as the two shoulders breathe separately.
    // Solve the wrist target with two fixed bone lengths and the original
    // hand pitch. Preserve the approach, recoil and both elbow directions.
    void GuideIndex(){
        float w=Q(Ready,.65f,.965f)*(1-Q(Pulse,.015f,.51f));
        if(w<=.0001f)return;
        ref var upper=ref J("near_upper");
        ref var elbow=ref J("near_elbow");
        ref var wrist=ref J("near_hand");
        V u=elbow.center-upper.center,v=wrist.center-elbow.center;
        float a=u.Length(),b=v.Length();
        var star=Counterweight;
        var dest=star+new V(-104+6*Sin(Time*2.55f),-88+6*Cos(Time*2.26f));
        var q=HeldAge%7.6f;
        var skim=Bump(q,1.88f,2.76f,3.83f);
        var lift=Bump(q,2.77f,3.15f,3.71f);
        dest+=new V(3,-29)*skim+new V(-12,52)*lift;
        if(Id==72){
            // Briefly reach the jaw, leaving the mouth visible.
            dest=Point("head",53+2*Sin(Time*2.1f),-18+3*Sin(Time*1.84f));
            dest+=new V(12,-7)*lift;
            w=Q(Ready,.61f,.98f)*(1-Q(Pulse,.01f,.41f));
        }
        V delta=dest-NearIndex;
        var offset=u+v+delta*(.91f*w);
        float d=Math.Clamp(offset.Length(),Abs(a-b)+2,a+b-4);
        float bearing=Atan2(offset.Y,offset.X);
        float part=Acos(Math.Clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
        var nextU=Polar(bearing-part,a);
        var nextV=Polar(bearing,d)-nextU;
        void Shift(ref Joint joint,V old,V goal){
            float angle=Atan2(old.X*goal.Y-old.Y*goal.X,V.Dot(old,goal));
            joint.rotation+=angle/Rad;
            joint.axis=Polar(joint.rotation*Rad);
        }
        Shift(ref upper,u,nextU);Shift(ref elbow,v,nextV);
        elbow.center=upper.center+nextU;
        wrist.center=elbow.center+nextV;
    }
}
