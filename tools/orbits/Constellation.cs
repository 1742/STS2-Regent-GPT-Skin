using V=System.Numerics.Vector2;
using static System.MathF;
namespace AstraStudy;
internal sealed partial class Actor {
    V release;
    void Constellation(){
        V home=Point("far_hand",60,38)+new V(0,159-6*Sin(Time*PI*.5f));
        V tip=Point("near_hand",113,9),far=Point("far_hand",99,22);
        float time=Time,cycle=PI*time/12;
        float a=Phase=="fire"?Age:0;
        float t=Ready,hold=Q(t,.40f,1);
        float check=Bump(Age%7.6f,2.35f,2.96f,3.84f)*hold;
        float depart=Q(a,0,.139f),end=1-Q(a,.086f,.165f);
        float reform=Q(a,.488f,.923f);
        float show=Phase=="fire"?end+reform:1-Pulse;
        float resize=Phase=="fire"?1-Q(a,.046f,.164f)+reform:1-Pulse;
        float suspend=.5f+.5f*Sin(time*2.07f);
        V pivot=Point("far_hand",119,-46);
        V focus=Id switch {
            63=>far+new V(-7,146),
            64=>far+new V(82,23),
            65=>Point("head",0,365),
            66=>Point("far_hand",73,19),
            67=>pivot+new V(13*Sin(time*2.7f),-179-12*suspend),
            _=>home
        };
        V c=V.Lerp(home,focus,t);
        if(Id==65)c+=new V(139,106)*Sin(t*PI);
        if(Id==67)c+=new V(121,-36)*Sin(t*PI);
        float u=.25f*depart+.75f*depart*depart;
        if(a>0&&a<.17f&&release!=default){
            c=release+(Id switch{
                63=>new V(178*depart,-258*u),
                64=>new V(254*depart,114*u),
                65=>new V(240*depart,-112*u),
                66=>new V(237*depart,12-93*u),
                67=>new V(89*depart,-279*u),
                _=>default
            });
        }
        Orb=c;if(show<.003f)return;
        float fan=Id==66?t:0;
        float size=resize*(1+hold*(Id==64?.45f:Id==65?.03f:Id==67?-.18f:.04f));
        float star=resize*(1+hold*(Id==67?.16f:0));
        float emphasis=show*hold;
        if(Id==64){
            // A single oblique orbital plane crosses the face of the instrument.
            // Its two ends are defined by the near pinch and a tangent in the sky.
            V axis=c-tip;
            V x=axis*.78f,y=new(-axis.Y*.21f,axis.X*.21f);
            V middle=tip+x;
            Arc(middle,x,y,PI,-PI*.99f,5,Gold,emphasis);
            Arc(middle,x,y,PI,2.57f,3.5f,Lilac,.62f*emphasis);
            for(int i=0;i<10;i++){
                float q=PI-i*.313f;
                V at=middle+x*Cos(q)+y*Sin(q);
                canvas.Line(at,at+y*(i%3==0?.15f:.09f),4,Light,emphasis);
            }
            canvas.Star(tip,24,PI/2,emphasis);
            canvas.Star(middle+x,25,PI/2,emphasis);
        }
        if(Id==65){
            V p=tip+new V(5,106+22*suspend),q=far+new V(0,106-16*suspend);
            for(int k=0;k<2;k++){
                var at=k==0?p:q;
                canvas.Star(at,36,PI/2,emphasis);
                Orbit(at,60,1.28f,k==0?-.42f:.42f,time*1.9f,0,emphasis,.79f);
            }
            Arc((p+q)*.5f,(q-p)*.5f,new V(0,156),.05f,.78f,4,Gold,emphasis*.66f);
            Arc((p+q)*.5f,(q-p)*.5f,new V(0,156),PI-.05f,-.78f,4,Gold,emphasis*.66f);
        }
        if(Id==67){
            canvas.Line(pivot,c,4.3f,Gold,emphasis);
            canvas.Star(pivot,20,0,emphasis);
            canvas.Star(tip,23,PI/2,emphasis);
            V mid=V.Lerp(tip,c,.5f);
            Arc(mid,c-mid,new V(0,-48),PI,2.66f,3.8f,Gold,.83f*emphasis);
        }
        for(int j=7;j>=0;j--){
            float v=j*2.399963f;
            float angle=j==0?-.54f+.63f*Sin(2*cycle):j==1?.78f+.73f*Sin(2*cycle+2):v+.46f*Sin((2+j%3)*cycle+v);
            float tilt=j==0?1.19f+.59f*Sin(2*cycle+.2f):j==1?1.12f+.69f*Sin(2*cycle+2.8f):1.08f+.56f*Cos((2+j%3)*cycle-v);
            float spin=(j%2==0?1:-1)*(2+j%4)*cycle+v;
            float r=(j==0?116:j==1?94:87-20*Sin(j*7))*size;
            V center=c;
            switch(Id){
                case 63:
                    center+=new V(-6,18)*(j-3.5f)*t;
                    angle=Mix(angle,.27f+.14f*Sin(time*1.42f+v)*(1-check),hold);
                    tilt=Mix(tilt,1.31f+.07f*Sin(time*2+v),hold);
                    r*=1+.14f*hold;break;
                case 64:
                    angle=Mix(angle,.88f+.3f*Sin(j*2.6f+time),hold);
                    tilt=Mix(tilt,1f+Sin(v+time)*.40f,hold);break;
                case 65:
                    center+=new V(0,3*(j-4)*hold);
                    angle=Mix(angle,.15f*Sin(time+v),hold);
                    r*=1+.59f*hold;
                    tilt=Mix(tilt,1.27f-.16f*Cos(time+j),hold);break;
                case 66:
                    float q=Mix(.32f,.05f+j*.299f,hold)+.09f*Sin(time*1.74f);
                    center+=Polar(q,136*fan);
                    angle=Mix(angle,q,hold);tilt=Mix(tilt,1.49f,hold);
                    r=Mix(r,136*resize,hold);
                    canvas.Star(center+Polar(q,r),j%3==0?21:14,PI/2,emphasis);
                    break;
                case 67:
                    angle=Mix(angle,.32f+.22f*Sin(j+time),hold);
                    tilt=Mix(tilt,j%2==0?1.22f:.73f,hold);
                    break;
            }
            Orbit(center,r,tilt,angle,spin,j,show,.69f+.31f*resize);
        }
        if(Id==66){
            float q=.05f+.09f*Sin(time*1.74f);
            Arc(c,Polar(0,272),Polar(PI/2,272),q,2.093f,5.7f,Gold,emphasis);
            Arc(c,Polar(0,224),Polar(PI/2,224),q,2.093f,3.7f,Lilac,.83f*emphasis);
            for(int j=0;j<8;j++)canvas.Line(c,c+Polar(q+j*.299f,270),4.7f,Gold,.81f*emphasis);
        }
        canvas.Star(c,(53-22*fan)*star,PI/2,show);
        if(a>0&&a<.18f){
            float k=Bump(a,.015f,.088f,.162f);
            canvas.Star(c,68*k,PI/2,k);
            var d=c-release;
            canvas.Line(c,c-d*.34f,6,Light,k);
        }
    }
}
