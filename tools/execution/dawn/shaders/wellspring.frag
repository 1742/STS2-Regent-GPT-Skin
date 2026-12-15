#version 330
#include "common.glsl"
uniform sampler2D china;
uniform sampler2D actor;
uniform vec2 sun;
uniform float age;
uniform float horizon;
uniform float style;
uniform float shore;
uniform vec2 crown;

vec3 champagne=vec3(1.15,.886,.419);
vec3 thread=vec3(1.03,.571,.198);
vec3 indigo=vec3(.071,.038,.142);
#include "crest.glsl"
#include "runup.glsl"
#include "deluge.glsl"

float cusp(vec2 uv, vec2 scale){
    vec2 p=abs(uv)/scale;
    return sqrt(p.x)+sqrt(p.y);
}
float plume(vec2 p,float progress,float seed,out float height,out float sprays){
    float side=sign(p.x);
    float t=progress;
    float x=abs(p.x);
    float u=x/(.007+.161*t);
    float b=sin((u*.28+t+side*.16+seed)*8.)*.122;
    float y=.5+.48*cos(u*2.93-.18+side*.25+b);
    float base=.31*exp(-u*2.71)+.67*bell((u-.58-.095*side-b)/.31);
    float n=noise(vec2(56.*u+side,seed+t*.77));
    float arc=base+.43*bell((u-1.-b)/.18)+.29*bell((u-1.41+b)/.095);
    arc+=.19*bell((u-1.86-b)/.077)+.16*bell((u-.29+b)/.04);
    float crest=arc*t*(.101+.113*t)*(.88+.24*y);
    float flute=pow(noise(vec2(u*32.+b,6.98+seed+side)),3.);
    float rag=(.1+.274*flute+.221*n);
    float w=.0015+.023*t*base;
    float lip=crest*(.80+rag)+.019*t*flute*bell(u/1.51);
    float h=-p.y;
    float cap=lip-h;
    height=lip;
    float face=S(-.0014,.0014,cap)*S(.0,.005,h);
    float shell=bell(cap/(w*.32+.001));
    float bevel=bell(cap/(w+.001))*.25;
    float strand=bell((cap-.31*lip)/.0013)*t;
    sprays=(bell((cap+.012*t)/.00145)+.43*bell((cap+.023*t)/.0011))*step(.038,lip);
    sprays+=bell((cap+.01+flute*.016)/.0028)*step(.47,n)*S(.021,.058,lip);
    return S(2.8,1.43,u)*(.52*shell+bevel+face*(.21+.47*flute+.27*strand));
}
void main(){
    vec2 q=(uv-sun)*ASP;
    vec2 p=(uv-vec2(sun.x,horizon))*ASP;
    float rise=S(74.,96.,age);
    float leak=S(86.,98.,age);
    float jet=S(88.,101.,age);
    float meet=S(95.,101.,age);
    if(style>2.)meet=S(96.,102.,age);
    float settle=S(100.,105.,age);
    float water=p.y;
    float x=p.x;
    float d=length(p*vec2(1.,5.4));
    float phi=atan(p.y*5.4,p.x);
    float radius=.041+.52*S(75.,101.,age);
    float ripple=(.0013+radius*.017)*(sin(7.*phi+age*.24)+.49*sin(19.*phi-age*.038));
    float arc=d-radius-ripple;
    float wave=rise*bell(arc/.062);
    float twin=rise*bell((arc+.097)/.027);
    float outer=rise*(bell(arc/.008)+.39*bell((arc-.048)/.006));
    float h=sin(phi*12.+age*.15)*sin(phi*4.+age*.31);
    float reflection=step(.0,water);
    vec2 warp=vec2(.006,.022)*(wave*sin(arc*72.)+twin*sin((arc+.097)*83.))*reflection;
    vec2 reflectUV=uv+warp;
    float r=length(q);
    float focus=S(.008,.167,r)*S(.85,.38,r);
    vec2 lens=reflectUV-q/ASP*focus*.041*sin(age*.27+.6)*leak;
    vec3 bg=texture(china,lens).rgb;

    // Reflection of the levitating figure slides away from her as she rises.
    vec2 xy=(uv-crown)*ASP;
    vec2 mirror=vec2(uv.x,2.*shore-uv.y);
    vec2 current=vec2(.005,.014)*(noise(vec2(uv.x*27.,uv.y*146.+age*.06))-.5);
    vec4 silhouette=texture(actor,mirror+current+warp);
    float shadow=S(.168,.038,abs(xy.x))*S(shore,shore+.024,uv.y)*S(.26,.036,uv.y-shore);
    bg=mix(bg,bg*(1.-.62*silhouette.a)+silhouette.rgb*.194,
           shadow*(1.-.73*jet)*S(45.,65.,age));
    bg*=1.-wave*(.26+.11*h)*reflection;
    bg+=champagne*(outer*(.71+.57*h)+twin*.34)*reflection;
    bg+=thread*.321*wave*reflection;
    if(age<73.){color=vec4(bg,1.);return;}

    // Two sources come towards each other. Keep a thin, dark boundary before they meet.
    float hover=horizon-sun.y;
    float fromSky=(q.y+sat(jet)*.14);
    float fromWater=-p.y;
    float ceiling=hover*(.06+.7*S(81.,100.,age));
    float floorH=hover*(.13+.58*rise);
    float near=leak*S(.0,.081,fromSky)*S(ceiling+.027,ceiling-.029,q.y);
    float far=rise*S(-.07,.02,fromWater)*S(floorH+.032,floorH-.021,fromWater);
    float align=bell(x/(.0014+.0026*meet))*(near+far);
    float flicker=.35+.65*noise(vec2(x*357.,q.y*1.2+age*.14));
    float rays=pow(noise(vec2(x*98.,age*.071)),4.);
    float ray=bell(x/(.021+.057*leak))*flicker;
    vec3 gold=vec3(1.164,.712,.268);
    float hood=S(-.076,.036,fromWater);
    bg=mix(bg,bg*vec3(.923,.758,.67),rise*bell(x/.13)*hood);
    bg+=gold*(.42*ray+.11*rays)*bell(x/.21)*(near+far);
    float dist=length(p*vec2(1.,1.52));
    bg+=gold*.49*bell(dist/.136)*rise;
    bg+=champagne*(style>2.?.23:.57)*rise*star(p*vec2(1.,.76),rise*.104);
    float height,spray,high1,spray1;
    float s=plume(p,rise,2.4,height,spray);
    float z=plume(p*vec2(1.28,1.4),S(80.,97.,age),11.7,high1,spray1);
    float surface=rise*(s+.83*z+.74*spray+.62*spray1);
    float base=S(.29,.061,abs(p.x))*(.038+.025*h);
    float body=S(.0,.02,-p.y)*S(height,height-.028,-p.y)*rise;
    if(style>2.){
        vec4 v1=fan(p,S(76.,98.,age),1.13,3.41);
        vec4 v2=fan(p*vec2(1.36,1.1),S(81.,97.,age),1.,1.783);
        vec4 v3=fan(p*vec2(.961,1.44),S(88.,103.,age),.76,.43);
        vec4 foam=.95*v1+.751*v2+.94*v3;
        body=.31*body*(1.-jet)+foam.z;
        surface=.19*(1.-jet)*surface+.159*foam.x+.78*foam.y+.32*foam.w;
        bg=mix(bg,vec3(1.,.854,.444),sat(foam.x*.81));
        bg+=champagne*drops(p);
    }
    bg=mix(bg,bg*vec3(.691,.394,.677)+indigo*.412,body*.73);
    bg+=thread*surface;
    bg+=champagne*(surface*.47+.66*align);
    float bottom=S(-.11,.06,water);
    float field=(far+near)*.64+meet*.71;
    float aw=abs(x);
    float knife=bell(x/(.003+.113*meet));
    float border=S(.4,.73,abs(q.y)*4.);
    float lateral=bell(p.y/.0018)*bell(x/.55)*leak;
    bg+=champagne*(lateral+.68*knife*field);
    bg+=gold*.38*meet*bell(length(p*vec2(.86,.52))/.19);
    bg+=gold*.41*meet*bell(length(q)/.181);
    if(surge>0.)bg=surf(bg,p,q,age,surge);
    if(jets>.5)bg=deluge(bg,p,q,age);
    if(style>1.){
        // A small negative star is visible through the golden eye before the cut to ink.
        float height=.001+.27*rise+.36*meet;
        vec2 a=vec2(x,q.y-hover*.459);
        if(style>2.){
            a.x+=.009*S(98.,104.,age);
            a.y-=.106*S(99.,104.,age);
            height=.006+.112*rise+.299*meet;
        }
        float l=cusp(a,vec2(.034+.093*meet,height));
        float glint=leak*rise;
        float pupil=S(91.,97.,age)*S(104.,100.,age);
        if(style>2.)pupil=S(96.,100.,age);
        float black=glint*S(1.026,.982,l)*pupil;
        float ring=glint*bell((l-1.085)/.036)*pupil;
        bg=mix(bg,indigo*.51,black);
        bg+=champagne*ring;
        bg+=champagne*rise*bell((l-1.19)/.117)*.16;
        bg+=gold*glint*star(a*vec2(.58,1.),.036)*pupil;
    }
    color=vec4(bg,1.);
}
