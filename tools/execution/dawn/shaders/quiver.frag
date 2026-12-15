#version 330
#include "common.glsl"
uniform sampler2D source;
uniform vec2 sun;
uniform float horizon;
uniform float age;
uniform float strength;
uniform vec2 movement;
void main(){
    vec2 root=vec2(sun.x,horizon+.017);
    vec2 r=(uv-root)*ASP;
    float d=length(r);
    float attack=bell((age-93.)/1.);
    float strike=bell((age-94.2)/1.69);
    float echo=bell((age-96.7)/1.83);
    float camera=S(88.,93.,age)*S(102.,95.,age);
    vec2 q=(uv-.5)*ASP;
    float inset=.013*camera+.016*strike;
    vec2 hold=rot(q,(-.003*attack+.002*echo))* (1.-inset);
    vec2 here=.5+(hold+movement)/ASP;
    float radius=.041+1.72*pow(sat((age-91.3)/9.),2.21);
    float delta=d-radius;
    float front=bell(delta/.109);
    float bypass=bell((delta+.146)/.14);
    float mask=front-.38*bypass;
    float amount=S(91.,94.,age)*S(101.,97.,age);
    vec2 stepOut=r/ASP;
    float bend=(.014*strike-.041*mask*amount);
    here-=stepOut*bend*strength;
    float glare=attack*.31+strike*.121;
    float dist=glare+amount*(.47*front+.227*bypass);
    vec2 drag=stepOut*dist*.014*strength;
    vec3 original=texture(source,here).rgb;
    vec3 cover=original;
    if(dist>.014){
        vec3 total=vec3(.0);
        float w=0.;
        for(int j=-3;j<=6;j++){
            float t=float(j);
            float energy=exp(-abs(t)*.37);
            total+=texture(source,here-drag*t).rgb*energy;
            w+=energy;
        }
        cover=mix(original,total/w,sat(.893*dist*strength));
        vec3 aberration=vec3(texture(source,here+.77*drag).r,original.g,texture(source,here-.95*drag).b);
        cover=mix(cover,aberration,sat(dist*.36*strength));
    }
    float eyes=bell(d/.53);
    vec3 white=vec3(1.12,.946,.689);
    float visor=attack*.076+amount*.16*front;
    cover*=1.-.17*strength*echo*(1.-eyes)-.093*attack*(1.-eyes);
    cover+=white*strength*(visor*eyes+bell(delta/.023)*amount*.11);
    if(strength>1.1){
        vec3 a=vec3(.042,.011,.097);
        for(int i=0;i<16;i++){
            vec3 random=h3(float(i)+6.);
            float t=(age-89.-random.y*4.)/11.;
            float side=i<8?1.:-1.;
            float leap=(.22+.29*random.z)*t;
            vec2 core=vec2(side*(.53+random.x*.29)*t*(.75+.45*t),t*t*.31-leap);
            if(i%3==1)core.y+=t*t*.48;
            float bead=(.002+random.y*.012)*(.17+t*t);
            float opacity=S(.41,.69,t)*S(1.21,.93,t);
            vec2 p=r-core;
            vec2 l=rot(p,.38*side)/max(.001,bead);
            l.x*=.27;
            float b=length(l);
            if(b<3.1){
                float g=S(1.42,.32,b);
                vec2 warp=here+p*vec2(.517,-1.12);
                vec3 tex=texture(source,warp).rgb;
                vec3 dye=mix(a,white,S(-1.14,-.261,l.y));
                vec3 tint=tex*.43+dye*.521+white*.36*bell((b-.82)/.31);
                cover=mix(cover,tint,g*opacity);
            }
        }
    }
    color=vec4(cover,1.);
}
