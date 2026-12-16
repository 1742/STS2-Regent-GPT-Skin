#version 330
#include "common.glsl"
uniform sampler2D foil,field,night;
uniform float j,t;
uniform int mode;
void main(){
    vec2 d=(uv-vec2(.274,.456))*ASP;
    vec3 dest=texture(night,uv).rgb;
    vec4 f=texture(field,uv);
    float power=bell((j-5.)/1.78);
    vec3 ice=vec3(.66,.72,1.);
    vec3 c;
    if(mode==0){
        vec2 q=vec2(.274,.456)+(f.xy-vec2(.274,.456))/(1.+.23*S(1.,14.,j));
        vec2 split=.009*(q-vec2(.274,.456))*power;
        c=vec3(texture(foil,q+split).r,texture(foil,q).g,texture(foil,q-split).b);
        c=mix(dest,c,f.b*S(18.,12.,j));
        c+=ice*f.a*.63*S(18.,13.,j);
    }else{
        vec2 v=rot(d,.273);
        float slip=S(6.,16.,j);
        vec2 q=uv-rot(vec2(.27*slip,.34*slip*sign(v.y)), -.273)/ASP;
        float rim=abs(v.y)-slip*(.89+.31*v.x);
        c=mix(dest,texture(foil,q).rgb,S(-.009,.009,rim+.023-.024*slip)*S(-.016,.0,q.x)*S(1.016,1.,q.x));
        c+=vec3(1.,.57,.13)*bell(rim/.019)*S(6.,8.,j)*S(16.,12.,j);
        ice=vec3(1.,.685,.30);
    }
    vec2 flare=d-vec2(.016,.088)*S(5.,10.,j);
    float dist=length(flare);
    c+=ice*power*(.89*star(flare,.33)+.204*bell(dist/.39)+.34*bell(flare.y/.003));
    color=vec4(mix(c,dest,S(16.,18.,j)),1.);
}
