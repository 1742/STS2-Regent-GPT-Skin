#version 330
#include "common.glsl"
uniform sampler2D D,F,G,L,B,R,H;
uniform sampler2D subject;
uniform sampler2D moving;
uniform float cel;
uniform float f;
uniform float take;
uniform float index;
uniform int mode;
#include "press.glsl"
#include "impression.glsl"
#include "downstroke.glsl"
#include "counterprint.glsl"
#include "printed_motion.glsl"
#include "afterimage.glsl"
#include "diptych.glsl"
#include "gouge.glsl"
#include "daybreak.glsl"
#include "accent.glsl"

void main(){
    vec2 p=(uv-.5)*ASP;
    px=1./resolution.y;
    vec3 print0=ink;
    if(f<4.)print0=irisPrint(p);
    else if(take>=17.&&f<12.)print0=accent(p);
    else if(take>=3.&&f<12.)print0=incise(p);
    else if(take>=3.&&f>=39.)print0=approach(p);
    else if(f<12.)print0=passage(p);
    else if(take>=7.&&index<18.)print0=undertone(p);
    else if(take>=7.&&index<24.)print0=crossingWave(p);
    else if(take>=9.&&index<33.)print0=diptych(p);
    else if(take>=14.&&index<41.)print0=daybreak(p);
    else if(f<16.)print0=touch(p);
    else print0=echo(p);
    print0=inked(print0,p);
    if(mode==1){color=stamp;return;}
    if(mode==0&&stamp.b>.0)print0=imprint(print0,stamp);
    color=vec4(print0,1.);
}
