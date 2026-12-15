#version 330
#include "common.glsl"

uniform sampler2D sky, cel, cutSteel;
uniform vec2 hilt,point;
uniform float halfStroke,front,thick,gradient,offset,recoil,bow;
uniform int steel,actorPass;
uniform float lip,first;

float seam(vec2 st){
    float z=st.x-.5;
    return st.y+(z*gradient-offset)+bow*(z*z);
}
void main(){
    vec2 p=uv*vec2(1024.,576.);
    vec4 a=texture(cel,uv);
    vec4 b=texture(cutSteel,uv);
    if(steel==1){
        a=b+a*(1.-b.a);
    }else if(steel==2){
        a+=b*(1.-a.a);
    }
    if(actorPass==1){
        color=vec4(a.rgb+(vec3(.47,.468,.56)-.19*dot(uv-.5,uv-.5))*(1.-a.a),1.);
        return;
    }
    if(actorPass==2){color=a;return;}
    float d=seam(uv);
    float z=(uv.x-front)*halfStroke;
    float tail=S(-.001,.001,z);
    float gate=S(.0,.094,z);
    float remain=thick*mix(.32,1.,gate)*(.85+.15*cos((uv.x-.26)*4.));
    float edge=1.1/resolution.y;
    float slit=tail*S(remain+edge,remain-edge,abs(d));
    vec2 dT=vec2(gradient/ASP.x,1.);
    vec2 move=normalize(dT)/ASP*(d>0.?-1.:1.)*recoil*gate;
    vec3 bg=texture(sky,uv+move).rgb;
    vec3 floorC=vec3(.009,.004,.022);
    if(first>0.){
        float cover=1.-S(-.001,.004,dot(uv-hilt,normalize(point-hilt)));
        a=texture(cel,uv+move*cover);
        a*=1.-slit*max(cover,S(.015,.065,z));
    }
    bg=mix(bg,floorC,slit);
    color=vec4(a.rgb*vec3(.878,.885,1.)+bg*(1.-a.a),1.);
}
