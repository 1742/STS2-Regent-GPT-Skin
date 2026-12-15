#version 330
#include "common.glsl"
uniform sampler2D underlay;
uniform sampler2D hand;
uniform sampler2D dawn;
uniform float local;
uniform vec2 seed;
uniform vec2 trail;
uniform vec2 eye;
uniform vec2 farEye;
uniform vec2 sizeEye;
uniform float bead;
uniform float flicker;
uniform float water;
uniform float paint;
uniform float depth;
uniform float pupilRoll;
uniform float twist;
uniform float sewn;
// A single suspended piece of the other sky. Its reflection turns with the palm.
vec3 lens(vec3 bg,vec2 q,float t,float m){
    float z=.022+(.011+.005*twist)*S(3.,13.,t)-.018*S(14.,17.,t);
    vec2 p=q/max(.004,z);
    p.y*=1.-.34*S(10.,4.,t)*(1.-sewn*S(7.,1.,t))-.16*S(14.,17.,t);
    float r=length(p);
    vec2 n=rot(p,.27-.063*t);
    vec2 st=vec2(.646,.428)+vec2(.244,-.295)*n*(1.-.46*r*r);
    vec3 film=texture(dawn,st).rgb;
    float sky=1.-S(-.36,.2,n.y+.24*n.x);
    vec3 base=vec3(.106,.076,.316)+vec3(.155,.26,.45)*S(-.61,.63,p.x);
    base=mix(base,film*vec3(1.11,1.01,.973),.23+.77*sky);
    base=mix(base,vec3(.272,.364,.88),S(.63,1.,r)*.84);
    base+=vec3(.918,.858,1.)*S(.84,.895,r)*(.43+.33*p.y);
    base+=vec3(.82,.794,1.)*(S(.259,.202,length((n+vec2(.448,.472))*vec2(.87,1.28)))+.893*S(.143,.084,length(n-vec2(.299,.542))));
    base+=vec3(.49,.52,1.)*S(.085,.012,abs(r-.736))*S(.021,-.584,n.x-.76*n.y);
    vec3 result=mix(bg,base,m*S(1.05,.96,r));
    return result;
}
float bit(vec2 pos,float side){
    vec2 p=rot((uv-pos)*ASP,pupilRoll)/sizeEye;
    p.x/=side;
    float r=length(p);
    float a=S(.96,.67,r);
    float v=.19*bell((p.y+.16*p.x-.09)/.11)+.26*bell((r-.71)/.153)*S(.15,.57,p.y);
    return a*(v+(.87-.18*twist)*bell(length((p+vec2(.346+.18*twist,.128+.075*twist))*vec2(1.,1.03))/.159)
        +.31*bell(length(p-vec2(.366,.252))/.1));
}
void main(){
    vec3 c=texture(underlay,uv).rgb;
    vec4 cel=texture(hand,uv);
    vec2 d=(uv-seed)*ASP;
    vec2 p=(uv-eye)*ASP;
    float r=length(d);
    vec3 blue=vec3(.637,.824,1.335);
    vec3 milk=vec3(1.,.873,.537);
    float light=S(4.,13.,local)*S(24.,17.,local);
    float l=lum(cel.rgb);
    // Reflected flecks move across the face before the gesture. A broken secondary
    // strip and a hard cel step catch the nose, while the far side remains blue.
    float edge=.008+.031*(l-.43);
    float x=p.y+.24*p.x+.068*sin(1.23*p.x)-.18*(seed.y-eye.y);
    float y=x+edge+.04*sin(.278*local+2.)+.002;
    float area=bell((p.x+.16)/.59)*bell(p.y/.25)+.73*bell(r/.34);
    float sheet=S(-.043,-.03,y)*S(.062,.051,y);
    float flash=.48*sheet+.37*bell(y/.15)+.23*bell((y-.082)/.008);
    float soft=.45*light+.36*S(5.,20.,local);
    vec3 shine=mix(blue,vec3(1.07,.953,.735),S(3.,15.,local));
    float level=(soft*.4+light*flash*area)*paint;
    vec3 ink=c*(1.-.085*soft)+vec3(.016,.012,.02)*soft;
    vec3 lit=cel.rgb*vec3(1.048,.928,.976);
    c=mix(c,mix(ink,lit,sat(.593*level)),cel.a);
    c+=shine*level*(.087-.037*twist)*cel.a;
    c*=1.-twist*light*cel.a*(1.-S(.245,.61,l))*.126;
    c+=shine*flicker*.161*bell(r/.225)*cel.a;
    c+=mix(blue,milk,.38+.45*light)*(.163+.832*light)*paint*
        (bit(eye,1.)+.76*bit(farEye,.733))*cel.a;
    if(bead>.0){
        vec3 photon=mix(blue,milk,.11+.72*S(9.,16.,local));
        vec2 h=(seed-trail)*ASP;
        float k=sat(-dot(d,h)/max(dot(h,h),.000001));
        float streak=bell(length(d+k*h)/(.0019+.0041*(1.-k)))*sq(1.-k);
        float flare=star(rot(d,.173-.013*local),(.023+.056*flicker)*(1.-.156*twist))*flicker;
        flare*=1.-twist*water*.92;
        float halo=(.33+.39*flicker)*bell(r/.059)+.27*bell(r/.13);
        float grazing=bell(d.y/.00142)*bell(d.x/.19);
        float fg=mix(1.,1.-cel.a,max(depth,.82*twist*S(10.,5.,local)));
        if(sewn>.5)fg=mix(fg,1.,S(7.,1.,local));
        halo*=1.-twist*.31;
        grazing*=1.-twist*water*.87;
        c=lens(c,d,local,fg*water*bead);
        c+=bead*photon*fg*(flare*1.32+halo*(1.-water*.76)+.264*grazing*flicker+.93*streak*(1.-.89*water));
        c+=bead*photon*.11*bell(r/.166);
    }
    color=vec4(c,1.);
}
