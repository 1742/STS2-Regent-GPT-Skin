#version 330
#include "common.glsl"
uniform sampler2D figure;
uniform float phase;
uniform vec2 eye;
uniform vec2 crest;
uniform float enamel0;
uniform float glaze;
uniform float portrait;
uniform float intensity;
#include "limning.glsl"

void main(){
    vec4 a=texture(figure,uv);
    vec3 f=a.rgb/max(.001,a.a);
    float l=lum(f);
    vec2 w=(uv-eye)*ASP;
    vec2 q=(uv-crest)*ASP;
    float cheek=bell(length((w+vec2(.079,-.031))*vec2(1.1,.881))/.237);
    float skin=S(.046,.132,f.r-f.g)*S(.543,.744,l)*S(.017,.094,f.r-f.b);
    float exposure=bell(length((uv-vec2(.426,.337))*ASP)/.56);
    float pick=0.,edge=0.;
    for(int i=0;i<8;i++){
        float theta=TAU*float(i)/8.;
        vec2 d=vec2(cos(theta),sin(theta));
        float at=texture(figure,uv+.00267*d/ASP).a;
        pick+=.125*texture(figure,uv+.0123*(d+vec2(-.91,-.43))/ASP).a;
        edge=max(edge,1.-at);
    }
    float lit=1.-pick;
    float squeeze=S(.27,.81,l);
    vec3 satin=vec3(.934,.948,1.029);
    vec3 light=vec3(1.062,1.034,1.);
    vec3 low=vec3(.043,.026,.086);
    vec3 ramp=max(low,mix(satin,light,squeeze)*((f-.46)*1.12+.439));
    ramp=mix(ramp,low, .36*S(.46,.08,l));
    vec3 head=mix(f*vec3(1.019,.987,.956),vec3(1.,.893,.754),.036);
    vec3 body=mix(ramp,head,.914*skin);
    body*=1.-.074*sq(uv.y)+.039*cheek;
    body+=exposure*vec3(.063,.027,.019);
    body+=vec3(1.,.685,.28)*lit*(.151+.436*exposure);
    body+=vec3(.171,.117,.034)*edge;
    body=over(body,vec3(.093,.048,.013)*bell(length(q)/.114));
    body=painted(body,f,a.a,w,q);
    float flick=pow(sat(.5+.5*cos(phase*2.-.153)),12.);
    body+=flick*.161*vec3(1.,.931,.674)*star(rot(q,-.264),.049);
    body=mix(f,body,intensity);
    color=vec4(a.a<.001?vec3(.0):body,a.a);
}
