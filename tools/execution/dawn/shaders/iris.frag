#version 330
#include "common.glsl"
uniform sampler2D actor;
uniform sampler2D raw;
uniform float cleanIris;
uniform float tear;
uniform sampler2D sky;
uniform vec2 pupil;
uniform vec2 axes;
uniform float clock;
uniform float power;
uniform float closed;
uniform float bias;
#include "foretell.glsl"
void main(){
    vec2 delta=(uv-pupil)*ASP;
    vec2 p=rot(delta,bias)/axes;
    float r=length(p);
    vec3 c=texture(actor,uv).rgb;
    float l=lum(c);
    float a=S(1.,.98,r)*S(.265,.338,l)*S(.877,.787,l)*S(-.025,.106,c.b-c.r);
    vec3 pigment=texture(raw,uv).rgb;
    float irisGate=S(.068,-.006,pigment.r-pigment.b)*S(.919,.872,pigment.r)*S(.28,.46,pigment.r);
    float mask=power*a*mix(1.,irisGate,cleanIris);
    vec2 lens=p*(.971-.25*sq(r));
    vec2 reflected=rot(lens,.36+.103*clock);
    vec3 vault=texture(sky,vec2(.603,.595)+reflected*vec2(.402,.5)).rgb;
    vec3 glow=vec3(.45,.635,1.);
    vec3 iris=c*vec3(.53,.61,.755)*mix(.8,1.13,S(-.46,.86,p.y));
    iris+=vault*vec3(.61,.65,.72)+glow*.22*bell((r-.879)/.083);
    iris+=vec3(.65,.52,.957)*bell((r-.742)/.066)*S(.4,.89,p.y)*.47;
    float phase=S(1.,15.,clock);
    if(oracle>0.)iris=doubled(p,r,phase,c,vault,iris);
    c=mix(c,iris,mask);
    float white=tear*S(.68,.8,p.x+.18)*S(.98,.859,r)*S(.88,.952,pigment.r)*S(.90,.961,pigment.g+.03);
    c+=white*vec3(.23,.25,.203)*power;
    vec2 pos=rot(p,1.3*phase-.25);
    float s=pow(sat(sin(PI*phase)),2.);
    float strip=bell((p.y+.126-p.x*.31-.071*sin(1.61*p.x))/.026);
    float lines=strip*S(.42,1.,s);
    float warm=S(6.,13.,clock)*S(19.,14.,clock);
    vec2 starSpot=vec2(.485-.185*phase,-.018+.186*phase);
    float sparkle=star(rot(p-starSpot,.33-.36*phase),.137+(.154-.039*oracle)*warm);
    float r2=bell(length(p+vec2(.42,-.07))/.065)+.23*bell(length(p+vec2(.67,-.01))/.112);
    float glass=mix(1.,S(.039,-.008,pigment.r-pigment.b)*S(.224,.393,pigment.r),cleanIris);
    c+=power*(vec3(1.14,.853,.538)*(.468*lines+sparkle*1.25+.19*bell((p.y-.109)/.019)*warm)+glow*.42*r2)*S(1.05,.7,r)*glass;
    c+=power*warm*vec3(1.,.747,.53)*(.14*bell(p.y/.44)+.109*bell(p.y/.013))*bell(p.x/1.24);
    color=vec4(c,1.);
}
