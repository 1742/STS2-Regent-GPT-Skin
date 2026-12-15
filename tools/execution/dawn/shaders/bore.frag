#version 330
#include "common.glsl"
uniform vec2 mid,center,parallax;
uniform float mag,turn,radius,tick,proof;
uniform vec4 box;
uniform sampler2D actor,curves;
float depth(vec2 p){return texture(curves,(p-box.xy)/box.zw).r;}
vec4 behind(vec2 xy,float aa){
    // The belt moves left with her shoulder. At 20 only the nearest wing of hair remains.
    vec2 p=xy-center;
    vec4 cloth=vec4(.304,.253,.343,1.);
    vec4 hair=vec4(.824,.766,.896,1.);
    vec4 shade=vec4(.615,.546,.719,1.);
    vec4 line=vec4(.870,.793,.873,1.);
    if(proof>=82.&&tick>=9.&&tick<=23.){
        // A single off-axis highlight follows the curve of the waist.
        float dist=tick==9.?-271.:tick==11.?-147.:tick==16.?-6.:tick==20.?83.:213.;
        float x=p.x+dist;
        float y=p.y+(tick==9.?-21.:tick==11.?7.:tick==16.?-3.:tick==20.?12.:27.);
        float drift=x-.26*y+.0009*y*y;
        float folds=y+.227*x-.00135*x*x;
        float trim=abs(folds+17.)+.0026*drift*drift;
        float taper=S(7.+aa,7.-aa,trim);
        float mantle=S(-117.-aa,-117.+aa,drift)*S(106.+aa,106.-aa,drift);
        cloth=mix(cloth*vec4(.72,.73,.92,1.),vec4(.535,.504,.719,1.),taper);
        float lock=p.y-(tick==9.?-5.:tick==11.?-10.:20.)+.74*p.x+.0011*p.x*p.x;
        vec4 hairTip=mix(hair,shade,S(-4.-aa,-4.+aa,lock))*S(18.+aa,18.-aa,abs(lock));
        hairTip.rgb*=.71;
        if(tick==16.)hairTip*=0.;
        if(proof==83.){
            mantle*=S(.0,.36,-x*.01);
            hairTip*=.31;
        }
        return mix(hairTip,cloth,mantle);
    }
    if(tick==9.){
        float contour=p.y+16.+.53*p.x+.00036*p.x*p.x;
        return mix(hair,shade,S(13.-aa,13.+aa,contour))*S(-aa,aa,contour);
    }
    if(tick==11.||tick==16.){
        float x=p.x+(tick==16.?0.:-138.);
        float d=p.y+.217*x+.00053*x*x+(tick==16.?4.:-9.);
        float hem=S(1.+aa,1.-aa,abs(d+28.)*.116);
        float edge=S(1.+aa*.18,1.-aa*.18,abs(d+2.)*.184);
        vec4 sash=mix(cloth,line,max(S(7.+aa,7.-aa,abs(d+29.)),edge));
        sash=mix(sash,mix(hair,shade,S(58.-aa,58.+aa,d)),S(30.-aa,30.+aa,d));
        float contour=182.+.41*p.y-.001*p.y*p.y;
        return sash*S(-contour-aa,-contour+aa,x)*S(140.+aa,140.-aa,x-.23*p.y);
    }
    if(tick==20.||tick==23.){
        float x=p.x+(tick==20.?72.:204.);
        float dist=p.y+.34*x-11.-.0031*x*x;
        vec4 lock=mix(hair,shade,S(6.-aa,6.+aa,dist))*S(32.+aa,32.-aa,abs(dist));
        vec4 waist=mix(cloth,line,S(7.+aa,7.-aa,abs(dist+21.)));
        return mix(lock,waist,S(48.+aa,48.-aa,x+.264*p.y));
    }
    return vec4(0.);
}
void main(){
    color=texture(actor,uv);
    vec2 xy=(rot((uv-mid)*ASP,-turn)/mag/ASP+.5)*vec2(1024.,576.);
    vec2 coord=(xy-box.xy)/box.zw;
    float aa=clamp(.5*length(fwidth(xy)),.387,2.);
    if(any(lessThan(coord,vec2(.0)))||any(greaterThan(coord,vec2(1.))))return;
    float d=depth(xy);
    if(d < -2.*aa)return;
    float other=depth(xy+parallax*(proof>=82.?1.72:1.));
    float thickness=length(parallax);
    float face=S(-aa,aa,d);
    float hole=S(.41-aa,.41+aa,other)*S(.33-aa,.33+aa,d);
    vec4 cloth=proof==81.?vec4(0.):behind(xy,aa);
    vec2 delta=vec2(.81,0.);
    vec2 gradient=vec2(depth(xy+delta)-depth(xy-delta),depth(xy+delta.yx)-depth(xy-delta.yx));
    vec2 N=gradient/max(.001,length(gradient));
    float n=dot(N,normalize(vec2(.34,-.87)));
    vec3 side=mix(vec3(.182,.127,.368),vec3(.544,.417,.853),.5+.5*n);
    vec3 gleam=vec3(1.,.953,1.)*sat(.9+.35*n);
    float rim=S(.96+aa,.96-aa,abs(d-.28))*S(-.27,.63,n);
    side=mix(side,gleam,.84*rim);
    vec4 carved=mix(vec4(side,1.),cloth,hole);
    if(proof>=82.){
        float deep=S(32.,129.,radius);
        float lip=S(2.21+aa,2.21-aa,d)*S(-.36,.95,-n);
        float phase=dot(N,normalize(parallax));
        vec3 reflected=mix(vec3(.205,.13,.37),vec3(.867,.726,1.),sat(.54+.34*n+.22*phase));
        float angle=dot(N,normalize(vec2(-.21,.79)));
        vec3 inner=mix(vec3(.184,.115,.274),vec3(.37,.216,.636),S(-.7,.78,angle));
        inner=mix(inner,reflected,S(.81,.92,angle)*.742);
        vec3 edge=mix(inner,reflected,S(1.7+aa,1.7-aa,d));
        vec4 under=cloth;
        float air=S(9.,1.,min(d,other))*deep*.466;
        under=under*(1.-air)+vec4(.064,.029,.163,1.)*air;
        carved=mix(vec4(edge,1.),under,hole*S(.39+aa,1.29+aa,d));
        carved=mix(carved,vec4(gleam*.9,1.),max(lip*.581,rim*.751)*deep);
    }
    color=mix(color,carved,face);
}
