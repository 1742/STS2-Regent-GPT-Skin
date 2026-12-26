using static System.MathF;
using V=System.Numerics.Vector2;
namespace AstraStudy;
internal sealed partial class Actor {
    readonly Rig rig;
    internal readonly Canvas canvas;
    struct Joint{
        internal float rotation;
        internal V offset,center,axis;
        internal V Point(float x,float y)=>new(center.X+axis.X*x-axis.Y*y,center.Y+axis.Y*x+axis.X*y);
    }
    readonly Joint[] bones;
    ref Joint J(string name)=>ref bones[rig.Indices[name]];
    internal V Point(string name,float x=0,float y=0)=>J(name).Point(x,y);
    internal Actor(Rig rig,int id,int round,Canvas canvas){
        this.rig=rig;this.canvas=canvas;bones=new Joint[rig.names.Length];Id=id;Round=round;
        sheet=Round>=3?Revision(id):Round>=2?Phrase(id):Block(id);Reset(8.8f);
    }
    void Apply(string n,float r,float x=0,float y=0){
        ref Joint b=ref J(n);b.rotation+=r;b.offset+=new V(x,y);
    }
    internal int Lid;
    void Idle(){
        float t=(Time%24+24)%24*30;
        int i=(int)t%720,k=(i+1)%720;
        var a=rig.native[i];var b=rig.native[k];var c=rig.study[i];var d=rig.study[k];
        float Get(int j)=>Mix(Mix(a[j],b[j],t-(int)t),Mix(c[j],d[j],t-(int)t),Settle);
        for(int n=0;n<bones.Length;n++)bones[n]=new(){offset=new(Get(3*n),Get(3*n+1)),rotation=Get(3*n+2)};
        Lid=(int)(Settle<.5f?a:c)[^1];
        if(Phase=="recoil"){
            // The real v041 hurt track is also running on the hidden Spine
            // node. Join it in place instead of snapping both arms to rest.
            var sample=rig.hurtFrames[Math.Min(rig.hurtFrames.Length-1,(int)MathF.Round(Age*120))];
            var w=Q(Age,0,.034f);
            for(int j=0;j<rig.channels.Length;j++){
                var ch=rig.channels[j];ref var b0=ref bones[ch/3];
                if(ch%3==0)b0.offset.X=Mix(b0.offset.X,sample[j],w);
                else if(ch%3==1)b0.offset.Y=Mix(b0.offset.Y,sample[j],w);
                else b0.rotation=Mix(b0.rotation,sample[j],w);
            }
            Lid=(int)sample[^1];
        }
    }
    void Solve(){
        Idle();
        var p=pose;
        p.Gaze+=NeckTarget;
        float neck=(p.Gaze-p.Ribs)*.45f;
        Apply("root",0,0,p.Lift);
        Apply("hip",p.Hip,p.X,p.Y);
        Apply("spine",p.Back-p.Hip);
        Apply("chest",p.Ribs-p.Back);
        Apply("neck",neck);Apply("head",p.Gaze-p.Ribs-neck);
        Apply("far_upper",p.Arm-p.Ribs,p.Turn*.48f,SinD(p.Arm)*17);
        Apply("far_elbow",p.Fore-p.Arm);Apply("far_hand",p.Palm-p.Fore);
        Apply("near_upper",p.Near-p.Ribs,-p.Turn*.61f,Abs(SinD(p.Near))*12);
        Apply("near_elbow",p.Bend-p.Near);Apply("near_hand",p.Fingers-p.Bend);
        Apply("skirt",-p.Hip,-p.X*.72f);
        Apply("upper_skirt",-p.Hip);Apply("left_panel",-p.Hip);Apply("right_panel",-p.Hip);
        Apply("lock",-p.Gaze*.85f);
        Apply("hair1",-p.Gaze*.7f);Apply("hair2",-p.Gaze*.22f);
        Apply("tail1",p.Tail*.29f);Apply("tail2",p.Tail*.81f);Apply("tail3",p.Tail*1.17f);Apply("tail4",p.Tail*1.44f);
        Apply("far_drape",-.26f*p.Fore);Apply("near_drape",-.20f*p.Bend);
        if(Round>=7){
            // A bent arm can pass in front of the ribs, but it should not pop
            // through a straight elbow on its way up. Distribute the correction
            // by segment length. The hand keeps its own world-space pitch.
            float bend=93.53f+J("far_elbow").rotation;
            if(bend<15){
                float add=bend<=-1 ? 7-bend : (15-bend)*(15-bend)/32;
                Apply("far_upper",-.448f*add);
                Apply("far_elbow",add);
                Apply("far_hand",-.552f*add);
            }
        }
        Lag();
        if(Round>=3){
            Apply("near_upper",0,p.Turn*.31f+6*Settle,-2*Settle);
            Apply("far_upper",0,-p.Turn*.3f-4*Settle);
            if(Id==75&&Round>=13)FoldDepth(p);
            // In profile the lifted forearm travels in depth before the open
            // hand clears the ribs. Shorten its projection during this turn.
            float cross=Q(p.Bend,24,86)*(1-Q(p.Bend,92,141));
            J("near_hand").offset*=1-.135f*cross;
            float rise=p.Lift/86;
            Apply("near_foot",-11*rise,3*rise,(latest?-5:-14)*rise);
            Apply("far_foot",-16*rise,0,(latest?-4:-8)*rise);
            Apply("left_tip",-4*rise);Apply("right_tip",5*rise);
            Apply("skirt",2*rise,0,-12*rise);
            Apply("near_elbow",0,0,-4*rise);
            if(Phase=="fire"&&Age<.33f)Lid=0;
            if(latest&&Phase=="aim"&&Age<.7f&&Age>.1f)Lid=0;
        }
        for(int n=0;n<bones.Length;n++){
            ref Joint b=ref bones[n];int parent=rig.parents[n];
            if(parent<0)b.center=b.offset;
            else {
                var q=bones[parent];
                b.center=q.Point(b.offset.X,b.offset.Y);b.rotation+=q.rotation;
            }
            b.axis=Polar(b.rotation*Rad);
        }
        if(Round>=8&&Id is 68 or 72)GuideIndex();
        if(ArticulatedTail)TailPose();
        if(Round>=16&&Id==76)Calibrate();
    }
    void Paint(string name,float opacity=1){
        if(opacity<=.001f)return;
        var mesh=rig.parts[name];var z=mesh.v;
        int i=0;
        for(int j=0;j<mesh.P.Length;j++){
            int count=(int)z[i++];V point=default;
            for(int m=0;m<count;m++){
                ref Joint b=ref bones[(int)z[i++]];
                point+=b.Point(z[i],z[i+1])*z[i+2];i+=3;
            }
            if(rig.flat && name=="fall"){
                // Only the loose tip behind the far shoulder follows the
                // existing hair spring. Keep the root bound to the head.
                float u=mesh.uv[2*j]-mesh.uv[0],v=mesh.uv[2*j+1]-mesh.uv[1];
                float tip=Q(u,494,556)*Q(v,55,134)*(1-Q(v,168,205));
                point.X+=tip*Settle*Math.Clamp(trail[1].value-7*Q(pose.Arm,12,65),-12,10);
            }
            if(KeepSleeve && name=="near_sleeve"){
                // The idle sleeve is bound to the elbow. Keep its gold trim
                // attached to the upper arm as the forearm swings away.
                var elbow=Point("near_elbow");
                float angle=(pose.Near-pose.Bend)*Rad;
                var d=point-elbow;
                var upper=elbow+new V(d.X*Cos(angle)-d.Y*Sin(angle),d.X*Sin(angle)+d.Y*Cos(angle));
                point=V.Lerp(point,upper,1-Q(mesh.uv[2*j+1]-mesh.uv[1],35,183));
            }
            if(name=="tail"&&ArticulatedTail){
                var uv=new V(mesh.uv[j*2],mesh.uv[j*2+1]);
                if(rig.lord)uv=new V(5+(uv.X-1677)*313/329,918+(uv.Y-4101)*556/577);
                point=TailPoint(uv,point);
            }
            if(name=="plates")point=TailPoint(new V(mesh.uv[j*2]-387,mesh.uv[j*2+1]-667),point);
            if(Id==75&&name=="cuff")point=Tuck(point,false);
            mesh.P[j]=canvas.Map(point);
        }
        canvas.Render(mesh,opacity,Round>=10&&name is "plates" or "tail",Round>=12&&RaisedTail&&name=="left_panel_open");
    }
    internal void Draw(bool props=true){
        Solve();canvas.Clear();
#if C1_LOCAL
        if(!C1InstrumentOnly){
#endif
        if(Round>=3){
            float fade=Q(Settle,0,.22f);
            if(fade<1){Body(false);if(fade>0){canvas.SaveLayer();canvas.Clear();}}
            if(fade>0){Body(true);if(fade<1)canvas.Cross(fade);}
        }else Body(Settle>.03f);
#if C1_LOCAL
        }
#endif
        if(props){
            if(Round==1)Instrument();
            else if(Round==2)Sky();
            else Constellation();
        }
    }
#if C1_LOCAL
    internal bool C1InstrumentOnly;
    internal float BlendDuration=>Duration;
#endif
    void LordBody(bool open){
        bool raised=RaisedTail&&open;
        Paint("tail_root");
        if(raised)Paint("tail");
        Paint("lining");Paint("right_panel");Paint("fold");Paint("left_panel");
        Paint("far_leg");Paint("near_leg");Paint("far_boot");Paint("near_boot");
        Paint("under_hair");
        if(!raised)Paint("tail");
        Paint("hair");Paint("side_lock");Paint("far_upper");
        Paint("bodice");Paint("far_sleeve");Paint("far_cuff");
        Paint(FarFingers());Paint("cape");
        Paint("near_upper");Paint("near_sleeve");Paint("near_cuff");
        if(CompactSeal)Paint(Settle>.19f?"extended":"near_hand");
        else if(Settle>.19f){
            ref Joint hand=ref J("near_hand");
            hand.axis=Polar((hand.rotation-97)*Rad);
            Paint(NearFingers());
        }else Paint("near_hand");
        Paint("head");if(Lid>0)Paint(Lid==1?"half":"closed");Paint("lock");
    }
    void Body(bool open){
        if(rig.lord){LordBody(open);return;}
        string Part(string name)=>open?name+"_open":name;
        bool rearTail=RaisedTail&&Round>=12&&open;
        Paint("tail_base");
        if(rearTail)Paint("plates");
        Paint(Part("lining"));Paint("right_panel");Paint(Part("left_panel"));
        Paint("far_leg");Paint("near_leg");Paint("far_boot");Paint("near_boot");
        Paint("side_hair");
        if(!ArticulatedTail||!open&&RaisedTail)Paint("tail");
        Paint(open&&Round>=8?"fall":Part("hair"));
        if(ArticulatedTail&&!rearTail&&(open||!RaisedTail))Paint(open&&Round>=10?"plates":"tail");
        // The tucked elbow keeps the original epaulette and tassel under the crossing arm.
        bool replaceSleeve=open && Id!=80;
        if(replaceSleeve){Paint("elbow_back");Paint("upper_back");Paint("sleeve_turn");}
        else Paint("under_sleeve");
        if(Round>=3&&open)Paint(Round>=8?"yoke":latest?"bridge":"collar");
        Paint(open&&Round>=8?"lapel":Part("bodice"));
        if(!replaceSleeve)Paint("far_upper");
        if(open&&Id==75&&pose.Fore>45){
            var mix=Q(pose.Fore,59,70);
            if(mix<1){
                Drape("wrap",55,80,Point("far_elbow"),J("far_elbow").rotation,1,0,0,1-mix);
                Paint("cuff",1-mix);
            }
            Fold(mix);
        }
        else if(open&&Id==74&&Round>=10&&pose.Fore>92)Fold();
        else {
            if(open&&Round>=3)Drape("wrap",55,80,Point("far_elbow"),J("far_elbow").rotation,1,0,0);
            else Paint("far_sleeve");
            Paint(open&&Round>=8?"cuff":"far_cuff");
        }
        Paint(Round>=3?FarFingers():Pulse>.27f?sheet.FarHand:"far_hand");
        Paint("cape");
        if(Round>=2&&open)Near();
        else{
        if(open)Paint("sleeve_back");
        Paint(Part("near_upper"));Paint("near_sleeve");Paint("near_cuff");
        if(Settle>.37f){
            ref Joint h=ref J("near_hand");
            h.axis=Polar((h.rotation-97)*Rad);
            Paint(sheet.NearHand);
        }else Paint("near_hand");
        }
        if(Round>=3&&open)Look();else Paint("head");
        if(Lid>0)Paint(Lid==1?"half":"closed");Paint("lock");
    }

}
