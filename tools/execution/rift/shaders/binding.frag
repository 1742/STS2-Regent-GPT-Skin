#version 330
#include "common.glsl"
uniform sampler2D spliced;
uniform sampler2D body;
uniform sampler2D fabric;
uniform sampler2D key;
uniform float mag;
uniform float patch;

void main(){
    vec4 a=texture(spliced,uv);
    vec4 b=texture(body,uv);
    vec4 c=texture(fabric,uv);
    float m=texture(key,uv).r;
    vec2 p=((uv-.5)/mag+.5)*vec2(1024.,576.);
    float room=S(818.,879.,p.x)*S(343.,364.,p.y);
    float replace=texture(key,uv).g;
    vec4 under=mix(b,vec4(.574,.5,.677,1.),replace);
    float fill=S(536.,559.,p.y-.78*(p.x-985.));
    m=max(m,fill);
    color=mix(a,mix(under,c,m),room*patch);
}
