#version 330
#include "common.glsl"
uniform sampler2D nightTex;
uniform sampler2D cloudTex;
uniform float age;           // frames since the cut
uniform float time;
uniform float angle;
uniform float shutter;
uniform float horizon;
uniform float turn;
uniform float zoom;
uniform float slope;
uniform float emphasis;
uniform float scenario;
uniform float flare;
uniform vec2 pole;
uniform vec2 fracture;
uniform vec2 shift;
uniform float crack;
uniform float opening;
uniform float heat;
uniform float last;

vec3 orbits(vec2 arc,float blur,float count,float seed,float power,float pix){
    // Each fixed star has an azimuth, a polar angle, a luminance and a shutter length.
    // Evaluate its shutter integral on the unit sphere. No horizontal wrapping seam.
    float r=arc.x*count;
    vec3 result=vec3(0.);
    float core=max(.00056,pix*.58);
    for(int i=-1;i<=1;i++){
        float id=floor(r)+float(i);
        vec3 b=h3(id+seed);
        vec3 k=h3(id+seed+83.246);
        float flux=.12+.88*pow(k.x,3.);
        float trail=.001+blur*(.21+.91*b.y);
        float aa=core/max(.035,sin(arc.x));
        float off=fract((arc.y-angle*(.89+.11*k.z))/TAU-b.x+.5)*TAU-PI;
        float dr=(r-id-.12-.76*b.z)/count;
        float w=core*(.58+.62*k.x);
        float feather=S(-trail-aa,-trail*.34,off)*S(aa*1.4,-aa*.4,off);
        float light=bell(dr/w)*feather;
        light+=.11*bell(dr/(3.5*w))*feather;
        light+=.76*bell(dr/(w*1.32))*bell(off/aa);
        vec3 hue=mix(vec3(.38,.55,1.),vec3(1.,.865,1.),k.y);
        if(k.y>.96)hue=vec3(1.,.77,.46);
        result+=power*flux*light*hue;
    }
    return result;
}

vec3 universe(vec2 uv0,vec2 plane,float shutter0){
    vec3 axis=normalize(vec3((pole-.5)*ASP,1.25));
    vec3 side=normalize(cross(vec3(0.,1.,0.),axis));
    vec3 up=cross(axis,side);
    vec3 view=normalize(vec3(plane,1.25));
    vec2 coordinates=vec2(dot(view,side),dot(view,up));
    float r=acos(clamp(dot(view,axis),-1.,1.));
    float a=atan(coordinates.y,coordinates.x);
    float pix=max(.0005, length(vec2(dFdx(r),dFdy(r))));
    pix=min(.00155,pix);
    float t=angle;
    float cloud=wisps(rot(coordinates,t*-.12)*vec2(2.8,4.3)+24.);
    float mass=bell((r-.42+.061*sin(4.*a-t*.22)+.16*(cloud-.53))/.255);
    float ink=S(.18,.77,cloud);
    float veil=mass*ink;
    float longarc=shutter0*(.67+.33*mass);
    vec3 nbg=texture(nightTex,clamp(vec2(.5,.5)+(uv0-.5)*vec2(.945,.975)+shift*.12,vec2(0.),vec2(1.))).rgb;
    vec3 blue=mix(vec3(.025,.013,.087),vec3(.09,.095,.31),S(.02,.35,r));
    vec3 col=nbg*.82+blue*(.45+.06*ink);
    col+=vec3(.18,.23,.42)*veil*(.36+shutter0);
    col+=vec3(.094,.034,.17)*cloud*cloud;
    vec2 arc=vec2(r,a);
    float visibility=S(.025,.22,r)*S(1.25,.58,r);
    vec3 trail=orbits(arc,longarc,371.,13.9,1.58,pix)+orbits(arc,longarc*.57,412.,345.2,1.,pix)+orbits(arc,longarc*1.1,256.,848.9,1.24,pix)+orbits(arc,longarc*.45,612.,1008.47,.54,pix);
    col+=trail*(.41+.53*mass+.34*ink)*(.2+.8*visibility)*emphasis;
    vec2 orbit=rot(coordinates,-t*.86);
    col+=(vec3(.63,.72,1.)*dotstars(orbit,55.,232.)+vec3(1.,.9,.86)*dotstars(orbit,18.,159.))*(1.-.74*sat(shutter0*1.8))*(.52+.51*ink);
    return col;
}

void main(){
    vec2 p=(uv-.5)*ASP;
    p=rot(p,-turn)/zoom+shift*ASP;
    vec2 u=p/ASP+.5;
    vec2 q=rot(p-(fracture-.5)*ASP,slope);
    float w=1./resolution.y;
    float x=q.x;
    float y=q.y;
    float side=y>0.?1.:-1.;
    float u0=clamp(x,-1.22,1.22);
    // A very fast initial division, then a curved, slowly peeling shell.
    float arc=sqrt(max(.004,1.-sq((u0-.16)/1.44)));
    float reach=S(-1.34,-1.05,x)*S(1.45,1.12,x);
    float bend=(.31*x+.95)*arc;
    float thickness=(.0057*crack+opening*.313*bend)*reach;
    float peel=crack*S(1.,48.,age);
    float c=opening*(.015-.041*x);
    float ry=y-c;
    float mark=wisps(vec2(x*6.8,side+time*.3))-.46;
    float h=thickness+(peel*.0037+.006*opening)*mark;
    float d=abs(ry)-h;
    float k=sign(ry);
    // Sideways dislocation followed by a bend near both lips, without moving the background horizon.
    float falloff=exp(-max(0.,d)*5.7);
    vec2 skyplane=q;
    skyplane.y=ry-k*max(0.,h)*(.88+.12*falloff);
    skyplane.x-=k*(crack*.014+opening*(.13+.057*mark))*falloff;
    skyplane.y+=k*.034*peel*falloff*sin(6.*x+.91*k-1.);
    skyplane=rot(skyplane,-slope)+(fracture-.5)*ASP;
    vec2 nt=vec2(u.x, .98*uv.y/max(.01,horizon));
    vec3 col=universe(nt,skyplane,shutter);
    col*=1.-.35*crack*falloff;
    col+=vec3(.075,.066,.22)*falloff*peel;
    // The opening exposes a separate distant world. It does not rotate with the shell.
    vec2 pane=(p-(fracture-.5)*ASP);
    vec2 distant=pane/ASP*vec2(.9,.87)+vec2(.51,.55-.046*opening);
    distant+=vec2(-.006*(age/24.),0.)*S(0.,50.,age);
    vec3 sun=texture(cloudTex,clamp(distant,.001,.999)).rgb;
    float source=sat(1.-length((distant-vec2(.622,.5))*ASP)*2.2);
    float ledge=(.021+.115*opening)*(.78+.37*mark+.24*k)*(1.-.36*x);
    ledge=min(max(.0003,h*.55),ledge);
    float inner=d+ledge;
    float frac=sat(-d/max(ledge,.0001));
    float t=age/24.;
    float gold=S(13.+abs(x-.05)*21.,25.+abs(x-.05)*23.,age);
    float light=heat*(.32+.68*gold);
    float run=.04*noise(vec2(x*35.,t))+.7*noise(vec2(x*2.5+t,k))+.26;
    float blade=bell((x-.075)/(.013+.16*opening))*.3;
    float cutdepth=S(-w,w,-d)*S(.0,.13,crack);
    vec3 voidColor=vec3(.004,.0015,.018);
    vec3 deep=mix(voidColor,sun,S(0.,1.,light));
    deep+=light*vec3(.68,.32,.065)*(.65*bell(inner/.02)+blade+source*.23);
    // Layered angled facets of the near shell, with alternating dark and illuminated faces.
    vec2 material=vec2(x*9.+.9*frac+side*.45,frac);
    float cut=fract(material.x);
    float face=hash(vec2(floor(material.x),k));
    float valley=step(cut,frac*.9);
    float bands=step(.32,frac)+step(.68,frac);
    vec3 stratum=mix(vec3(.115,.088,.204),vec3(.33,.27,.51),face*.45+valley*.24+bands*.16);
    stratum*=.51+.44*frac;
    stratum+=.55*vec3(1.,.45,.076)*sq(frac)*light*(.5+.79*face);
    stratum=mix(stratum,vec3(1.,.59,.16)*(.55+.55*run),heat*(.15+.58*frac));
    stratum+=vec3(1.,.78,.31)*light*bell((frac-.935)/.046);
    stratum*=.16+.84*S(10.,50.,age);
    vec3 cavity=mix(deep,stratum,S(-w,w,inner));
    col=mix(col,cavity,cutdepth);
    vec3 amber=vec3(1.,.51,.16);
    float rim=bell(d/(.00068+w*.51))+.13*bell(d/.0053);
    col+=crack*rim*mix(vec3(.22,.16,.49),vec3(1.,.82,.46),heat)*(.41+.54*run);
    col+=amber*bell(inner/(.002+.004*opening))*light*run*1.26;
    col+=vec3(.39,.19,.066)*light*exp(-abs(d)*9.)*(.53+.36*run);
    col+=vec3(.31,.08,.032)*light*exp(-abs(d)*25.);
    // Sheets of radiance spill beyond the cut, pulled back by the two projecting rims.
    float f=1.-exp(-max(d,0.)*19.);
    float beams=wisps(vec2((x-.25*ry)/(.92+ry*.65)*8.+time*.115,k*.921));
    col+=light*vec3(.72,.37,.21)*f*exp(-abs(d)*3.2)*pow(beams,2.)*(.8+.87*opening);
    col+=flare*vec3(1.,.91,.75)*bell(y/.016);
    col+=flare*vec3(.62,.65,1.)*.47*bell(y/.084);
    float fog= S(.7,.99,nt.y);
    col=mix(col,texture(nightTex,clamp(nt,vec2(0.),vec2(1.))).rgb*vec3(1.15,1.1,1.09)+light*vec3(.32,.16,.089)*(.4+.53*source),fog*(1.-.79*cutdepth));
    if(scenario>0.5){
        float ex=pow(abs(ry)/(h+.001),2.);
        vec3 diffused=mix(voidColor,vec3(1.1,.62,.21)*(1.-.75*ex)*(.62+.7*run),light);
        col=mix(col,diffused,cutdepth*.83);
        col+=light*amber*.44*exp(-abs(ry)*9.);
    }
    col+=last*vec3(1.3,1.25,1.)*(.3+1.8*bell(ry/.32));
    color=vec4(max(col,vec3(0.)),1.);
}
