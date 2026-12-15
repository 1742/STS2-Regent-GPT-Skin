#version 330
#include "common.glsl"
uniform float dim;
uniform sampler2D figure;
void main(){
    vec4 a=texture(figure,uv);
    vec3 bg=mix(vec3(.488,.456,.579),vec3(.095,.071,.149),dim);
    color=vec4(mix(bg,a.rgb,a.a),1.);
}
