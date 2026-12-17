using V=System.Numerics.Vector2;
using static System.MathF;
namespace AstraStudy;
internal sealed partial class Actor {
    const uint Gold=0xffdf98,Light=0xfff5d3,Lilac=0xebd6ff;
    void Arc(V center,V x,V y,float first,float range,float width,uint color,float alpha,int count=28){
        if(alpha<=.008f||width<=0)return;
        V PointAt(float a)=>center+x*Cos(a)+y*Sin(a);
        V prev=PointAt(first);
        for(int i=1;i<=count;i++){
            var next=PointAt(first+range*i/count);
            canvas.Line(prev,next,width,color,alpha);prev=next;
        }
    }
    void Orbit(V c,float radius,float tilt,float angle,float phase,int j,float alpha,float thickness=1){
        if(alpha<.01f||radius<1)return;
        V x=Polar(angle,radius),y=Polar(angle+.5f*PI,Cos(tilt)*radius);
        bool primary=j<2;
        uint color=j==0?Gold:j==1?Light:j%3==1?Lilac:0xd8b484;
        float w=(primary?6.5f:3.9f)*thickness;
        for(int i=0;i<2;i++){
            float spin=phase+i*PI;
            Arc(c,x,y,spin+.12f,primary?2.87f:1.67f,w,color,alpha*(primary?.9f:.52f),primary?32:19);
        }
        if(primary){
            V bead=c+x*Cos(phase)+y*Sin(phase);
            canvas.Dot(bead,12,0x815341,alpha);canvas.Dot(bead,9,color,alpha);
        }
    }
    void Sky(){
        V home=Point("far_hand",60,38)+new V(0,159-6*Sin(Time*PI*.5f));
        V tip=Point("near_hand",114,12),far=Point("far_hand",106,18);
        float time=Time,cycle=2*PI*time/24;
        float a=Phase=="fire"?Age:0;
        float depart=Q(a,0,.128f),end=1-Q(a,.072f,.154f);
        float t=Ready,show=Phase=="fire"?end+Q(a,.52f,.91f):1-Pulse;
        float resize=Phase=="fire"?1-Q(a,.02f,.148f)+Q(a,.49f,.96f):1-Pulse;
        if(show<.005f)return;
        float hold=Q(Ready,.52f,1);
        float align=Bump(Age%7.6f,2.35f,2.96f,3.84f)*hold;
        V focus=Id switch{
            57=>far+new V(78,21),
            58=>Point("head",0,409),
            59=>new V(Max(tip.X,far.X)+88,1100+13*Sin(Time*2.3f)),
            61=>far+new V(0,152),
            62=>far,
            _=>home
        };
        V c=V.Lerp(home,focus,t);
        if(Id==58)c+=new V(86,167)*Sin(t*PI);
        c+=new V(100,84)*(depart*end);
        Orb=c;
        float fan=Id==62?t:0;
        float size=resize*(1+hold*(Id==59?.61f:Id==58?.17f:0));
        float star=resize*(1+hold*(Id==59?.28f:0));
        if(Id==57){
            V axis=Polar(1.83f+.04f*Sin(3*time),168);
            for(int s=-1;s<=1;s+=2){
                V edge=c+s*axis;
                canvas.Line(tip,edge,4.5f,Gold,hold*show);
                canvas.Star(edge,16,0,hold*show);
            }
            canvas.Star(tip,23,PI/2,hold*show);
            canvas.Line(tip,c,3.5f,Light,.54f*hold*show);
        }
        if(Id==58){
            foreach(var p in new[]{tip,far}){
                var dot=p+new V(0,98+15*Sin(2*time+p.X));
                canvas.Star(dot,27,PI/2,hold*show);
                Orbit(dot,48,1.31f,p.X<0?-.37f:.37f,time*1.86f,0,hold*show,.71f);
            }
        }
        for(int j=7;j>=0;j--){
            float u=j*2.399963f;
            float angle=j==0?-.54f+.63f*Sin(2*cycle):j==1?.78f+.73f*Sin(2*cycle+2):u+.46f*Sin((2+j%3)*cycle+u);
            float tilt=j==0?1.19f+.59f*Sin(2*cycle+.2f):j==1?1.12f+.69f*Sin(2*cycle+2.8f):1.08f+.56f*Cos((2+j%3)*cycle-u);
            float spin=(j%2==0?1:-1)*(2+j%4)*cycle+u;
            float r=(j==0?116:j==1?94:87-20*Sin(j*7))*size;
            V center=c;
            switch(Id){
                case 57:
                    angle=Mix(angle,1.83f+.04f*Sin(3*time)+.17f*Sin(j*2.6f)*Sin(time),hold);
                    tilt=Mix(tilt,1.20f+Sin(u+time)*.20f,hold);
                    r*=1+.49f*hold;break;
                case 58:
                    angle+=hold*Sin(time)*.29f;
                    tilt=Mix(tilt,1.41f-.41f*Cos(time+j),hold);break;
                case 59:
                    angle=Mix(angle,.25f+.35f*Sin(time+u),hold);
                    tilt=Mix(tilt,.58f+.86f*(j%2),hold);
                    spin+=hold*(time%24*2*PI/3)+Min(1,a/.13f)*PI*1.3f*end;break;
                case 61:
                    center+=new V(-6,17)*(j-3.5f)*t;
                    angle=Mix(angle,.27f+.12f*Sin(time*1.42f+u)*(1-align),hold);
                    tilt=Mix(tilt,1.32f+.06f*Sin(time*2+u),hold);
                    r*=1+.17f*hold;break;
                case 62:
                    float q=Mix(1.1f,.02f+j*.29f,hold)+.12f*Sin(time*1.74f);
                    center+=Polar(q,130*fan);
                    angle=Mix(angle,q,hold);tilt=Mix(tilt,1.504f,hold);
                    r=Mix(r,129*resize,hold);
                    canvas.Star(center+Polar(q,r),j%3==0?19:13,PI/2,hold*show);
                    break;
            }
            Orbit(center,r,tilt,angle,spin,j,show*(Id==62?.92f:1),.7f+.3f*resize);
        }
        if(Id==59){
            for(int j=0;j<12;j++){
                float q=j*PI/6+time*.73f+PI*depart;
                canvas.Line(c+Polar(q,177),c+Polar(q,198),5,Gold,hold*show);
            }
            canvas.Star(tip,29,0,hold*show);
        }
        if(Id==62)Arc(c,Polar(0,252),Polar(PI/2,252),.02f+.12f*Sin(time*1.74f),2.03f,4,Gold,hold*show);
        canvas.Star(c,(52-20*fan)*star,PI/2,show);
        if(a>0&&a<.18f){
            float k=Bump(a,.012f,.068f,.168f);
            canvas.Star(c,67*k,PI/2,k);
            canvas.Line(c,c+new V(110,104)*k,6,Light,k);
        }
    }
}
