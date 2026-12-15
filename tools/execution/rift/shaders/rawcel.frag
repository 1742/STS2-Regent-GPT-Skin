#version 330
#include "common.glsl"
uniform sampler2D actor;
void main(){
    vec4 a=texture(actor,uv);
    vec3 gray=mix(vec3(.263,.254,.339),vec3(.472,.47,.567),1.-dot(uv-.5,uv-.5)*1.5);
    color=vec4(mix(gray,a.rgb,a.a),1.);
}
