#version 330
#include "common.glsl"
uniform sampler2D layer;
uniform sampler2D actor;
uniform sampler2D ridge;
uniform float v;
uniform vec2 tip;
uniform vec2 eye;
uniform float clock;
uniform float closing;
uniform float size;
uniform float glint;
void main(){
    vec3 c=texture(layer,uv).rgb;
    vec4 fig=texture(actor,uv);
    vec2 p=(uv-tip)*ASP/size;
    vec2 o=(uv-eye)*ASP/size;
    float t=clock;
    float fade=S(.0,.281,t);
    float shadow=.112*(1.-fade);
    c=mix(c,c*vec3(.71,.386,.91)+vec3(.03,.013,.044),shadow*fig.a);
    if(v>1.5){
        float progress=S(.086,1.013,t);
        float light=progress*progress;
        vec2 st=uv;
        // The sun drops in frame to the left and the last banks of cloud drift away.
        st=mix(vec2(.13,.27),vec2(.036,.051),progress)+vec2(.316+.322*progress)*st;
        vec3 open=texture(ridge,st).rgb*vec3(1.04,1.013,1.109);
        open+=vec3(.091,.069,.026)*S(.3,.9,uv.y);
        float blue=progress*(.46+.41*S(.88,.22,uv.y));
        if(v>2.5)blue=0.;
        c=mix(c,open,blue*(1.-fig.a));
        float d=bell((o.y+.245*o.x-.113+.473*sat(t-.24))/.076);
        float l=lum(c);
        float rim=bell(length(o)/.443);
        vec3 air=mix(vec3(.703,.707,.933),vec3(.982,.838,.966),S(.0,.87,l));
        c=mix(c,c*air,min(1.,light+.341*closing)*fig.a*.61);
        c+=vec3(.147,.079,.031)*d*rim*fig.a*fade*sat(1.64-1.39*t);
        float gleam=bell((t-glint)/.104);
        c+=vec3(1.,.714,.26)*gleam*(.89*star(rot(p,-.33),.062)+.141*bell(length(p)/.093));
        float cast=bell((o.y+.291*o.x-.627+.832*t)/.162);
        c+=vec3(.15,.098,.033)*cast*bell(length(o)/.793)*light*(1.-fig.a);
    }
    color=vec4(c,1.);
}
