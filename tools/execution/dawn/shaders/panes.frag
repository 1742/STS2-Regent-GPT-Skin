#version 330
#include "common.glsl"
uniform sampler2D field;
uniform sampler2D past;
uniform sampler2D current;
uniform vec2 tip;
uniform float live;
uniform float t;
void main(){
    vec4 frag=texture(field,uv);
    vec3 scene=texture(current,uv).rgb;
    vec3 forest=texture(past,frag.xy).rgb;
    vec2 u=(uv-tip)*ASP;
    float d=length(u);
    float cover=frag.z;
    float razor=S(-.3,2.,t)*S(8.,3.,t);
    float breath=S(.0,5.,t)*S(12.,5.,t);
    float flare=star(rot(u,-.124+t*.014),.076+.158*breath);
    vec3 moon=vec3(.718,.783,1.14);
    vec3 ray=moon*razor*(flare+.36*bell(d/.06)+.082*bell(d/.372));
    ray+=moon*breath*.39*exp(-abs(d-.285*max(0.,t-2.))*69.);
    ray+=vec3(.66,.71,.97)*S(4.,9.,t)*S(16.,10.,t)*cover*(.112+.086*frag.g);
    ray+=mix(vec3(.89,.83,1.),vec3(.483,.482,1.02),S(3.,12.,t))*frag.w;
    color=vec4(scene*(1.-cover)+ray+forest*cover*(1.-live),cover);
}
