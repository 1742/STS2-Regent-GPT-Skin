using static System.MathF;
using V=System.Numerics.Vector2;
namespace AstraStudy;
internal sealed partial class Actor {
    void Drape(string part,int px,int py,V start,float angle,float length,float gravity,float drag){
        var mesh=rig.parts[part];
        V across=Polar(angle*Rad),along=new(across.Y,-across.X);
        float side=across.Y;
        for(int j=0;j<mesh.P.Length;j++){
            float x=mesh.v[j*2]-px,y=mesh.v[j*2+1]-py;
            float reach=Q(y,30,225);
            float edge=Max(0,-x*side);
            float fall=gravity*edge*(.5f+.5f*reach);
            float billow=drag*reach;
            mesh.P[j]=canvas.Map(start+across*(x+billow)+along*(length*y)-new V(.23f*fall*side,fall));
        }
        canvas.Render(mesh,1);
    }
    void Near(){
        V start=Point("near_upper"),joint=Point("near_elbow"),wrist=Point("near_hand");
        var upper=J("near_upper").rotation-9.34f;
        var fore=J("near_elbow").rotation-16.1f;
        float swing=trail[5].value,bead=trail[6].value;
        Drape("shoulder",75,54,start,upper,1,0,0);
        Drape("silk",145,35,joint,fore,(joint-wrist).Length()/201,1.04f,swing*.50f);
        float flap=upper*.84f+swing*.28f;
        Drape("mantle",126,13,start,flap,1,.65f,swing*.39f);
        Drape("drop",39,19,start+Polar((flap-83)*Rad,72),bead,1,0,-swing*.13f);
        ref Joint hand=ref J("near_hand");
        if(Settle>.34f){
            hand.axis=Polar((hand.rotation-97)*Rad);
            Paint(sheet.NearHand);
        }else Paint("near_hand");
    }
}
