#version 330
#include "common.glsl"
#include "../../rift/shaders/carousel.glsl"
#include "../../rift/shaders/gravity.glsl"

uniform int debug;
void main(){
    Gap g=sheets(uv);
    vec2 d=curvature(g);
    vec2 p=(uv-.5)*ASP;
    float aa=.89/resolution.y;
    float A=S(aa,-aa,g.dark);
    float B=S(aa,-aa,g.inner)*S(.0,.0013,bRadius);
    if(debug==1||debug==2)d=vec2(0.);
    vec3 night=nightDisk(uv+d)*nightStrength*(1.-.307*dot(p,p));
    vec3 field=mix(night,vec3(.004,.002,.013),A);
    if(debug!=2&&debug!=4)field=mix(field,helios(g),B);
    if(debug==3)field=vec3(A-B,B,.125+.672*B);
    if(debug==1)field=night;
    if(debug==5)field=vec3(.52+d.x*4.,.53+d.y*3.,A);
    if(debug==6)field=vec3(A,B,0.);
    color=vec4(softclip(field),1.);
}
