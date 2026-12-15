#version 330
#include "common.glsl"
uniform sampler2D cel,blade;
uniform vec2 center;
uniform float mag,roll;
uniform int takeNumber;

vec4 ink(){
    vec2 stepQ=1./resolution;
    vec4 v=texture(blade,uv)*3.4;
    for(int i=0;i<4;++i){
        vec2 u=i==0?vec2(-.77,0.):i==1?vec2(.77,0.):i==2?vec2(0.,-.77):vec2(0.,.77);
        v+=texture(blade,uv+u*stepQ);
    }
    return v/7.4;
}
void main(){
    vec2 p=(rot((uv-center)*ASP,-roll)/mag/ASP+.5)*vec2(1024.,576.);
    vec4 a=texture(cel,uv);
    vec4 b=ink();
    float v=p.y-.25*(p.x-696.);
    float f=takeNumber==10?300.7:300.1;
    float r=p.x-693.-.246*(p.y-300.);
    float h=S(f-1.,f+1.,v+.016*r*r);
    b*=S(f-9.,f-7.,v);
    vec3 paint=vec3(.41,.257,.607);
    if(b.b<b.r*.94)paint=vec3(.937,.751,.497);
    if(b.r>.526*b.a&&b.b>b.r)paint=vec3(.893,.833,1.);
    b.rgb=mix(b.rgb,paint*b.a,.521);
    b.rgb+=b.a*(.059*S(f+8.,f+24.,v)-.078*S(f+18.,f,v));
    color=mix(a+b*(1.-a.a),b+a*(1.-b.a),h);
}
