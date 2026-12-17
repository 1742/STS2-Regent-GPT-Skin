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
        sheet=Round>=2?Phrase(id):Block(id);Reset(8.8f);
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
    }
    void Solve(){
        Idle();
        var p=pose;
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
        Lag();
        for(int n=0;n<bones.Length;n++){
            ref Joint b=ref bones[n];int parent=rig.parents[n];
            if(parent<0)b.center=b.offset;
            else {
                var q=bones[parent];
                b.center=q.Point(b.offset.X,b.offset.Y);b.rotation+=q.rotation;
            }
            b.axis=Polar(b.rotation*Rad);
        }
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
            mesh.P[j]=canvas.Map(point);
        }
        canvas.Render(mesh,opacity);
    }
    internal void Draw(bool props=true){
        Solve();canvas.Clear();
        bool open=Settle>.03f;
        string Part(string name)=>open?name+"_open":name;
        Paint("tail_base");Paint(Part("lining"));Paint("right_panel");Paint(Part("left_panel"));
        Paint("far_leg");Paint("near_leg");Paint("far_boot");Paint("near_boot");
        Paint("side_hair");Paint("tail");Paint(Part("hair"));
        if(open){Paint("elbow_back");Paint("upper_back");Paint("sleeve_turn");}
        else Paint("under_sleeve");
        Paint(Part("bodice"));if(!open)Paint("far_upper");
        Paint("far_sleeve");Paint("far_cuff");
        Paint(Pulse>.27f?sheet.FarHand:"far_hand");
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
        Paint("head");if(Lid>0)Paint(Lid==1?"half":"closed");Paint("lock");
        if(props){if(Round==1)Instrument();else Sky();}
    }

}
