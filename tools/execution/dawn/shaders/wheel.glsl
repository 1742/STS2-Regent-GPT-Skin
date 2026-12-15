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
uniform float spiral;
uniform float sail;
uniform float opal;
uniform float day;
uniform float swell;
uniform float speed;
#include "streamers.glsl"
#include "watershed.glsl"

vec3 orbits(vec2 arc,float blur,float count,float seed,float power,float pix){
    // Each fixed star has an azimuth, a polar angle, a luminance and a shutter length.
    // Evaluate its shutter integral on the unit sphere. No horizontal wrapping seam.
    float r=arc.x*count;
    vec3 result=vec3(0.);
    float core=max(.00045,pix*.48);
    for(int i=-1;i<=1;i++){
        float id=floor(r)+float(i);
        vec3 b=h3(id+seed);
        vec3 k=h3(id+seed+83.246);
        float flux=.128+.88*pow(k.x,3.);
        float trail=.001+blur*(.21+.91*b.y);
        float aa=core/max(.035,sin(arc.x));
        float off=fract((arc.y-angle*(.925+.15*k.z))/TAU-b.x+.5)*TAU-PI;
        float dr=(r-id-.12-.76*b.z)/count;
        // Stars at four depths stream into the turning pole with subtly different pitches.
        dr+=off*spiral*(.0019+.0012*k.y)/count;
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
    float r=asin(clamp(length(coordinates),0.,.99996));
    float a=atan(coordinates.y,coordinates.x);
    float disk=angle-a-r*2.4;
    float glow=S(.008,.105,r)*S(.97,.57,r);
    float sheet=(.116*cos(disk+.75)+.036*cos(2.*disk-1.8)+.014*cos(disk*3.+.9));
    r*=1.+spiral*glow*sheet;
    a+=.48*spiral*log(.085+r);
    float wind=swell*S(-9.,12.,age);
    float drift=.159*wind*sin(.914*age*.035+1.6*angle);
    float arm=angle-a-5.15*r;
    r+=wind*(.011*sin(2.*arm-.84)+.022*sin(arm+1.96))*S(.044,.43,r);
    a+=wind*(.902*sin(arm-1.1)+.21*sin(2.*arm))*S(.031,.28,r)*S(.77,.53,r);
    float pix=max(.00041, length(vec2(dFdx(r),dFdy(r))));
    pix=min(.0016,pix);
    float t=angle;
    float cloud=wisps(rot(coordinates,t*-.12)*vec2(2.8,4.3)+24.);
    float bridge=bell((r-.278+.075*sin(2.*disk)+.10*(cloud-.53))/.123);
    float vortex=bell((r-.18+.09*cos(disk*2.))/.083)*S(.041,.135,r);
    float mass=clamp(.84*bell((r-.392+.061*sin(3.*a-t*.57)+.13*(cloud-.53))/.232)+.39*bridge,0.,1.12);
    float ink=S(.18,.77,cloud);
    float veil=mass*ink;
    float longarc=shutter0*(.77+.26*mass);
    vec3 nbg=texture(nightTex,clamp(vec2(.5,.5)+(uv0-.5)*vec2(.945,.975)+shift*.12,vec2(0.),vec2(1.))).rgb;
    vec3 blue=mix(vec3(.025,.013,.087),vec3(.09,.095,.31),S(.02,.35,r));
    vec3 col=nbg*.725+blue*(.4+.06*ink);
    col+=vec3(.125,.142,.3)*veil*(.36+shutter0);
    col+=vec3(.087,.105,.238)*vortex*(.31+.75*ink)*shutter0;
    col+=vec3(.066,.15,.17)*bridge*shutter0*ink;
    col+=vec3(.094,.034,.17)*cloud*cloud;
    vec2 arc=vec2(r,a);
    float visibility=S(.014,.14,r)*S(1.25,.58,r);
    vec3 trail=orbits(arc,longarc,371.,13.9,1.58,pix)+orbits(arc,longarc*.57,412.,345.2,1.,pix)+orbits(arc,longarc*1.1,256.,848.9,1.24,pix)+orbits(arc,longarc*.45,612.,1008.47,.54,pix);
    trail+=orbits(arc,longarc*.75,488.,138.9,1.1,pix)*mass;
    trail+=orbits(arc,longarc*.32,558.,445.2,1.,pix)*bridge;
    trail+=orbits(arc,longarc*.46,359.,2848.9,1.47,pix)*vortex;
    col+=trail*(.36+.65*mass+.28*ink)*(.24+.79*visibility)*emphasis;
    if(day>0.){
        float ribbon=day*S(-5.,16.,age);
        vec3 cluster=orbits(arc,1.25*longarc,241.,318.15,1.,pix*1.48);
        cluster+=orbits(arc,.92*longarc,550.,58.168,.74,pix*1.75);
        float wake=bell((r-.272+.059*cos((tempest>.0?2.:2.4)*a-angle-.13))/.09);
        col*=1.-.107*ribbon;
        col+=(.25+1.11*wake)*cluster*ribbon*visibility;
        col+=ribbon*wake*vec3(.047,.067,.162)*(.34+ink*.61);
    }
    // Parallel very fine streams are resolved as light, avoiding a moire at the lip.
    float dust=noise(vec2(r*422.,17.));
    col+=vec3(.118,.161,.31)*dust*mass*mass*shutter0*emphasis*(.3+.7*ink);
    col+=vec3(.235,.057,.179)*bell((r-.56)/.18)*ink*ink;
    vec2 orbit=rot(coordinates,-t*.86);
    if(swell>.0){
        float group=bell((r-.267-.067*sin(arm*(tempest>.0?2.:1.51)))/.087)+.61*bell((r-.462-.056*cos(2.*arm))/.132);
        float rotation=angle+.032*age;
        float u=sin(arm+.5*angle);
        vec2 locus=vec2(r,a-.87*log(r+.086)-rotation);
        vec3 fine=orbits(locus,longarc*.74,352.,630.8,1.32,pix*1.07);
        vec3 micro=orbits(locus,longarc*.39,528.,182.1,1.47,pix);
        vec3 broad=orbits(vec2(r,a+rotation*.07),longarc*1.64,98.,54.,.87,pix*1.54);
        float cloudField=pow(.5+.5*u,2.);
        float wake=visibility*(.17+group)*(.56+.67*ink);
        col*=1.-wind*(.239+.216*cloudField);
        col+=swell*wake*(.13+.75*wind)*(fine+.58*micro);
        col+=swell*broad*(.096+.51*wind)*visibility*(.34+group);
        col+=wind*(.1*group+.16*ink)*vec3(.126,.116,.318);
        col+=wind*(.13*group)*vec3(.316,.137,.423)*bell((r-.4)/.101);
    }
    col+=(vec3(.63,.72,1.)*dotstars(orbit,55.,232.)+vec3(1.,.9,.86)*dotstars(orbit,18.,159.))*(1.-.74*sat(shutter0*1.8))*(.52+.51*ink);
    if(tempest>.0)col=river(col,coordinates,r,a,shutter0,ink,pix);
    if(tempest>=4.)col=estuary(col,coordinates,shutter0,a);
    return col;
}
