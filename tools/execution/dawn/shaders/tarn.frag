#version 330
#include "common.glsl"
uniform sampler2D sky;
uniform sampler2D future;
uniform float horizon;
uniform float time;
uniform float age;
uniform float heat;
uniform float last;
uniform float wave;
uniform float offset;
uniform float ripple;
uniform float mirror;
uniform vec2 center;
uniform float day;

void main(){
    vec3 up=texture(sky,uv).rgb;
    float h=uv.y-horizon;
    vec3 outCol=up;
    if(h>0.){
        float z=h+.035;
        vec2 nd=(uv-center)*ASP;
        float radius=length(nd*vec2(1.,3.7));
        float drop=radius-ripple;
        float ring=wave*(.54*bell(drop/.022)+.26*bell((drop+.11)/.021)+.12*bell((drop+.165)/.02));
        vec2 st=vec2((uv.x-.5)*1.8,1.)/z;
        float a=noise(st*vec2(2.5,4.1)+vec2(-time*.51,time*.47));
        float b=noise(st*vec2(4.84,7.)+vec2(time*.43,time*1.24));
        float c=noise(st*vec2(1.3,1.2)+vec2(time*.32,-time*.72));
        float height=.5*a+.25*b+.25*c-.5;
        float light= S(5.,26.,age);
        float speed=.39+.52*heat+.75*last;
        float push=z*speed;
        float texY=horizon-h*mirror+offset;
        vec2 flow=push*vec2((b-.5)*.22,height*.84)+vec2(0.,ring*.06);
        vec2 ptr=vec2(uv.x,texY)+flow;
        ptr.y=min(horizon-.002,abs(ptr.y));
        vec3 shimmer=texture(future,ptr).rgb;
        float lit=smoothstep(.23,.94,lum(shimmer));
        float radiance=exp(-abs(uv.x-.603+.14*height)*(9.-5.*heat));
        vec3 tint=mix(vec3(.28,.35,.59),vec3(1.0,.82,.73),light*(.62+.38*lit));
        vec3 water=shimmer*tint*(.73+.23*a+.15*b)+vec3(.016,.02,.065);
        vec3 silver=mix(vec3(.32,.52,.94),vec3(1.1,.68,.31),light);
        water+=silver*(.18+.85*light*radiance)*S(.22,.33,height)*(.28+.72*S(.0,.09,h));
        water+=vec3(1.,.74,.38)*radiance*light*(.16+.68*S(.02,.24,height));
        water+=silver*(.32*ring+wave*bell(drop/.006)*(.7+.29*b));
        water=mix(water,vec3(.024,.019,.098)+vec3(.31,.12,.049)*light,.66*exp(-h*61.));
        if(day>0.){
            float ahead=S(52.,90.,age);
            float shadow=day*ahead;
            float pillar=bell((uv.x-.591+.046*height)/(.066+.24*h));
            float strength=.63+.37*pillar;
            vec3 lake=shimmer*vec3(.885,.578,.531)+vec3(.022,.024,.107);
            lake*=strength*(.69+.23*a+.153*b);
            lake+=vec3(1.,.773,.418)*S(.193,.274,height)*(.42+.83*pillar);
            lake+=vec3(1.,.714,.416)*(.23+.66*S(.08,.246,height))*pillar;
            lake+=vec3(.164,.09,.11)*bell(h/.037);
            lake+=silver*.126*bell((height+.137)/.021)*pillar;
            lake+=vec3(.141,.128,.272)*(1.-strength);
            water=mix(water,lake,.885*shadow);
        }
        outCol=water;
    }
    outCol+=(.048*vec3(.59,.63,.99)+vec3(.63,.32,.125)*S(6.,43.,age))*(.65+.32*cos((uv.x-.5)*4.))*exp(-abs(h)*68.);
    outCol+=mix(vec3(.21,.25,.52),vec3(.97,.58,.21),heat)*bell(h*resolution.y*.96)*.18;
    color=vec4(outCol,1.);
}
