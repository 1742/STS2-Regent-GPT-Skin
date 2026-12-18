using static System.MathF;
using V=System.Numerics.Vector2;
namespace AstraStudy;
internal sealed partial class Actor {
    void Drape(string part,int px,int py,V start,float angle,float length,float gravity,float drag,float opacity=1){
        var mesh=rig.parts[part];
        V across=Polar(angle*Rad),along=new(across.Y,-across.X);
        float side=across.Y;
        for(int j=0;j<mesh.P.Length;j++){
            float x=mesh.v[j*2]-px,y=mesh.v[j*2+1]-py;
            if(Round>=21&&part=="wrap"&&Id==76){
                // Tuck the far corner behind the hanging silk as the forearm
                // comes upright. The embroidery stays at the wrist.
                float upright=Q(angle,12,49);
                y-=34*Q(y,65,173)*upright;
                x+=7*(1-Q(x,-38,-9))*upright;
            }
            float reach=Q(y,30,225);
            float edge=Max(0,-x*side);
            float fall=gravity*edge*(.5f+.5f*reach);
            float billow=drag*reach;
            if(Round>=3&&part=="silk"){
                x*=.92f;
                float up=Max(x*side,0);
                float spill=Max(-x*side,0);
                // The side against the arm folds up. Gravity takes the other
                // edge even when the wrist is inverted.
                x*=1-.61f*Q(up,0,83)*Abs(side);
                fall=spill*.47f+.18f*Abs(side)*reach*Abs(x);
                if(side<-.1f)billow-=reach*side*20;
            }
            var point=start+across*(x+billow)+along*(length*y)-new V(.23f*fall*side,fall);
            mesh.P[j]=canvas.Map(Id==75&&part=="wrap"?Tuck(point,false):point);
        }
        canvas.Render(mesh,opacity);
    }
    bool KeepSleeve=>rig.flat && Id==69 && Round>=27;
    void Near(){
        if(KeepSleeve){
            // Only the hidden shoulder needs backing. Keep the original
            // cuff, folds and tassel through aim, release and recovery.
            Paint("near_upper_open");Paint("near_upper");
            Paint("near_sleeve");Paint("near_cuff");
            Paint(Settle>.19f?"extended":"near_hand");
            return;
        }
        V start=Point("near_upper"),joint=Point("near_elbow"),wrist=Point("near_hand");
        var upper=J("near_upper").rotation-9.34f;
        var fore=J("near_elbow").rotation-16.1f;
        float ease=Round>=7?Q(Settle,0,.14f):1;
        float swing=trail[5].value*ease,bead=trail[6].value*ease;
        Drape(latest?"joint":"shoulder",75,54,start,upper,1,0,0);
        Drape("silk",145,35,joint,fore,(joint-wrist).Length()/201,1.04f,swing*.50f);
        float flap=Round>=3?upper*.91f+swing*.21f:upper*.84f+swing*.28f;
        Drape("mantle",126,13,start,flap,1,.65f,swing*.39f);
        Drape("drop",39,19,start+Polar((flap-83)*Rad,72),bead,1,0,-swing*.13f);
        ref Joint hand=ref J("near_hand");
        // The relaxed v017 hand shows the back of the right hand, thumb towards the skirt.
        if(CompactSeal && Round==23){Paint("near_hand");return;}
        if(CompactSeal && Round>=27){Paint(Settle>.19f?"extended":"near_hand");return;}
        if(Settle>(Round>=3?.19f:.34f)){
            hand.axis=Polar((hand.rotation-97)*Rad);
            Paint(Round>=3?NearFingers():sheet.NearHand);
        }else Paint("near_hand");
    }
}
