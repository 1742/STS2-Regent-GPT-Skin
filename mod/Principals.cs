using V=System.Numerics.Vector2;
using static System.MathF;
namespace AstraStudy;
internal sealed partial class Actor {
    static Score Final(int id)=>id switch{
        // Flatten eight orbits into a column of seals; direct them forward.
        63=>new(new(-39,4,2,6,10,3,121,30,18,-47,-19,-1,20),
                new(46,-15,-2,-8,-11,-4,64,-23,-8,-74,-63,-66,30),"unfurl","decree",.474f,.159f),
        // Measure a tangent between hands, then pluck it upward.
        64=>new(new(-28,-6,3,6,8,0,76,0,25,-16,142,123,22),
                new(23,-9,-1,-5,-7,-4,94,3,2,-80,-35,-25,25),"thread","edge",.565f,.227f),
        // Three-body balance and a sudden withdrawal of support.
        65=>new(new(-13,2,1,4,6,5,98,5,13,-83,-76,-67,0,74,7),
                new(22,-24,-2,-6,-8,-11,35,-54,-51,-50,-23,-8,14,0,-2),"unfurl","decree",.616f,.199f),
        // Gather a fan of trajectories at the near shoulder; close to a baton.
        66=>new(new(-33,-2,2,6,9,5,23,26,28,-23,101,109,6),
                new(32,-9,-2,-6,-8,-4,77,-13,-8,-58,-22,3,21),"thread","edge",.49f,.181f),
        // Suspend one star from a raised pinch. Release the weight between hands.
        67=>new(new(14,-8,-2,-3,-4,-4,126,4,-6,40,107,114,-28),
                new(44,-14,-2,-7,-10,-6,81,-26,-18,-22,33,38,27),"quill","decree",.539f,.178f),
        _=>throw new ArgumentException("Unknown principal")
    };
    int Family=>Id switch{63=>61,64=>57,65=>58,66=>62,67=>59,_=>Id};
    string FarFingers(){
        if(Id==76&&Round>=16&&Ready>.33f)return "seal";
        if(Id==76)return Pulse>.14f?"seal":Ready>.49f?"edge":"far_hand";
        if(Id==75)return pose.Fore>42?"edge":Pulse>.2f?"decree":"far_hand";
        if(Id==73)return Pulse>.25f?"decree":"far_hand";
        if(Id==74)return Ready>.24f||Pulse>.2f?"edge":"far_hand";
        if(polish){
            if(Round>=8&&Id==69&&Pulse>.065f)return Pulse switch{
                <.15f=>"grip1",<.24f=>"grip2",<.34f=>"grip3",<.48f=>"grip4",<.61f=>"grip5",<.71f=>"grip6",<.81f=>"grip7",_=>"seal"
            };
            if(Id==68){
                if(Pulse>.15f)return "decree";
                if(Ready>.53f)return "pinch";
                if(Ready>.38f)return "decree";
                if(Ready>.22f)return "edge";
            }
            if(Id==69&&Pulse>.04f)return $"grip{1+(int)(6.8f*Q(Pulse,.06f,.88f))}";
            if(Id==70&&Pulse>.10f)return Pulse<.38f?"edge":"decree";
            if(Id==72&&Pulse>.14f)return Pulse>.66f?"edge":"far_hand";
            return "far_hand";
        }
        if(latest){
            if(Id==68&&Ready>.45f&&Pulse<.17f)return "pinch";
            if(Id==69&&Pulse>.65f)return "grip5";
            if(Id==70&&Pulse>.6f)return "grip7";
            if(Pulse>.17f)return sheet.FarHand;
            return "far_hand";
        }
        if(Pulse>.18f)return sheet.FarHand;
        if(Ready>.54f&&Id==67)return "pinch";
        if(Ready>.58f&&Id==66)return "grip4";
        return "far_hand";
    }
    string NearFingers(){
        if(CompactSeal && Round>=26)return "inwardProfile";
        if(CompactSeal && Round>=25)return "inwardSlim";
        if(CompactSeal && Round>=24)return "inward";
        if(Id==74&&Round>=10)return "unfurl";
        if(Round>=8&&Id==72&&Pulse<.26f)return "think";
        if(polish&&Id==68)return Pulse>.31f?"quill":sheet.NearHand;
        if(latest&&Id==68&&Pulse>.29f)return "thread";
        if(Pulse>.21f&&Id is 64 or 66 or 67)return "unfurl";
        return sheet.NearHand;
    }
    void Look(){
        var mesh=rig.parts[Round>=8?"intent":"focus"];
        var head=J("head");
        float watch=Phase=="aim"?Bump(Age,.05f,.34f,.69f)+Bump(Age%7.6f,2.44f,2.84f,3.37f):0;
        float lookUp=(Id is 67 or 68?-2:Id is 65 or 70?3:1.3f)*watch;
        float focus=1.75f*Settle+1.25f*Pulse-1.5f*watch;
        if(Round>=15){
            focus+=eyeX*(1-.82f*Inspecting)*Settle;lookUp+=eyeY*(1-.85f*Inspecting)*Settle;
        }
        for(int j=0;j<mesh.P.Length;j++){
            float x=mesh.v[2*j],y=mesh.v[2*j+1];
            float f=Q(y,211,220)*(1-Q(y,239,248))*Q(x,163,175)*(1-Q(x,210,221));
            float r=Q(y,224,228)*(1-Q(y,239,245))*Q(x,232,237)*(1-Q(x,249,254));
            float iris=f+.69f*r;
            float smile=Q(x,205,215)*(1-Q(x,217,223))*Q(y,261,265)*(1-Q(y,269,275));
            if(Round>=8){
                // The near corner lifts first. Leave the original jaw and lips intact.
                float pleased=Id==68?Bump(HeldAge%7.6f,2.77f,3.27f,4.17f):0;
                if(Phase!="aim")pleased*=1-Q(Age,0,.18f);
                float corner=Q(x,207,215)*(1-Q(x,216,222))*Q(y,261,266)*(1-Q(y,270,275));
                float brow=Q(x,163,177)*(1-Q(x,201,214))*Q(y,181,190)*(1-Q(y,196,203));
                float cheek=Q(x,201,210)*(1-Q(x,226,237))*Q(y,251,262)*(1-Q(y,271,280));
                mesh.P[j]=canvas.Map(head.Point(x-181+iris*focus-1.3f*corner*pleased,
                    276-y+iris*lookUp+corner*(.9f*watch+2.3f*pleased)+brow*watch*1.4f+cheek*pleased));
            }else mesh.P[j]=canvas.Map(head.Point(x-181+iris*focus,276-y+iris*lookUp+smile*watch*1.8f));
        }
        canvas.Render(mesh,1);
    }
}
