#version 330
#include "common.glsl"
uniform sampler2D morning;
uniform sampler2D actress;
uniform vec2 gaze;
uniform vec2 hilt;
uniform vec2 slit;
uniform float scale;
uniform float f;
uniform float kind;
uniform float ease;
uniform float drift;
uniform float gate;
uniform vec2 screen;
uniform float zoom;
uniform float bank;
uniform float shadow;

vec3 ivory=vec3(1.134,1.074,.947);
vec3 warm0=vec3(1.133,.704,.332);
vec3 dawn0=vec3(.592,.371,.674);
vec2 projector(vec2 p){
    return .5+rot((p-screen)*ASP,-bank)/(zoom*ASP);
}
vec2 project(vec2 p){
    return screen+rot((p-.5)*ASP,bank)*zoom/ASP;
}
float vapor(vec2 xy){
    // Broken transient filaments, with two different heights and wind velocities.
    vec2 q=xy;
    float w=wisps(q);
    return S(.42,.83,w+.07*wisps(q*4.16));
}
float thickness(vec2 ray,float height,float cut){
    float q=ray.y+.314*ray.x;
    float a=sin(34.*q+ .31*f)+.515*sin(59.*q-.19*f);
    return bell((q-height)/cut)*S(-.9,.35,a)*.34;
}
void main(){
    vec2 p=(uv-.5)*ASP;
    vec2 st=projector(uv);
    vec3 view=texture(morning,st).rgb;
    vec2 sun=project(vec2(.1768,.625));
    vec2 s=(uv-sun)*ASP;
    vec2 glow=(uv-sun)*vec2(1.22,2.1);
    float d=length(s);
    float pressure=bell(d/.772);
    float az=atan(s.y,s.x);
    float air=sin(8.*az+drift)*.5+.5;
    float pattern=noise(vec2(az*43.,.09*drift));
    float strip=S(-1.57,-.61,az)*S(.02,-.27,az);
    float shafts=(.027+.071*pattern+.036*air)*strip;
    vec2 loc=rot(s,.215);
    float steam=vapor(vec2(st.x*3.66-.14*drift,st.y*16.61+.11*drift));
    view+=warm0*(shafts*(.31+.69*pressure)+.219*bell(d/.133));
    view=mix(view,ivory,.129*steam*S(.615,.988,st.y));
    view*=vec3(1.,.963,1.046);
    view+=vec3(.139,.032,.017)*bell(s.y/.071)*bell(s.x/.485);
    vec4 cel=texture(actress,uv);
    float a=cel.a;
    vec3 fg=cel.rgb/max(a,.002);
    if(kind>=3.&&length((uv-slit)*ASP)<.026*scale&&a<1.){
        fg=mix(vec3(.217,.142,.275),fg,a);
        a=1.;
    }
    vec2 toSun=normalize(sun-uv+vec2(.0001));
    float reach=0.;
    float fringe=0.;
    for(int i=0;i<11;i++){
        float rng=float(i+1)/11.;
        vec2 q=vec2(cos(rng*31.),sin(rng*31.));
        float r=.00152+.0214*rng;
        vec2 delta=(q*.65+toSun)*r*scale/ASP;
        reach+=texture(actress,uv+delta).a;
        fringe+=texture(actress,uv+q*r/ASP).a;
    }
    float dark=.31+.544*shadow;
    float light=lum(fg);
    float shade=1.-sat(reach/11.);
    float light0=bell(length((uv-gaze)*ASP)/(.184*scale));
    vec3 ink=mix(vec3(.652,.632,.911),vec3(.965,.806,.847),S(.128,.822,light));
    vec3 direct0=fg*ink;
    float mask=S(.06,.169,fg.r-fg.g)*S(.75,.92,fg.r);
    vec3 skin=fg*vec3(1.02,.956,.922);
    direct0=mix(direct0,skin,.766*mask);
    direct0=mix(direct0,fg*vec3(1.,.924,1.),.119+.26*light0);
    float d0=.046+.099*(1.-light);
    direct0+=vec3(.418,.263,.681)*d0;
    vec3 tone=mix(fg*vec3(.859,.793,1.07),direct0,dark);
    tone+=shade*vec3(1.02,.691,.297)*(.666+.323*pressure);
    tone+=warm0*.075*pressure;
    float lit=1.-texture(actress,uv+(toSun/ASP)*(.0027*scale+.00039)).a;
    tone+=ivory*lit*.566;
    tone+=vec3(.056,.032,.051)*shadow;
    if(kind>=3.){
        vec3 back=mix(vec3(.531,.517,.85),vec3(.891,.911,1.052),S(.35,.94,light));
        if(kind>=4.&&kind<5.)back*=vec3(.721,.756,.865);
        if(kind>=5.)back*=vec3(.927,.956,.976);
        vec3 bounce=vec3(.087,.062,.139)*(1.-light);
        tone=fg*back+bounce;
        tone=mix(tone,skin,mask*.675);
        float depth=bell((uv.y-.737)/.317);
        tone+=vec3(.126,.033,.026)*pressure*depth;
        tone+=ivory*.372*lit+vec3(1.168,.706,.248)*.534*shade;
        tone+=vec3(.08,.05,.017)*light0;
    }
    vec3 c=mix(view,tone,a)+warm0*.175*(fringe/11.)*(1.-a);
    vec2 crest=(uv-hilt)*ASP/scale;
    vec2 keyhole=(uv-slit)*ASP/scale;
    vec2 eye=(uv-gaze)*ASP/scale;
    c+=warm0*bell(length(crest)/.152)*.149;
    c+=ivory*gate*star(keyhole,.028)*.59;
    c+=ivory*gate*star(eye,.008)*.481;
    float bloom=.099*pressure*bell((s.y+.19*s.x)/.124)+.062*bell((s.y+.037)/.011)*bell(s.x/.57);
    c+=warm0*bloom;
    float haze=vapor(vec2((uv.x-.417*drift)*2.4,uv.y*10.8+1.78));
    float fog=S(.92,.50,uv.y)*.12*S(.32,.6,haze);
    float front=S(1.26,.722,st.y+.137-.091*drift-.193*haze);
    float depth=kind<1.5?.06:.25;
    c=mix(c,vec3(.937,.746,.822),depth*(1.-front)*S(.72,1.,uv.y));
    if(kind>=2.&&kind<3.){
        c+=warm0*(.36*bell(loc.y/.0021)+.137*bell(loc.y/.0084))*bell(s.x/.417);
        c+=ivory*.161*bell(d/.165);
        c=mix(c,c*vec3(.923,.887,1.017),S(.07,.72,d)*.55);
    }
    if(kind>=3.){
        c+=vec3(.337,.236,.121)*bell(s.y/.0016)*bell(s.x/.256);
        c=mix(c,vec3(.167,.169,.381),.084*S(.59,.994,d));
        c=mix(c,vec3(.216,.210,.489),.113*S(.5,.0,uv.y)*(1.-a));
        if(kind>=5.){
            vec2 pt=vec2(.434+.00055*(f-33.),.235+.005*(f-33.));
            vec2 w=(uv-pt)*ASP;
            float kiss=bell((f-33.)/2.7);
            float tick=star(rot(w,.081),.053)*.976;
            float b=bell(length(w)/.049);
            c+=kiss*(ivory*tick+.67*warm0*b+.153*bell(w.y/.001)*bell(w.x/.176));
            c+=vec3(.091,.041,.008)*bell((f-36.)/7.)*bell((w.y+.032)/.146)*a;
        }
    }
    color=vec4(c,1.);
}
