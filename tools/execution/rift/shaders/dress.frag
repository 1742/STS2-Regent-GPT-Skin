#version 330
#include "common.glsl"
uniform sampler2D cel, prop;
uniform vec2 center, pivot, point;
uniform float mag,roll;
uniform int drawing, method;
void main(){
    vec2 p=(rot((uv-center)*ASP,-roll)/mag/ASP+.5)*vec2(1024.,576.);
    vec4 a=texture(cel,uv);
    vec4 b=texture(prop,uv);
    vec2 u=p-pivot;
    vec2 axis=normalize(point-pivot);
    float t=dot(axis,u);
    float k=t/length(point-pivot);
    float y=dot(u,vec2(-axis.y,axis.x));
    float h=length(point-pivot);
    float scale=clamp(h*.00138,.49,1.);
    if(method==1){
        // Repair into overscan. The negative had an edge through these four tip exposures.
        vec2 pivot0=mix(pivot,point,(.0-pivot.y)/(point.y-pivot.y));
        float h=drawing==12 ? 7.05 : (drawing==14?4.6:2.67);
        float f=(p.y-point.y)/max(1.,.0-point.y);
        float axisX=mix(point.x,pivot0.x,f);
        float delta=p.x-axisX;
        float aa=max(.37,fwidth(delta)*.48);
        float edge=S(-aa,aa,h*f-abs(delta))*S(.0,1.7,p.y-point.y)*S(2.9,.21,p.y);
        vec3 light=mix(vec3(.771,.66,.923),vec3(.955,.915,1.),S(-aa,aa,delta));
        color=a+vec4(light,1.)*edge*(1.-a.a);
        return;
    }
    // The bore, fractures and central bevel are stationary in the local prop frame.
    // Original hand and gold guard occlude the longitudinal ridge.
    float guard=1.-S(17.*scale,24.*scale,t);
    float band=(27.-13.*sat(k))*scale;
    if(drawing==8&&t>209.)band=min(band,14.);
    if(drawing==12&&t<126.&&y<.0)band=12.;
    if(drawing==14&&t<107.&&y<.0)band=11.;
    if(drawing==16&&t<95.&&y<.0)band=12.;
    if(drawing==18&&t<108.&&y<.0)band=11.38;
    float peak=33.*scale*bell((t-63.*scale)/(19.*scale));
    float erase=S(band+peak+2.,band+peak,abs(y))*(1.-guard);
    a*=1.-erase;
    color=a+b*(1.-a.a);
}
