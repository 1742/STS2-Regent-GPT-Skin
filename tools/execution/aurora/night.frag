#version 330
#include "common.glsl"
uniform float t;
uniform vec4 space;    // angle, zoom, xz
uniform vec3 split;    // left/right heights, width swept so far
uniform float hush;
uniform float dusk;   // only the fifth-round answer print

// Small stars, with drift from the original C camera, not from the actor matte.
vec3 field(vec2 p,float f,float seed,float focus){
    vec2 tile=p*f;
    vec2 cell=floor(tile);
    vec2 jitter=vec2(hash(cell+seed),hash(cell+seed+4.3));
    vec2 d=fract(tile)-(.74*jitter+.13);
    float lottery=hash(cell+seed+592.);
    if(lottery<.69)return vec3(0.);
    float a=(lottery-.69)/.31;
    float px=1000.*length(d)/f;
    float m=pow(a,15.);
    float sz=(.77+1.25*m)*(1.+.46*(1.-focus));
    float sparkle=.82+.17*cos(jitter.x*147.+t*.108);
    float gain=mix(.38,1.,focus)*(.11+.59*pow(a,3.))*sparkle;
    float e=bell(px/sz)+.19*bell(.366*px/sz)+m*.16*bell(.116*px/sz);
    if(m>.64){
        vec2 ray=abs(1000.*d/f)/sz;
        e+=.86*bell(1.53*ray.x)*bell(ray.y*.145)+.66*bell(1.42*ray.y)*bell(ray.x*.29);
    }
    vec3 pigment=mix(vec3(.60,.65,1.),vec3(.78,.91,1.),S(.14,.88,jitter.x));
    if(jitter.y>.907)pigment=vec3(1.,.78,.49);
    return pigment*gain*e;
}
// Sparse distant threads. Nothing here moves in response to the tear.
// Full astronomical effects are left for the next production stage.
vec3 azimuth(vec2 p,float strength){
    vec2 a=rot(p-vec2(-.57,.57),.49)*vec2(.79,1.);
    float r=length(a),phi=atan(a.y,a.x);
    vec3 sum=vec3(0.);
    if(strength<.001)return sum;
    for(int k=0;k<3;k++){
        float n=float(k);
        float x=(91.+n*48.)*r+23.147*n;
        float i=floor(x);
        vec3 hash=h3(i+n*111.);
        if(hash.z<.54)continue;
        float v=(fract(x)-mix(.24,.76,hash.y));
        float w=.048*(1.+n*.19)*(.78+hash.y*.5);
        float angle=phi+6.28*hash.x-.0058*t-.002*n*t;
        float f=fract(angle*.63662)-.5;
        float head=bell(f*168.);
        float l=1.-S(-.045*strength,-(.07+.27*hash.y)*strength,f);
        float line=S(.0025,-.008,f)*l;
        float amp=(.2+.86*(hash.z-.54))*(line*(.86-.7*abs(f))+.84*head);
        sum+=amp*(bell(v/w)+.12*bell(.36*v/w))*mix(vec3(.41,.58,1.),vec3(1.,.69,.59),step(.95,hash.z));
    }
    return sum*strength;
}
void main(){
    vec2 screen=(uv-.5)*ASP;
    vec2 p=rot(screen,space.x)/space.y-space.zw;
    vec2 h=rot(p,.281);
    float coarse=wisps(h*vec2(1.96,4.73)+19.3);
    float fine=wisps(h*vec2(6.18,21.4)+vec2(1.871,-7.11)+coarse);
    float ridges=wisps(h*vec2(19.,62.)+16.1);
    float offset=h.y-.054*sin(h.x*4.5)+.25*(coarse-.45);
    float band=bell((offset-.12)*4.16);
    float fold=bell((offset-.043-.049*fine)*13.);
    vec3 hue=vec3(.033,.026,.107)+vec3(.032,.045,.126)*S(-.32,.54,p.y);
    hue+=vec3(.048,.05,.166)*bell(length(p-vec2(.34,.16))/.715);
    hue+=vec3(.055,.006,.078)*bell(length(p+vec2(.53,.0))/.61);
    hue+=vec3(.056,.08,.292)*band*coarse;
    float gas=band*S(.44,.78,.56*coarse+.28*fine+.16*ridges);
    hue+=vec3(.101,.19,.302)*gas;
    hue+=vec3(.096,.105,.25)*fold*S(.33,.81,.71*fine+.29*ridges);
    float drift=S(58.,93.,t);
    float focus=.45+.46*(.99-S(10.,23.,t)+S(56.,71.,t));
    vec3 stars=field(p,17.,7.2,focus)+field(p,28.,14.6,focus)*.76;
    stars+=field(p,51.,33.34,focus)*(.2+.62*band);
    stars+=field(p*.997,84.,102.,.6)*fold*.4;
    vec3 sky=hue+(1.-.27*drift)*stars+.84*azimuth(p,drift);
    sky*=1.-.33*S(.41,1.15,length(screen));
    sky*=1.-.27*hush;
    if(dusk>0.){
        // Keep a bank of starlight behind the dark incision. This belongs
        // to the sky, so it is already present before the point arrives.
        float m=bell((uv.y-.451+.139*uv.x-.049*(coarse-.46))/.206);
        float v=bell((uv.y-.473+.178*uv.x-.061*(fine-.42))/.108);
        float bank=(.48*m+.52*v)*(.64+.53*coarse+.31*gas);
        bank*=.41+.70*bell((uv.x-.086)/.53);
        sky+=dusk*vec3(.139,.154,.322)*bank;
    }
    if(split.z>0.){
        float x=uv.x;
        float beam=mix(split.x,split.y,x);
        float amp=min(1.,split.z*3.);
        float q=sat(x/split.z);
        float w=(1.26+2.45*S(98.,112.,t))*(.48+.69*sin(q*PI))*(.84+.16*amp);
        w+=dusk*(1.32-.87*S(104.,117.,t))*(.58+.56*sin(q*PI));
        float a=abs(uv.y-beam)*576.;
        float ahead=(split.z-x)*1024.;
        w*=S(-7.,17.,ahead);
        float spine=S(w+.38,w-.38,a)*S(-1.,1.,ahead);
        sky+=vec3(.067,.057,.107)*bell((a-w)/1.22)*S(.0,3.,ahead);
        if(dusk>0.){
            // One cold rim of displaced sky, short-lived near the leading end.
            float side=step(beam,uv.y);
            float light=(.24+.64*bell(ahead/142.))*(.27+.73*side);
            sky+=vec3(.154,.153,.29)*dusk*light*bell((a-w-.83)/1.02)*S(.0,8.,ahead);
        }
        sky=mix(sky,vec3(.009,.003,.026),spine);
    }
    color=vec4(sky,1.);
}
