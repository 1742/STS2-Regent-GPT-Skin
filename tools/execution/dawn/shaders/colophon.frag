#version 330
#include "common.glsl"
uniform sampler2D landscape;
uniform sampler2D eventide;
uniform sampler2D figure;
uniform float u;
uniform float phase;
uniform float v;
uniform float sheet;
uniform vec2 eye;
uniform vec2 crest;
uniform float gleam;
uniform float waking;
uniform float ring;
uniform float amethyst;
uniform float arrival;
uniform float visibility;
uniform float pigment;
uniform float frame;
uniform float lookUp;
uniform sampler2D tracing;

vec3 oat=vec3(1.,.932,.791);
vec3 peach=vec3(1.,.726,.312);
vec3 plum=vec3(.104,.067,.194);
vec3 dusk=vec3(.062,.054,.159);
float pixel;
float edge(float d){return S(.68*pixel,-.68*pixel,d);}
float stroke(float d,float w){return edge(abs(d)-w);}
float inside(vec2 p,float k){return S(k+.001,k-.001,length(p));}
float solar(vec2 r,float radius,float clock){
    float d=length(r);
    float phi=atan(r.y,r.x)/TAU+.5;
    float thin=stroke(d-radius,.0012);
    float scale=TAU*radius;
    float count=309.;
    float line=(phi+clock)*count;
    float j=floor(line);
    float long0=step(2.012,mod(j,3.001));
    float w=.0012+.0014*long0;
    float yaw=(fract(line)-.5)*scale/count;
    float l=.008+.012*long0;
    float ticks=edge(max(abs(yaw)-w,abs(d-radius-l*.5)-l*.5));
    return thin+.78*ticks+stroke(d-radius-.026,.00061);
}
float motif(vec2 r,float radius,float clock){
    float phi=atan(r.y,r.x);
    float gap=TAU/12.;
    float a=fract(phi/gap-clock)*gap-gap*.5;
    vec2 loc=rot(vec2(length(r),.0),a)-vec2(radius,0.);
    float d=abs(loc.x)+abs(loc.y)*1.1;
    return edge(d-.009)+.58*star(loc,.034);
}
vec3 prismatic(vec2 p,float angle){
    vec2 q=rot(p,angle);
    float d=length(p);
    float a=atan(q.y,q.x);
    float rim=S(.185,.347,d)*S(.78,.512,d);
    float scale=pow(noise(normalize(q+vec2(.0001))*74.6),3.2);
    return (oat*.183+peach*.224)*scale*rim;
}
vec3 sunrise(vec2 p,float shift){
    vec2 q=uv;
    float t=phase;
    vec2 center=vec2(.556+.018*cos(t),.267+.019*sin(t)+.182*(1.-waking));
    vec2 radial=(q-center)*ASP;
    vec2 sunShift=vec2(.627,.486);
    float size=1.41-.178*waking;
    if(lookUp>0.){
        center=mix(center,vec2(.404,.509),lookUp);
        radial=(q-center)*ASP;
        size=mix(size,1.065,lookUp);
    }
    vec2 st=sunShift+radial/size/ASP;
    st.x=1.-abs(1.-abs(st.x));
    st.y=1.-abs(1.-abs(st.y));
    vec3 paint=texture(landscape,st).rgb;
    if(lookUp>.0){
        // The tower moves continuously down from the same painting.
        float skyMask=S(.48,.315,st.y);
        float warm=paint.r-paint.b;
        float open=skyMask*S(.042,.59,warm)*lookUp;
        vec3 blue=mix(vec3(.376,.482,.922),vec3(.797,.793,.996),S(.0,.48,st.y));
        vec3 detail=clamp(paint-vec3(.946,.739,.346),vec3(-.13),vec3(.214));
        paint=mix(paint,blue+detail*.553,open);
    }
    float elev=S(-.047,.96,q.y);
    float hot=exp(-dot(radial,radial)*3.);
    float cloudLine=sin((q.y-.08*q.x)*371.)*.5+.5;
    vec3 cream=mix(oat,vec3(1.,.985,.93),S(.1,.58,1.-q.y));
    vec3 col=mix(paint,cream,.15+.07*elev);
    col+=peach*hot*(.125+.031*cos(t));
    vec2 r0=(q-vec2(.728,.464))*ASP;
    float side=1.-.16*sat(length(r0));
    float circle=solar(r0,.417+.026*shift,.0117*sin(t));
    float trim=stroke(length(r0)-.489,.00284);
    float ticks=motif(r0,.477,-.058*cos(t));
    float haze=stroke(length(r0)-.53,.0011);
    col=mix(col,oat,.55*sat(shift*(.63*circle+trim+.9*ticks+.34*haze)));
    col+=prismatic(r0,.051*cos(t))*.14;
    col+=.018*cloudLine*vec3(.98,.896,.913);
    col=mix(col,col*vec3(.807,.727,.89),elev*.6);
    vec2 w=vec2(.188,.18);
    vec2 dial=(q-w)*ASP;
    float cast=.64;
    float ang=.203+.076*cos(t);
    float zoom=.843+.052*sin(t);
    vec2 coords=rot((uv-vec2(.45,.443))*ASP,ang)*zoom;
    float starGlow=dotstars(coords,21.,501.)+.66*dotstars(coords,53.,95.);
    float seam=0.;
    float border=0.;
    float bevel=0.;
    float dark=0.;
    if(v<1.5){
        vec2 offset=(uv-vec2(-.172,.155))*ASP;
        float reach=1.109+.127*arrival;
        float d=length(offset);
        seam=d-reach;
        float u1=atan(offset.y,offset.x)/TAU;
        border=stroke(seam,.0042)+.53*stroke(seam-.016,.0018)+.45*stroke(seam+.018,.0011);
        bevel=solar(offset,reach-.057,.0136*cos(t))*.94+motif(offset,reach-.077,.04*cos(t));
        bevel+=stroke(seam+.111,.0014)*.74;
        float aux=stroke(length(offset)-reach+.166,.00103)*.62;
        bevel+=.64*aux;
        dark=edge(seam);
    }else{
        float angleB=.768-.182*arrival;
        seam=(uv.x-.446)*ASP.x+(uv.y-.385)*angleB;
        border=stroke(seam,.0052)+.43*stroke(seam-.023,.0016);
        bevel=stroke(seam+.025,.0016);
        dark=edge(seam);
    }
    float at=length(dial);
    float gloriole=exp(-abs(seam)*14.);
    float fog=S(-.43,-.038,seam);
    vec3 night=texture(eventide,uv*.89+vec2(.046+.019*cos(t),.021+.023*sin(t))).rgb;
    vec3 n=mix(dusk,plum,.41*sat(at+.1));
    n=mix(n,night,.12+fog*.47)+vec3(.044,.021,.092)*fog;
    vec2 sphere=(uv-vec2(.137,.45))*ASP;
    float az=atan(sphere.y,sphere.x);
    float grad=fract((length(sphere)+.017*cos(6.*az+t))*86.);
    float speck=step(.988,grad)*.072;
    n+=(vec3(.142,.071,.208)*gloriole+vec3(.097,.067,.163)*sq(fog))*(.87+.13*cos(t));
    n+=(.106+.48*fog+.18*elev)*vec3(.864,.856,1.)*starGlow;
    n+=speck*sat(fog+.26);
    if(v>1.5)n=mix(cream,paint,.036+.187*fog);
    col=mix(col,n,dark*arrival);
    col=mix(col,peach,sat(border*arrival));
    col=mix(col,mix(oat,peach,.531+.34*sin(phase)),sat(bevel*.72*arrival));
    col+=peach*.28*gloriole*arrival;
    float shell=1.-.232*sq(sat(length(p*.97)));
    return col*mix(1.,shell,.74*dark);
}
#include "limning.glsl"
void main(){
    pixel=1./resolution.y;
    vec2 p=(uv-.5)*ASP;
    vec4 act=texture(figure,uv);
    float a=act.a;
    vec3 f=act.rgb/max(a,.001);
    float l=lum(f);
    float skin=S(.067,.134,f.r-f.g)*S(.55,.74,l)*S(.046,.141,f.r-f.b);
    vec2 w=(uv-eye)*ASP;
    float scope=bell(length(w)/.283);
    vec2 q=(uv-crest)*ASP;
    float pressure=bell(length(q)/.173);
    vec3 behind=sunrise(p,1.);
    vec2 toSun=normalize(vec2(.526,.216)-uv+vec2(.0001));
    float accumulation=0.;
    for(int i=0;i<8;i++){
        float a0=float(i)*2.4;
        float r=(float(i)+1.)*.0038;
        vec2 loc=(1.02*toSun+.89*vec2(cos(a0),sin(a0)))/ASP;
        accumulation+=.125*texture(figure,uv+r*loc).a;
    }
    float hard=1.-texture(figure,uv+vec2(-.003,-.003)).a;
    float fine=1.-accumulation;
    float edgeUp=hard*.33+fine*.72;
    vec3 ivory=vec3(1.04,.973,.929);
    vec3 wax=vec3(1.017,.91,.863);
    vec3 tone=mix(vec3(.818,.821,1.09),ivory,S(.138,.85,l));
    vec3 paper=clamp((f-.38)*1.113+.378,0.,1.)*tone;
    vec3 head=mix(f*vec3(1.066,.956,.951),vec3(1.,.887,.798),.056);
    vec3 person=mix(paper,head,skin*.75);
    float dim=1.-.083*sq(uv.y)+.043*scope;
    person*=dim;
    float light=bell(length((uv-vec2(.581,.196))*ASP)/.43);
    person+=vec3(.984,.672,.318)*edgeUp*(.36+.57*light);
    person+=vec3(.099,.039,.024)*light*(.51+.49*l);
    person=mix(person,vec3(.095,.044,.132),.09*(1.-l));
    person=over(person,peach*pressure*.11);
    vec3 shade=behind+peach*.116*accumulation;
    vec3 col=mix(shade,person,a);
    col+=peach*bell(length(q)/.119)*.27*gleam;
    col+=gleam*star(rot(q,.19+phase*.27),.063)*vec3(1.,.944,.713);
    col+=vec3(1.,.788,.371)*bell(q.y/.0013)*bell(q.x/.235)*gleam*.36;
    float glit=pow(sat(.5+.5*cos((phase-.313)*2.)),6.)*visibility;
    if(enamel>.5)col=painted(col,f,a,w,q);
    else{
        col+=vec3(1.,.861,.493)*glit*star(w-vec2(.009,-.011),.013);
        col+=vec3(.143,.062,.018)*bell(length(w)/.055)*glit;
    }
    float coal=sheet<.5?S(.176,.392,l):S(.621,.693,l);
    vec3 inked=mix(vec3(.067,.041,.12),oat,coal);
    if(sheet>.5){
        float outline=(1.-texture(figure,uv+vec2(.0013,.0017)).a);
        inked=mix(vec3(.042,.031,.081),vec3(1.,.991,.979),coal*(1.-outline));
    }
    vec3 print0=mix(vec3(1.,.986,.946),inked,act.a);
    if(pigment>.5&&waking<.999){
        // Both the outer contour against the paper and the engraved parting within the hair.
        float lo=1.,hi=.0,gate=1.,white=.0;
        for(int i=0;i<12;++i){
            float phi=float(i)*TAU/12.;
            vec2 dq=vec2(cos(phi),sin(phi))/ASP;
            float delta=.00207+.00075*mod(float(i),2.);
            vec4 ch=texture(figure,uv+delta*dq);
            float shade0=lum(ch.rgb)/max(.001,ch.a);
            lo=min(lo,mix(1.,shade0,ch.a));
            hi=max(hi,mix(0.,shade0,ch.a));
            white=max(white,ch.a);
            gate=min(gate,ch.a);
        }
        float rim=S(.16,.88,white-gate);
        float boundary=S(.136,.287,hi-lo);
        float back=S(.625,.681,l);
        float separation=S(.24,.83,boundary)*S(.592,.779,l)*S(.033,.162,hi-l);
        float linework=max(.896*rim, .94*separation*a);
        float broad=max((1.-back)*a,linework);
        vec3 soot=vec3(.042,.031,.081);
        vec3 linen=vec3(1.,.991,.979);
        float grain0=hash(floor(uv*resolution)+vec2(12.,floor(.5*frame)));
        print0=mix(linen,soot,broad)+vec3(.031,.024,.013)*(grain0-.56);
    }
    float dawn=S(-.12,.062,waking*1.9-.43-uv.x+.284*uv.y);
    col=mix(print0,col,dawn);
    col+=peach*.183*bell((waking*1.9-.43-uv.x+.284*uv.y)/.051)*S(.98,.63,waking);
    color=vec4(col,1.);
}
