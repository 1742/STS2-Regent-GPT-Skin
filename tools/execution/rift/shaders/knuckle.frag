#version 330
#include "common.glsl"
uniform sampler2D cel;
uniform vec2 center;
uniform float mag,roll;
uniform vec2 spot;
uniform float angle;
void main(){
    vec2 p=(rot((uv-center)*ASP,-roll)/mag/ASP+.5)*vec2(1024.,576.);
    vec4 a=texture(cel,uv);
    vec2 d=rot(p-spot,-angle);
    float focus=S(.94,.63,length(d/vec2(8.8,9.6)));
    float line=bell((d.x-.43*d.y*.034)/(1.04+max(.0,1.-mag)*.96))*S(4.8,1.41,abs(d.y+.42));
    float hole=S(.864,.628,a.g)*focus;
    vec3 palm=vec3(.978,.882,.851);
    vec3 crease=vec3(.672,.408,.423);
    vec3 ink=mix(palm,crease,.62*line);
    color=mix(a,vec4(ink,1.),hole);
}
