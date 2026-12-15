#version 330
#include "common.glsl"
#include "../../rift/shaders/carousel.glsl"
void main(){
    vec2 p=(uv-.5)*ASP;
    color=vec4(softclip(nightDisk(uv)*(1.-.43*dot(p,p))),1.);
}
