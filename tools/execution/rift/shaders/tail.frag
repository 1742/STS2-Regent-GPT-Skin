#version 330
#include "common.glsl"
uniform sampler2D cel,blade;
uniform int n;
uniform vec2 center;
uniform float mag,roll;
void main(){
    vec2 p=(rot((uv-center)*ASP,-roll)/mag/ASP+.5)*vec2(1024.,576.);
    vec4 a=texture(cel,uv),b=texture(blade,uv);
    float y=n==14?262.:282.;
    float x=n==14?720.:700.;
    float u=dot(vec2(.441,.894),p-vec2(x,y));
    b*=S(-1.,.5,u);
    float h=S(-.4,1.4,u-1.08*pow(min(1.,abs(p.x-x)*.11),2.));
    vec4 softness=vec4(.398,.236,.618,1.)*b.a;
    if(b.b<b.r)softness=vec4(.937,.751,.497,1.)*b.a;
    if(b.r>.465&&b.b>b.r)softness=vec4(.893,.833,1.,1.)*b.a;
    b=mix(b,softness,.656);
    color=mix(a+b*(1.-a.a),b+a*(1.-b.a),h);
}
