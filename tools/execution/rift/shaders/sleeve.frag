#version 330
#include "common.glsl"
uniform sampler2D cel,blade,holdout;
uniform vec2 center,hand;
uniform float mag,roll;
uniform int n;
void main(){
    vec2 q=rot((uv-center)*ASP,-roll)/mag/ASP+.5;
    vec2 p=q*vec2(1024.,576.);
    vec4 a=texture(cel,uv);
    vec4 b=texture(blade,uv);
    float cut=texture(holdout,q).r;
    vec3 silk=a.rgb/max(.0002,a.a);
    float skin=S(.59,.723,silk.g)*S(.125,.047,silk.b-silk.r)*S(.41,.274,silk.r-silk.b);
    float selected=S(42.,36.,length(p-hand));
    vec2 de=p-hand;
    // Leave the knuckles over the metal. The purple at the inked edge of the plate
    // is unpremultiplied separately, never a test against the colors behind her.
    float part=selected*skin;
    if(n>=6&&n<=13)part*=S(26.,24.,de.x)*S(.32,.238,silk.r-silk.b);
    if(n==4)part*=S(24.,22.,de.x)*S(-26.,-19.,de.x);
    if(n==2)part*=S(25.,21.,de.x)*S(-27.,-22.,de.x);
    if(n==13)part*=S(-26.,-23.,de.x);
    if(n==8||n==11)part*=S(22.,20.,de.x);
    if(n==26&&de.x< -21.)part*=S(20.,12.,de.y);
    if(n==26)part*=S(24.,21.,de.y);
    if(n==22)part*=S(-24.,-17.,de.y);
    if(n==24)part*=S(-27.,-21.,de.y);
    if(n==26)part*=S(34.,30.,de.x);
    a*=1.-cut*(1.-part);
    color=a+(1.-a.a)*b;
}
