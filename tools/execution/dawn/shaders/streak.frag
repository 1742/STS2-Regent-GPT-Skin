#version 330
#include "common.glsl"
uniform sampler2D paint;
uniform float f;
uniform float move;
uniform vec2 knuckle,chip;
void main(){
    vec2 p=(uv-knuckle)*ASP;
    vec2 x=normalize((chip-knuckle)*ASP+vec2(.000001));
    vec2 q=vec2(dot(p,x),dot(p,vec2(-x.y,x.x)));
    float near=S(-10.,-6.,f)*S(-1.,-5.,f);
    float contact=S(-4.,-.9,f)*S(3.,.54,f);
    float a=.217+(move<1.5?.0:.115);
    float d=length(q);
    float sweep=near*bell((d-.311)/.479)*S(.467,.768,uv.y);
    vec2 bend=(uv-.5)*ASP;
    float sigma=.035*sweep;
    bend*=1.-sigma*dot(bend,bend);
    vec2 st=.5+bend/ASP;
    vec2 tilt=vec2(.012,-.003)*sweep;
    vec3 paint0=texture(paint,st).rgb;
    vec3 col=paint0;
    vec2 flare=(uv-chip)*ASP;
    if(move>1.5){
        vec2 fwd=normalize(vec2(1.,.25-.014*max(0.,f+9.)));
        float smear=(bell((f+7.)/.68)+bell((f+5.)/.78)+.39*bell((f+3.)/.82))*S(.392,.73,uv.y);
        vec3 scratch=vec3(0.);
        for(int i=0;i<11;i++){
            float u=(float(i)+.3)/11.;
            vec2 off=vec2(-u*(.119+.102*sweep),u*.013)/ASP;
            scratch+=texture(paint,st-off).rgb/11.;
        }
        col=mix(col,scratch,(move<2.5?.432:.132)*smear);
        col.r=mix(col.r,texture(paint,st-tilt*.62).r,.27*sweep);
        col.b=mix(col.b,texture(paint,st+tilt).b,.27*sweep);
        float arc=uv.y-.078*sq(p.x)-.813+.06*max(0.,f+6.)-.31*p.x;
        float move0=S(-.13,-.35,p.x);
        col+=vec3(1.,.848,.54)*move0*.76*near*(bell(arc/.0021)+.37*bell(arc/.009));
    }
    // A reflection from the edge crosses the wrist as the camera passes.
    float gilt=bell(q.y/.0032)*bell((q.x-.084)/.132);
    float herald=bell(d/.117);
    float moon=bell((q.y+.036*q.x+.023)/.015)*S(.0,.18,q.x);
    float shine=near*.84+contact*.6;
    if(move>=2.5)shine=(.43+.31*bell((f+6.)/1.2))*near+contact*.38;
    if(move>=21.)shine=(.29+.32*bell((f+7.6)/.96))*near+contact*.38;
    float crown=star(rot(p,1.99-.118*f),.052+.124*near);
    vec3 gold=vec3(1.,.701,.382);
    vec3 cold=vec3(.616,.634,1.);
    col+=shine*(vec3(.91,.77,.64)*gilt*.41+gold*herald*.43+gold*crown);
    col+=moon*(contact*.18+near*.37)*cold;
    col+=near*cold*.103*bell(length(flare)/.271);
    float line=bell((flare.y-.154*flare.x)/.003)*bell(flare.x/.46);
    float peak=bell((f+(move>1.5?6.:8.))/.87);
    if(move>=21.)peak=.78*bell((f+6.)/.68);
    col+=gold*peak*(.43*line+.28*bell(length(flare)/.129));
    if(move>1.5)col+=gold*peak*(star(rot(flare,.126),a)*(move<2.5?.97:.51));
    color=vec4(col,1.);
}
