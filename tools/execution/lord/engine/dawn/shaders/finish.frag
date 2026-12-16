#version 330
#include "common.glsl"
uniform sampler2D source;
uniform float exposure;
uniform float amount;
uniform float vignette;
uniform float clock;
uniform float fringe;
uniform float bleach;
vec3 b(vec2 v){return texture(source,clamp(v,vec2(.0001),vec2(.9999))).rgb;}
void main(){
    vec2 p=uv-.5;
    vec2 o=p*dot(p,p)*fringe;
    vec3 col=vec3(b(uv+o).r,b(uv).g,b(uv-o).b);
    vec3 blur=vec3(0.);
    float m=0.;
    for(int i=0;i<28;i++){
        float t=(float(i)+.2)/28.;
        float a=float(i)*2.3999632;
        vec3 c=b(uv+vec2(sin(a),cos(a))*(.0015+.044*t*t)/ASP);
        float intensity=S(.58,1.07,lum(c));
        blur+=intensity*min(c,vec3(1.5))*(1.-.68*t);
        m+=1.-.68*t;
    }
    col=over(col,amount*blur/m);
    col*=exposure*(1.-vignette*dot(p,p));
    col=softclip(col);
    col=mix(col,vec3(1.,.985,.935),bleach);
    col+=(hash(floor(uv*resolution)+floor(clock)*.1)-.5)*.006;
    color=vec4(col,1.);
}
