#version 330
#include "common.glsl"
uniform sampler2D cel,blade;
uniform vec2 center, pivot,axis,hand;
uniform float mag,roll;
uniform int n,back;
void main(){
    vec2 p=(rot((uv-center)*ASP,-roll)/mag/ASP+.5)*vec2(1024.,576.);
    vec4 a=texture(cel,uv);
    vec4 b=texture(blade,uv);
    vec2 d=p-hand;
    vec3 silk=a.rgb/max(.001,a.a);
    float x=dot(axis,d);
    float y=dot(vec2(-axis.y,axis.x),d);
    float palm=abs(y);
    float skin=S(.70,.88,silk.r)*S(.019,-.02,silk.b-silk.r);
    float old=S(.02,.133,silk.b-silk.r)+S(.12,.17,silk.r-silk.b);
    float clear=S(15.,23.,x);
    if(back==1){
        clear=max(S(16.,22.,x),S(26.,33.,palm)*S(.0,8.,x));
        if(n==22)clear=max(clear,S(12.,14.,x)*S(.03,.112,old));
        // Protect cuff and arm: the grip is behind the palm until it emerges.
        if(n==24||n==26){
            float sleeve=S(-15.,-19.,y);
            clear=max(clear,S(-12.,-17.,x)*S(13.,10.,palm)*(1.-sleeve)*S(.011,.226,old));
        }
        clear*=S(-39.,-29.,d.x);
        clear=max(clear,S(80.,58.,palm)*S(9.,14.,x)*S(.04,.38,old));
        clear=max(clear,S(21.,32.,x)*S(-91.,-84.,d.x));
        if(n==26)clear=max(clear,S(28.,34.,d.x));
    }else{
        // Tidal. The flare in the source plate extends past the end of the prop.
        float bladeSide=S(17.,20.,d.x);
        float oldRing=S(-32.,-27.,d.x)*S(20.,26.,abs(d.y));
        if(n>=6){
            oldRing=S(-43.,-36.,d.x)*S(31.,38.,abs(d.y));
            float fan=S(-62.,-48.,d.x)*S(34.,50.,-d.y)*S(.002,.194,silk.b-silk.r);
            clear=max(clear,fan);
        }
        float base=S(-13.,-18.,x)*S(19.,12.,palm)*S(.016,.29,old);
        float pad=S(20.,32.,d.y)*S(-65.,-45.,d.x);
        clear=max(clear,max(base,pad));
        clear=max(clear,max(oldRing,bladeSide));
        clear=max(clear,S(11.,18.,x)*S(.0,.23,old));
        clear=max(clear,S(38.,28.,abs(d.x))*S(.04,.31,old)*S(-18.,-12.,x));
        if(n>=6)clear=max(clear,S(-73.,-65.,d.x)*S(-19.,-8.,d.y)*S(.3,.9,old));
    }
    float hold=S(25.,19.,abs(d.x))*S(26.,18.,abs(d.y))*skin;
    a*=1.-sat(clear)*(1.-hold);
    color=a+b*(1.-a.a);
}
