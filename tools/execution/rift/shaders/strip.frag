#version 330
#include "common.glsl"
uniform sampler2D cel;
uniform vec2 center;
uniform float mag,roll,wing;
uniform int drawing;
void main(){
    vec2 v=(rot((uv-center)*ASP,-roll)/mag/ASP+.5)*vec2(1024.,576.);
    vec4 a=texture(cel,uv);
    float x=v.x,y=v.y;
    if(drawing>=18 && x<466.&&y>270.){
        // Negative plate for an unwanted green VAE afterimage.
        if(y>340.&&x<290.&&drawing<=19)a=vec4(0.);
        if(drawing>=20&&x<390.&&y<465.)a=vec4(0.);
        if(drawing>=20&&x<466.&&a.r<.95*a.g && a.g>a.b*.91)a=vec4(0.);
    }
    color=a;
}
