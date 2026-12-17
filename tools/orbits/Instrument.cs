using static System.MathF;
using V=System.Numerics.Vector2;
namespace AstraStudy;
internal sealed partial class Actor {
    internal V Orb;
    void Instrument(){
        var palm=Point("far_hand",60,38);
        var home=palm+new V(0,159-6*Sin(Time*PI*.5f));
        var tip=Point("near_hand",115);
        var far=Point("far_hand",100,16);
        var focus=Id switch{
            56=>far+new V(28,167),
            57=>far+new V(63,12),
            58=>Point("head",0,428),
            59=>(tip+far)/2+new V(116,0),
            60=>Point("tail4",124,-153),
            61=>far+new V(0,162),
            62=>far+new V(55,90),
            _=>home
        };
        float t=Ready,p=Pulse;
        Orb=V.Lerp(home,focus,t);
        float r=(1-.89f*p)*(1+t*(Id==59?1.36f:Id==58?.38f:.08f));
        if(r<.13f)return;
        for(int j=0;j<8;j++){
            float a=.88f*j-.53f+.54f*Sin(Time*.56f+j*2.1f);
            float tilt=1.22f+.64f*Sin(Time*.65f+j);
            float spin=(j%2==0?1:-1)*Time*.72f+j;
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
            if(j<2)canvas.Dot(At(spin),9*r,0xffedbe);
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
        canvas.Star(Orb,51*r,PI/2);
    }
}
