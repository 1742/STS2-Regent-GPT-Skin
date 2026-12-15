#version 330
#include "common.glsl"
// Footfall on the surface seen from a low camera, looking slightly down.
uniform sampler2D sky;
uniform sampler2D boots;
uniform sampler2D mirror;
uniform float age;
uniform float horizon;
uniform vec2 center;
uniform vec2 toe;
uniform float glimpse;
uniform float sweep;
uniform float revision;
uniform float surfaced;

float g(float x){return bell(x*.85);}
vec4 ring(vec2 q,float d,float r,float strength,float width){
    float x=(d-r)/width;
    float shoulder=.64*g(x+.61)+.4*g((x+1.21)*.9);
    float crest=g((x-.43)*6.2)+.35*g((x+.448)*4.);
    float gap=g((x-.16)*5.);
    return vec4(crest,shoulder,gap,g(x)*sin(x*4.6))*strength;
}
void main(){
    vec2 p=(uv-center)*ASP;
    float y=max(.0,uv.y-horizon);
    float h=max(.039,center.y-horizon);
    float height=max(revision>1.?-.37:-.075,uv.y-horizon);
    float time=age/24.;
    vec2 meter=vec2(p.x,p.y*3.92)*h/max(.02,y+.01);
    float d=length(meter);
    float a=atan(meter.y,meter.x);
    if(revision>1.)d+=.0036*(sin(a*11.+age*.164)+.87*cos(a*7.+3.1))*S(.12,.78,d);
    float radius=.038+.055*pow(max(.0,age),.92);
    float value=S(-1.,1.,age)*S(32.,16.,age);
    vec4 wave=ring(meter,d,radius,1.,.032+.011*radius);
    wave+=ring(meter,d,radius*.701,.56*S(1.,6.,age),.029+.013*radius);
    wave+=ring(meter,d,radius*.484,.42*S(3.,9.,age),.031+.013*radius);
    wave+=ring(meter,d,.012+.039*max(.0,age-8.),.82*S(7.,12.,age),.025);
    wave*=value;
    if(revision>1.)wave*=S(22.,11.,age)*.87;
    vec2 stretch=vec2((uv.x-.5)*2.2,.83)/(.082+y);
    vec2 drift=vec2(.3,-.41)*time;
    float z1=noise(stretch*vec2(1.43,4.83)+drift);
    float z2=noise(stretch*vec2(2.61,9.3)-1.71*drift);
    float z3=noise(stretch*vec2(6.8,24.42)+2.6*drift);
    float bump=.59*(z1-.5)+.25*(z2-.5)+.16*(z3-.5);
    vec2 axis=normalize(meter+vec2(.0,.0001));
    float scatter=.013*wave.w;
    vec2 offset=axis*scatter*vec2(.7,2.3)+vec2(.011*bump,.081*bump)*y;
    vec2 st=vec2(uv.x,1.-y*1.21+.12*(uv.x-.5))+offset;
    if(revision>1.)st.y=.927-y*1.13+.039*(uv.x-.5)+offset.y;
    vec3 night=texture(sky,clamp(st,vec2(.02),vec2(.999))).rgb;
    vec3 water=night*vec3(.67,.74,.964)*(.85+.18*z2);
    vec3 starlight=vec3(.51,.693,1.15);
    vec3 silvery=vec3(.839,.901,1.242);
    float caustic=S(.15,.42,bump)*S(.0,.024,y);
    float longglow=.065+.57*bell((uv.x-.551-.096*bump)/(.058+.28*y));
    water+=starlight*(.034+.096*z1+.038*z2)*longglow;
    water+=starlight*longglow*caustic*(.75+z3*z3);
    water+=vec3(.046,.014,.102)*S(.0,.27,y);
    vec2 glint=vec2(uv.x-.32*bump*y,y*1.6+2.93*z1*.011);
    water+=silvery*.42*dotstars(glint,36.,134.)*S(.01,.05,y);
    float tide=.3+.55*z3;
    if(glimpse>.0){
        vec2 m=uv-vec2(.453,.666-.074*sweep);
        m.y/=-.69;
        m=rot(m*ASP,.136-.079*sweep)/ASP;
        m/=1.22+.067*sweep;
        if(revision>1.){
            m=uv-vec2(.529-.04*sweep,.711-.087*sweep);
            m.y/=-.731;
            m=rot(m*ASP,.243-.112*sweep)/ASP;
            m/=(revision>2.?1.957:1.136)+.25*sweep;
        }
        vec2 c=m+vec2(.459,.366)+offset*vec2(1.4,1.77);
        vec4 face=texture(mirror,c);
        vec3 pigment=face.rgb*vec3(.52,.67,1.06);
        float mask=S(.65,.212,length(m*ASP))*S(-.325,-.23,m.y)*S(.411,.317,m.y);
        float amount=glimpse*mask*(.66+.21*z1);
        if(revision>1.){
            pigment=face.rgb*vec3(.71,.718,.967);
            amount=glimpse*mask*(.81+.14*z1)*S(.005,.21,y);
        }
        water=mix(water,water*(1.-face.a*.74)+pigment,amount);
    }
    float base=uv.y-center.y;
    vec2 loc=vec2(uv.x,2.*center.y-uv.y)+offset;
    vec4 shoe=texture(boots,loc);
    vec3 ink=shoe.rgb*vec3(.36,.44,.67);
    water=mix(water,water*(1.-.74*shoe.a)+ink,
              S(-.003,.011,base)*S(.45,.052,base)*(.75+.21*z1));
    float grazing=pow(.53+.47*cos(a+.17),3.);
    float spray=(.46+.44*tide+.51*grazing)*(.37+.63*S(.03,.18,y));
    if(revision>1.)spray*=.62+.77*z2+.16*sin(a*29.+age*.18);
    water*=1.-.44*wave.z;
    water+=starlight*.16*wave.y;
    water+=silvery*wave.x*spray;
    water+=vec3(.46,.27,1.15)*.09*bell((d-radius)/.2)*value;
    float spark=star(meter*.48,(revision>1.?.164:.23)*S(5.,0.,age));
    water+=silvery*(.14*bell(d/.28)+spark+.23*bell(p.y/.0013)*bell(p.x/.293))*S(-2.,1.,age)*S(8.,1.,age);
    vec3 col=texture(sky,vec2(uv.x,.79+height*.7)).rgb;
    col=mix(col,water,S(-.002,.002,height));
    col+=starlight*exp(-abs(height)*73.)*(.047+.061*longglow);
    col+=starlight*bell(height/.001)*.35;
    vec2 u=(uv-toe)*ASP;
    col+=silvery*.24*bell(length(u)/.16)*S(-3.,1.,age)*S(10.,1.,age);
    // An attached droplet descends and causes a smaller ring, eight frames after the first.
    float drop=S(3.,9.,age);
    vec2 bead=(uv-mix(toe,center,vec2(sqrt(drop),drop*drop)))*ASP;
    vec2 k=bead*vec2(1.,.52+.25*drop);
    float ell=length(k);
    if(surfaced<.5)col+=starlight*(.84*S(.006,.003,ell)+.28*bell(ell/.017))*S(1.,4.,age)*S(10.,8.,age);
    color=vec4(col,1.);
}
