#version 330
#include "common.glsl"
uniform sampler2D paint;
uniform float time, strength;
uniform vec4 spin;  // optical axis.xy, angular, radial field
uniform vec4 wind;  // flow of secondary locks, arm and waist
const vec2 field=vec2(1024.,576.);
void main(){
    vec2 pos=uv*field;
    vec2 a=pos-spin.xy;
    vec4 orig=texture(paint,uv);
    // Each layer has its own direction. No accumulation from old exposures.
    vec2 delta=vec2(a.y,-a.x)*spin.z+a*spin.w;
    float ends=S(90.,340.,length(a));
    if(time<67.){
        float arm=S(220.,660.,pos.x)*S(161.,330.,pos.y);
        delta+=mix(wind.xy,wind.zw,arm);
        ends=max(ends,.95*arm);
    }else if(time<95.){
        float dress=S(46.,238.,a.y);
        delta+=mix(wind.xy,wind.zw,dress);
    }else{
        float offset=pos.y-.43*pos.x;
        float right=S(544.,763.,pos.x);
        float hair=right*S(257.,343.,pos.y);
        float hand=S(51.,135.,abs(a.x))*bell((pos.y-218.)/118.);
        float turn=S(101.,109.,time);
        float follow=S(189.,400.,pos.y)*S(89.,350.,pos.x);
        delta+=wind.xy*mix(hair,follow,turn)+wind.zw*hand;
        ends=max(ends,sat(follow+hand*.91));
    }
    float n=length(delta);
    if(n<.17||strength<=.01){color=orig;return;}
    float spread=clamp(n/72.,0.,1.);
    delta*=strength*(.49+.51*ends)*(1.-.28*spread);
    vec4 sum=vec4(0.);
    float w=0.;
    for(int j=0;j<29;++j){
        float z=(float(j)-14.)/14.;
        float f=(1.-z*z);
        vec2 samplePoint=uv+delta*(z-.27)/field;
        vec4 v=texture(paint,samplePoint);
        sum+=v*f;
        w+=f;
    }
    color=mix(orig,sum/w,clamp(strength*(.18+.47*ends+.145*spread),0.,.84)*S(.1,4.,n));
}
