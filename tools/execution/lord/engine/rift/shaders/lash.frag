#version 330
#include "common.glsl"
uniform sampler2D plate;
uniform float at,openness,scaleUp;
uniform vec2 swing;
uniform int closing;
float iris(vec2 p,vec2 s){
    vec2 q=abs(p)/s;
    return sqrt(q.x)+sqrt(q.y);
}
void main(){
    float f=at;
    float stay=S(279.,284.,f)*S(294.,288.,f);
    vec2 origin=vec2(.584,.785);
    vec2 q=(uv-origin)*ASP;
    float r=length(q);
    vec2 d=q/max(.001,r);
    float onset=S(274.,277.,f);
    float hit=bell((f-277.31)/1.12);
    float release=onset*S(289.,277.,f);
    float rad=.036+1.321*pow(sat((f-276.)/9.17),1.67);
    float front=bell((r-rad)/.172);
    float back=bell((r-rad+.136)/.201);
    float force=(front-.287*back)*S(276.,278.,f)*S(288.,284.,f);
    vec2 p=(uv-.5)*ASP;
    vec2 st=rot(p*(1.-scaleUp),-.006*hit+.004*stay)+swing;
    st+=.012*force*d;
    st=.5+st/ASP;
    vec2 drift=-q/ASP*(.0073*force+.0058*hit);
    vec3 raw=texture(plate,st).rgb;
    vec3 near=raw;
    float e=sat(.61*force+.83*hit);
    if(e>.01){
        vec3 pull=vec3(0.);
        float norm=0.;
        for(int k=-3;k<=6;k++){
            float w=exp(-abs(float(k))*.35);
            pull+=w*texture(plate,st+drift*float(k)).rgb;
            norm+=w;
        }
        near=mix(near,pull/norm,e);
        vec3 flare=vec3(texture(plate,st+drift).r,near.g,texture(plate,st-drift).b);
        near=mix(near,flare,e*.345);
    }
    vec3 c=near;
    float l=lum(c);
    // A brief exposure roll. Preserve the inks of her profile in the white field.
    float shock=hit*.169+stay*.037;
    c+=vec3(1.,.831,.45)*shock*bell(r/.663);
    c*=mix(vec3(1.),vec3(1.067,.948,.91),.704*release);
    c*=1.-.086*back*stay;
    c+=vec3(1.,.794,.527)*force*.064;
    if(closing!=0&&at>284.){
        float phase=S(284.,290.,f);
        float close=S(288.,293.,f);
        vec2 center=vec2(.5837,.478+.094*phase+.043*close);
        vec2 size=vec2(.006+.124*phase-.015*close,.084+.288*phase+.041*close);
        vec2 local=(uv-center)*ASP;
        float M=iris(local,size);
        float mask=S(1.022,.974,M);
        float frame=bell((M-1.023)/.032);
        float appear=S(284.,288.,f);
        vec3 cream=vec3(1.19,.858,.339);
        if(closing==2){
            size.x*=1.21;
            size.y*=1.18;
            M=iris(local,size);
            mask=S(1.021,.978,M);
            frame=bell((M-1.052)/.017);
        }
        vec3 ink=vec3(.029,.015,.069);
        c=mix(c,ink,mask*appear);
        c+=cream*frame*appear;
        c+=cream*star(local*vec2(.593,1.),.032)*appear;
    }
    color=vec4(c,1.);
}
