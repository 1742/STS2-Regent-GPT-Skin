#version 330
#include "common.glsl"
uniform sampler2D action;
uniform sampler2D lid;
uniform float closure;
uniform float mag;
uniform float depth;
uniform vec3 filament;
uniform vec2 sweep;
uniform vec2 tip;
float box(vec2 xy,vec2 span) {
    vec2 r=abs(xy)/span;
    float v=length(r*r);
    return S(1.37,.689,v);
}
void main(){
    vec4 a=texture(action,uv);
    color=a;
    vec2 st=(uv-.5)/mag+.5;
    vec2 p=st*vec2(1024.,576.);
    vec2 local=rot(p-vec2(791.,215.5),.349);
    vec2 small=rot(p-vec2(699.,257.5),.217);
    float left=box(small,vec2(39.,24.5));
    float right=box(local,vec2(46.,24.));
    float ry=p.y+.368*(p.x-791.);
    // Stay inside the two loose locks, especially at the tip nearest her nose.
    right*=S(745.,753.,p.x)*S(197.,201.,ry)*S(242.,235.,ry);
    right*=S(843.,834.,p.x+.41*max(0.,p.y-201.));
    if(left+right<.003||closure<.01)return;
    vec3 shut=texture(lid,st).rgb;
    vec3 prev=a.rgb/max(.001,a.a);
    float w=max(left,right);
    vec3 exposed=shut*mix(vec3(1.),vec3(.98,.975,.984),S(.59,1.,shut.r));
    if(left>.0) {
        // Hold out both locks. The original far eyelid is behind the tip.
        vec3 skin=vec3(.99,.863,.876);
        float x=p.x,y=p.y;
        float under=S(697.,708.,x)*S(256.,250.3,y);
        if(closure<1.5)under*=S(253.4,249.6,y);
        exposed=mix(exposed,skin,under);
        float z=(y-240.)/11.;
        float x0=mix(sweep.x,sweep.y,z)-.143*(sweep.y-sweep.x)*z*(1.-z);
        float root=S(x0-3.,x0+.21,x)*S(262.,256.,y);
        float major=S(-.011,.041,prev.b-prev.r)*S(.62,.799,prev.r);
        float keep=root*S(.189,.129,prev.b-prev.g)*major;
        float hue=prev.b-prev.r;
        float contour=x-x0;
        float shade=bell((contour+1.57)/1.5)*root*S(259.,254.,y);
        exposed*=1.-shade*vec3(.041,.121,.108);
        w*=1.-keep;
        // The hair below her temple may be moving into the frame from the left.
        w*=S(662.,670.,x)*S(274.,266.,y-(x-670.)*.55);
        w*=S(733.,726.,x);
        w*=S(237.,241.,y+.22*(x-698.));
        // One narrow, tapered lock moves all the way across the pupil.
        float f=(y-240.)/6.;
        float channel=mix(filament.x,filament.y,f);
        float h=(y-246.)/(tip.y-246.);
        channel=mix(channel,tip.x,sat(h));
        float r=max(.03,.5*filament.z*(1.-(y-240.)/(tip.y-240.)));
        float strand=S(r+.52,r-.41,abs(x-channel))*S(tip.y+.1,tip.y-1.,y);
        float side=S(0.,r,x-channel);
        vec3 hair=mix(vec3(.804,.752,.89),vec3(.887,.836,.945),side);
        hair=mix(hair,vec3(.669,.585,.744),.53*S(r-1.,r,abs(x-channel)));
        exposed=mix(exposed,hair,strand*S(234.,240.,y));
        float sides=S(1.48,.61,abs(x-channel)/max(.5,r));
        w*=1.-sides*S(242.,235.,y);
    }
    color=vec4(mix(prev,exposed,sat(w*depth))*a.a,a.a);
}
