#version 330
#include "common.glsl"
uniform sampler2D cel, blade;
uniform vec2 center, pivot, axis;
uniform float mag,roll,rangePx;
uniform int drawing, behind;

void main(){
    vec2 p=(rot((uv-center)*ASP,-roll)/mag/ASP+.5)*vec2(1024.,576.);
    vec4 a=texture(cel,uv);
    vec2 u=p-pivot;
    float s=dot(axis,u);
    float f=S(-rangePx-1.,-rangePx+1.,s);
    float gate=S(pivot.x-48.,pivot.x-37.,p.x);
    if(drawing<7 && p.x>pivot.x-24.)gate=1.;
    float cut=max(S(pivot.x-4.,pivot.x,p.x),gate*f);
    if(drawing>=6){
        // Shaded hand beats keep the edges of cuff and pommel.
        cut=max(cut,S(pivot.x-53.,pivot.x-47.,p.x)*S(44.,58.,abs(u.y)));
        if(p.x>pivot.x-122.&&p.x<pivot.x-23. && abs(u.y)>46. && a.b>a.r && a.a<.86)a*=S(.46,.91,a.a);
        if(p.x>pivot.x-117.&&p.y<pivot.y-64. && a.b>a.r && a.a<.99)a=vec4(0.);
    }
    a*=1.-cut;
    vec4 b=texture(blade,uv);
    color=behind==0 ? b+(1.-b.a)*a : a+(1.-a.a)*b;
}
