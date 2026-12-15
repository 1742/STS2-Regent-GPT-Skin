#version 330
#include "common.glsl"
uniform sampler2D body;
uniform sampler2D fabric;
uniform sampler2D pose;
uniform vec4 lock;
uniform float coat;
uniform float aperture;
uniform float tape;
uniform float mag;

void main(){
    vec2 p=((uv-.5)/mag+.5)*vec2(1024.,576.);
    vec4 c=texture(body,uv);
    vec4 fold=texture(fabric,uv);
    vec4 reg=texture(pose,uv);
    // The shoulder is not re-positioned. The two takes join on the black sleeve.
    float distance=p.y-368.-.287*max(.0,p.x-847.);
    float seam=S(695.,719.,p.x)*S(-7.,6.,distance);
    seam*=S(723.,755.,p.x)+S(758.,719.,p.x)*S(413.,426.,p.y);
    c=mix(c,fold,coat*sat(seam));
    // Register eye glints, jaw and the center of the hand without touching the hairline or the sleeve.
    float cheek=S(1.,.74,length((p-vec2(758.,296.))/vec2(34.,27.)));
    float hand=S(1.,.8,length((p-vec2(670.,387.))/vec2(43.,32.)));
    float farEye=S(1.,.71,length((p-vec2(790.,220.))/vec2(13.,11.)));
    c=mix(c,reg,tape*max(cheek,max(hand,farEye)));
    // The hair behind the far lashes must not turn transparent at the brow's sweep.
    if(length(p-vec2(663.,272.))<18.){
        float gap=S(17.,12.,length((p-vec2(663.,272.))*vec2(1.32,.71)));
        vec4 raised=vec4(.559,.493,.662,1.);
        float leak=1.-S(.61,.93,c.a);
        c=mix(c,raised,gap*leak);
        c+=raised*(1.-c.a)*gap;
    }
    // Thin shadow on the lock, seen through the four-point cutout.
    vec2 h=p-vec2(506.5,434.5);
    vec2 z=rot(h,.284);
    float d=abs(z.x)+abs(z.y)*1.041;
    if(d<24.&&aperture>0.){
        float aa=clamp(.56*length(fwidth(p)),.39,.838);
        float mask=S(23.,20.,d);
        float y=h.y-h.x*lock.w-h.x*h.x*.0026;
        float cover=S(lock.x-aa,lock.x+aa,y)*S(lock.y+aa,lock.y-aa,y);
        float shade=S(lock.z-aa,lock.z+aa,y);
        vec3 hair=mix(vec3(.831,.781,.882),vec3(.607,.537,.711),shade);
        hair*=mix(vec3(.704,.639,.871),vec3(.846,.801,.902),S(12.,-.0,d));
        c+=mask*vec4(hair,1.)*cover*(1.-c.a);
    }
    color=c;
}
