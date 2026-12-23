using static System.MathF;
using V=System.Numerics.Vector2;
namespace AstraStudy;
internal sealed partial class Actor {
    internal V Orb;
    // Immediately after Reset the instrument is at rest (Ready == 0).
    // Fire may read Orb before the first displayed frame, even for autoplay.
    internal void PrimeOrb(){
        Solve();
        Orb=OrbHome();
    }
    V OrbHome(){
        var home=Point("far_hand",60,38)+new V(0,159-6*Sin(Time*PI*.5f));
        if(polish)home.Y+=6*Sin(Time*PI*.5f)+6*Sin(Stars*PI*.5f);
        return home;
    }
    bool SpinningWheel=>Id is 78 or 79 or 80;
    void Instrument(){
        var home=OrbHome();
        var tip=Point("near_hand",115);
        var far=Point("far_hand",100,16);
        var focus=Id switch{
            56=>far+new V(28,167),
            57=>far+new V(63,12),
            58=>Point("head",0,428),
            59 or 77=>(tip+far)/2+new V(116,0),
            78 or 79 or 80=>V.Lerp((tip+far)/2+new V(116,0),far+new V(30,110),Pulse),
            60=>Point("tail4",124,-153),
            61=>far+new V(0,162),
            62=>far+new V(55,90),
            _=>home
        };
        float t=Ready,p=Pulse;
        Orb=V.Lerp(home,focus,t);
        float r=(1-.89f*p)*(1+t*(Id is 59 or 77 or 78?1.36f:Id==58?.38f:.08f));
        float speed=wheelSpeed/27;
        if(SpinningWheel)r=1+1.36f*t;
        float flash=0;
        if(Id==77){
            flash=Phase=="fire"?Bump(Age,.06f,.23f,.52f):0;
            r=(1+1.36f*t)*(1-.26f*p+.12f*flash);
            Orb+=new V(12,38)*p;
        }
        if(r<.13f)return;
        for(int j=0;j<8;j++){
            float a=.88f*j-.53f+.54f*Sin(Time*.56f+j*2.1f);
            float tilt=1.22f+.64f*Sin(Time*.65f+j);
            float spin=(j%2==0?1:-1)*Time*.72f+j;
            if(Id==77){a-=p*.68f;spin-=p*1.3f;}
            if(SpinningWheel)a+=wheelAngle;
            float radius=(j==0?116:j==1?95:87-19*Sin(j*7))*r;
            if(Id==61){a=Mix(a,.21f,t);tilt=Mix(tilt,1.28f,t);}
            if(Id==57){a=Mix(a,1.72f,t);tilt=Mix(tilt,1.27f,t);radius*=1+.54f*t;}
            var c=Orb+new V(0,Id==61?(j-3.5f)*13*t:0);
            V At(float u)=>c+Polar(a,radius*Cos(u))+Polar(a+PI*.5f,radius*Cos(tilt)*Sin(u));
            for(int i=0;i<64;i++){
                if(i%32>=29||j>1&&(i+j*5)%32>15)continue;
                float u=spin+i*PI/32;
                canvas.Line(At(u),At(u+PI/32),j>=2?3.2f:6.4f,j>1?0xd3af8au:Sin(u)>0?0xffeab4u:0xd5a571u,j>1?.56f:.96f);
            }
            if(j<2){
                var marker=At(spin);
                if(speed>.025f){
                    var v=marker-c;
                    for(int k=1;k<=14;k++){
                        float f=k/14f,d=-speed*f*1.45f;
                        var next=c+v*Cos(d)+new V(-v.Y,v.X)*Sin(d);
                        canvas.Line(marker,next,(1-f)*12*r,0xffda83,.8f*(1-f)*speed);
                        marker=next;
                    }
                }
                canvas.Dot(At(spin),9*r,0xffedbe);
            }
        }
        if(Id==57){
            for(int sign=-1;sign<=1;sign+=2)canvas.Line(tip,Orb+new V(-25,sign*152)*t,5,0xffdf9b,t);
            canvas.Star(tip,28*t,.1f,t);
        }
        if(Id==62)for(int i=0;i<8;i++){
            var dir=Polar(.05f+.264f*i,230*t);
            canvas.Line(far,far+dir,6,0xffde9f,t);
            canvas.Star(far+dir,16*t,.1f,t);
        }
        canvas.Star(Orb,51*r*(1+.39f*flash),PI/2);
    }
}
