using V=System.Numerics.Vector2;
using static System.MathF;
namespace AstraStudy;
internal sealed partial class Actor {
    V release;
    float takeSize=1,propSize=1;
    static float RoundAngle(int j)=>j switch{4 or 5=>1,6 or 7=>2,_=>0};
    void Constellation(){
        V home=Point("far_hand",60,38)+new V(0,159-6*Sin(Time*PI*.5f));
        V tip=Point("near_hand",113,9),far=Point("far_hand",99,22);
        float time=Time,cycle=PI*(polish?Stars:time)/12;
        if(polish){
            home.Y+=6*Sin(Time*PI*.5f)+6*Sin(Stars*PI*.5f);
            home+=HomeBias*(1-Q(Age,0,.143f))*(Phase=="aim"&&settleFrom==0?1:0);
        }
        float a=Phase=="fire"?Age:0;
        float t=Ready,hold=Q(t,.40f,1);
        float check=Bump(HeldAge%7.6f,2.35f,2.96f,3.84f)*hold;
        float depart=Q(a,0,.139f),end=1-Q(a,.086f,.165f);
        float reform=Q(a,.488f,.923f);
        float show=Phase=="fire"?end+reform:1-Pulse;
        float resize=Phase=="fire"?1-Q(a,.046f,.164f)+reform:1-Pulse;
        if(latest){
            if(Phase=="fire"){
                resize*=Round>=14?Mix(takeSize,1,.14f*Q(a,0,.05f)):Mix(takeSize,1,Q(a,0,.072f));
                show*=Mix(Min(1,takeSize*1.75f),1,Q(a,0,.066f));
            }
            else if(Round>=14&&Phase is "aim" or "cancel"){
                resize=Math.Clamp(resize+(rejoin-refillFrom)*(1-Q(Age,0,.12f)),0,1);
                show=Min(show,resize*1.65f);
            }
            propSize=resize;
        }
        float suspend=.5f+.5f*Sin(time*2.07f);
        V pivot=Id==68?Suspension:Point("far_hand",119,-46);
        if(Round>=8&&Id==68)tip=NearIndex;
        V focus=Id switch {
            76=>Round>=17?V.Lerp(Readout,LensCenter,Q(t,.57f,.975f)):LensCenter,
            73=>far+new V(36,153),
            74=>Point("head",376,40),
            75=>Point("head",351,44)+new V(12*Sin(Time*1.3f),18*Sin(Time*1.8f)),
            68=>Counterweight,
            69=>far+new V(-10,165),
            70=>Point("head",0,373),
            72=>far+new V(45,187),
            71=>far+new V(67,179),
            63=>far+new V(-7,146),
            64=>far+new V(82,23),
            65=>Point("head",0,365),
            66=>Point("far_hand",73,19),
            67=>pivot+new V(13*Sin(time*2.7f),-179-12*suspend),
            _=>home
        };
        V c=V.Lerp(home,focus,t);
        if(Id==70)c+=new V(143,101)*Sin(t*PI);
        if(Id==68)c+=new V(132,-47)*Sin(t*PI);
        if(Id==76)c+=new V(58,28)*Sin(t*PI);
        if(Id==74)c+=new V(332,120)*Sin(t*PI);
        if(Id==75)c+=new V(163,30)*Sin(t*PI);
        if(Id==75&&Round>=14){
            // Folded-arm re-grabs pass close to the cheek. Keep the new
            // centre outside the face without pushing the held planet away.
            float gap=Point("head").X+240-c.X;
            c.X+=.5f*(gap+Sqrt(gap*gap+16*16));
        }
        if(Id==65)c+=new V(139,106)*Sin(t*PI);
        if(Id==67)c+=new V(121,-36)*Sin(t*PI);
        float u=.25f*depart+.75f*depart*depart;
        if(a>0&&a<.17f&&release!=default){
            c=release+(Id switch{
                76=>Round>=17?new V(125*depart,-(211+290*Prep)*(.42f*depart+.58f*u)):new V(168*depart,-(214+170*Prep)*u),
                73=>new V(209*depart,-300*u),
                74=>new V(80*depart,-491*u),
                75=>new V(147*depart,-435*u),
                68=>new V((201-57*Prep)*depart,(-47-289*Prep)*u),
                69=>new V(177*depart,-(83+182*Prep)*u),
                70=>new V(261*depart,-(67+49*Prep)*u),
                72=>new V(190*depart,185*u),
                71=>new V(169*depart,176*u),
                63=>new V(178*depart,-258*u),
                64=>new V(254*depart,114*u),
                65=>new V(240*depart,-112*u),
                66=>new V(237*depart,12-93*u),
                67=>new V(89*depart,-279*u),
                _=>default
            });
        }
        if(Id==76&&Round>=20&&a>0&&a<.15f){
            float flat=Q(a,0,.084f);
            V contact=Meridian(Mix(LensRoll,PI-.06f,flat),Mix(Inclination,1.415f,flat),flat)*resize;
            // Only commit the hand to an existing rim. A fast tap starts
            // from the actual orrery, without an intermediate raised pose.
            float stick=Q(Prep,.59f,.975f)*(1-Q(a,.05f,.142f))*Q(takeSize,.68f,1);
            c=V.Lerp(c,Fingertips-contact,stick);
        }
        Orb=c;if(show<.003f)return;
        float fan=Id==66?t:0;
        float size=resize*(1+hold*(Id==68?-.058f:Id==64?.45f:Id==65?.03f:Id==67?-.18f:.04f));
        float star=resize*(1+hold*(Id==67?.16f:0));
        float emphasis=show*hold;
        float lens=Id==76?Max(hold,Prep*(1-Q(a,.08f,.165f))*(Phase=="fire"?1:0)):0;
        if(Round>=21&&Id==76&&a>0&&a<.17f)lens=Max(lens,Q(Prep,.4f,1));
        float collapse=Q(a,0,.084f);
        float azimuth=Mix(Round>=17?LensRoll:PI*.51f+.082f*Sin(2*Time)+.16f*check,Round>=17?PI-.06f:.03f,collapse);
        float flatten=Mix(Inclination,1.415f,collapse);
        if(Id==76)Dial(c,resize,azimuth,flatten,show*lens);
        if(Dragon&&Id!=76){
            V spark=tailTip+new V(-3,35);
            float knot=emphasis*Q(pose.Roll,.52f,.96f);
            canvas.Star(spark,45,PI/2,knot);
            Orbit(spark,67,1.21f,-.36f,time*2,0,knot,.76f);
            if(Id==73){
                V fingers=Point("near_hand",125,1);
                canvas.Line(spark,fingers,5,Gold,knot*(1-Q(V.Distance(spark,fingers),87,189)));
            }
            if(Id==74){
                float k=.58f*emphasis;
                for(int j=0;j<4;j++){
                    var p=c+new V(0,-142-38*j);
                    canvas.Dot(p,(4-j)*2.3f,Gold,k);
                }
            }
            if(Id==75){
                // A single beat travels down the axis of the small hanging planet.
                var offset=8*Sin(Time*2.3f);
                canvas.Line(c-new V(0,99),c-new V(0,172+offset),3.5f,Gold,.73f*emphasis);
                canvas.Star(c-new V(0,175+offset),15,PI/2,emphasis);
                canvas.Dot(c-new V(0,219+offset),5,Light,emphasis);
            }
        }
        if(Id==72){
            // She holds her thought at the lower lip. No luminous line crosses the face.
            V center=new(-35,955);
            float roll=.27f+.075f*Sin(time*1.6f)+.64f*depart;
            V major=Polar(roll,542),minor=Polar(roll+PI/2,107);
            float start=2.5f;
            Arc(center,major,minor,start,4.53f,5.2f,Gold,emphasis*.92f,88);
            if(Round>=7){
                // Fade each half into the hidden side. Keep the mouth and eyes clear.
                for(int j=0;j<12;j++){
                    float x=j*.044f;
                    Arc(center,major,minor,start-x,-.044f,4,Gold,emphasis*(1-j/12f)*.76f,1);
                    Arc(center,major,minor,start+4.53f+x,.044f,4,Gold,emphasis*(1-j/12f)*.76f,1);
                }
            }
            for(int j=0;j<8;j++){
                float phase=2.67f+((j+time*.76f)%8)*.53f;
                var point=center+major*Cos(phase)+minor*Sin(phase);
                canvas.Star(point,j%3==0?24:13,PI/2,emphasis*Sin((phase-2.67f)/4.24f*PI));
            }
        }
        if(Id==71){
            V mid=(c+tip)*.5f;
            var x=c-mid;var y=new V(-x.Y*.22f,x.X*.22f);
            Arc(mid,x,y,0,PI,5,Gold,emphasis);
            canvas.Star(tip,24,0,emphasis);
            V ax=Polar(.29f,523),by=Polar(.29f+PI/2,109);
            Arc(new V(-36,952),ax,by,2.61f,4.41f,5,Gold,emphasis*.87f,76);
            for(int j=0;j<6;j++){
                float phase=3.1f+((j+time*.54f)%6)*.58f;
                var point=new V(-36,952)+ax*Cos(phase)+by*Sin(phase);
                canvas.Star(point,19,0,emphasis*Sin((phase-3.1f)/3.48f*PI));
            }
        }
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
        if(Id is 65 or 70){
            V p=tip+new V(5,106+22*suspend),q=far+new V(0,106-16*suspend);
            for(int k=0;k<2;k++){
                var at=k==0?p:q;
                canvas.Star(at,36,PI/2,emphasis);
                Orbit(at,60,1.28f,k==0?-.42f:.42f,time*1.9f,0,emphasis,.79f);
            }
            if(Id==65)Arc((p+q)*.5f,(q-p)*.5f,new V(0,156),.05f,.78f,4,Gold,emphasis*.66f);
            if(Id==65)Arc((p+q)*.5f,(q-p)*.5f,new V(0,156),PI-.05f,-.78f,4,Gold,emphasis*.66f);
        }
        if(Id==68){
            V rail=Round>=8?pivot:V.Lerp(pivot,pivot+new V(0,-21),check);
            float thread=emphasis*(1-Q(a,.018f,.082f));
            float brush=Round>=8?Q(t,.73f,.98f)*(1-Q(V.Distance(tip,c),165,246))*(1-Q(a,.005f,.057f)):emphasis;
            canvas.Line(rail,c,5.2f,Gold,thread);
            canvas.Star(rail,19,0,thread);
            canvas.Star(tip,21,PI/2,brush);
            if(Round>=7){
                float q=HeldAge%7.6f;
                float slip=Bump(q,1.94f,2.65f,3.23f);
                float flick=Bump(q,2.83f,3.08f,3.49f);
                float az=-2.44f-1.54f*Q(q,2.68f,3.46f);
                V anchor=c+new V(Cos(az)*106,Sin(az)*63);
                V outlier=V.Lerp(anchor,tip+new V(18,13),slip);
                canvas.Line(anchor,outlier,4,Lilac,slip*brush*.82f);
                canvas.Star(outlier,23+17*flick,PI/2,brush*Bump(q,1.84f,2.37f,3.56f));
                canvas.Star(c,(46+19*flick)*star,PI/2,flick*emphasis);
            }
            canvas.Dot(V.Lerp(rail,c,.42f+.23f*check),7,Light,thread);
            V mid=(tip+c)*.5f;
            Arc(mid,c-mid,new V(0,-35),PI,2.82f,4,Gold,.83f*thread*(Round>=8?brush:1));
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
            if(polish){
                if(j==1)spin=-3*cycle+2;
                if(j==2){angle=1.52f+.62f*Sin(3*cycle+1);tilt=1.21f+.61f*Sin(3*cycle+4);spin=4*cycle+4;r=70*size;}
                if(j>2){
                    int index=j-3;
                    float phi=(index+1)*2.399963f,rate=2+index%3;
                    angle=phi+.46f*Sin(rate*cycle+phi);
                    tilt=1.08f+.56f*Cos(rate*cycle-phi);
                    spin=(index%2==0?1:-1)*(2+index%4)*cycle+phi;
                    r=(index switch{0=>105,1=>82,2=>61,3=>111,_=>88})*size;
                }
                angle-=RoundAngle(j)*PI*2;
                if(Id==68&&a>0)hold=Max(hold,Prep*(1-Q(a,.045f,.169f)));
                if(Id==69&&a>0)hold=Max(hold,Prep*(1-Q(a,.062f,.17f)));
            }else if(latest)angle=MathF.IEEERemainder(angle,2*PI);
            switch(Id){
                case 76:
                    angle=Mix(angle,azimuth+.058f*Sin(1.03f*time+j),lens);
                    tilt=Mix(tilt,flatten+.04f*Cos(j),lens);
                    r*=1+.24f*lens;
                    break;
                case 75:
                    angle=Mix(angle,j==0?.1f:.52f*Sin(v+time*.62f),hold*.56f);
                    tilt=Mix(tilt,j%2==0?1.25f:.59f,hold*.76f);
                    r*=1+.22f*hold;
                    break;
                case 69:
                case 63:
                    center+=new V(-6,18)*(j-3.5f)*t;
                    angle=Mix(angle,.27f+.14f*Sin(time*1.42f+v)*(1-check),hold);
                    tilt=Mix(tilt,1.31f+.07f*Sin(time*2+v),hold);
                    r*=1+.14f*hold;break;
                case 64:
                    angle=Mix(angle,.88f+.3f*Sin(j*2.6f+time),hold);
                    tilt=Mix(tilt,1f+Sin(v+time)*.40f,hold);break;
                case 70:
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
                case 68:
                case 67:
                    angle=Mix(angle,.32f+.22f*Sin(j+time),hold);
                    tilt=Mix(tilt,j%2==0?1.22f:.73f,hold);
                    if(Id==68)r*=1+.14f*check;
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
