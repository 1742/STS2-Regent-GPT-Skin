#version 330
#include "common.glsl"
uniform sampler2D plate;
uniform float frame;
uniform vec2 guard;
uniform vec2 point;
void main(){
    vec3 col=texture(plate,uv).rgb;
    vec2 d=normalize((point-guard)*ASP);
    vec2 st=(uv-guard)*ASP;
    vec2 p=vec2(dot(d,st),dot(vec2(-d.y,d.x),st));
    float speed=S(16.,24.,frame);
    float pulse=S(15.,18.,frame);
    float x=p.x-.61*speed;
    float glint=star(vec2(x,p.y),.127*pulse);
    vec3 gold=vec3(1.,.775,.415);
    col+=gold*pulse*(.71*glint+.36*bell(p.y/.073)*bell(x/.29)+.32*bell(p.y/.003)*exp(-abs(x)*2.12));
    col+=vec3(1.,.879,.697)*pulse*bell((x+p.y*.56)/.054)*bell(p.y/.147);
    color=vec4(col,1.);
}
