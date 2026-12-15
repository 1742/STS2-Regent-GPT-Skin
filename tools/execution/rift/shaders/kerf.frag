#version 330
#include "common.glsl"
uniform sampler2D lit,figure;
uniform float moment,edge,axisY,rise,pressure;
uniform int blink;
uniform vec2 grip,hit;

void main(){
    float t=moment;
    vec4 sample0=texture(lit,uv);
    vec3 c=sample0.rgb;
    float a=texture(figure,uv).a;
    float cue=bell((t-170.)/1.428);
    vec2 q=(uv-grip)*ASP;
    vec2 guard=rot(q,-.037);
    vec3 blue=vec3(.429,.617,1.07);
    vec3 amber=vec3(1.291,.696,.189);
    vec3 bone=vec3(1.322,1.076,.794);
    float sh=bell((q.y+.014*q.x)/(.0027+.0004*cue))*exp(-abs(q.x)*4.03);
    c+=bone*cue*(sh*.41+.876*star(q*vec2(.78,1.),.065));
    c+=amber*cue*.306*bell(length(guard)/.186);
    // The starlight is squeezed up against the *outside* of the new black edge.
    // Interior stays near black. A short, cold crescent travels with the intersection.
    if(edge>.0){
        float x=uv.x;
        float y=(uv.y-axisY)+(x-.5)*rise;
        vec2 d=(uv-hit)*ASP;
        float r=length(d);
        float appear=S(173.63,174.14,t);
        float duration=1.-S(180.,184.,t);
        float lobe=bell(max(.0,edge-x)/.272);
        float limit=S(edge+.012,edge-.009,x);
        float rim=abs(y)-pressure*sqrt(1.+sq(rise/ASP.x));
        float left=1.-S(.0,.742,uv.x);
        float body=exp(-abs(rim)/.049);
        float cusp=exp(-abs(rim)/.0057);
        float roll=bell((edge-x)/.174);
        float reflection=bell((t-175.)/2.466);
        float haze=bell((d.y+.14*d.x)/.151)*bell(d.x/.524)*.4*duration;
        float pin=.21+.456*reflection;
        float mask=S(.0,.0013,rim)*(1.-a);
        vec3 frost=mix(blue,vec3(.537,.634,1.),lobe);
        float line=.029*cusp*(.61+.33*pin);
        float air=body*(.071+.11*left)*(.26+.74*lobe);
        c+=frost*mask*duration*appear*(limit*(line+air)+left*haze*.381);
        if(blink==1){
            c+=vec3(.856,.934,1.23)*pin*(.641*star(rot(d,.295),.031)+.211*bell(r/.045));
            c+=amber*bell(r/.011)*(.264+.36*lobe)*duration;
        }else if(blink==2){
            c+=bone*pin*(.91*star(rot(d,.11),.038)+.224*bell(r/.047));
            float stroke=bell((d.y+.3*d.x)/.0013)*exp(-abs(d.x)*13.);
            c+=bone*stroke*pin*.561;
        }
    }
    color=vec4(c,1.);
}
