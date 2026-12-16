uniform sampler2D scene, cel;
uniform float t;
uniform int mode,variant;
uniform vec4 gate,rays,camera;
const vec2 unit=vec2(1024.,576.);
const vec3 ivory=vec3(1.,1.,.968);
const vec3 flax=vec3(1.,.83,.353);
const vec3 fire=vec3(1.,.468,.075);
const vec3 coral=vec3(.994,.213,.066);
float aa;
vec2 p;
vec4 base;
vec3 filmLight;
float coverage;

float span(float a,float b,float x){return S(a-aa,a+aa,x)*S(b+aa,b-aa,x);}
float beam(float x,float h){return S(h+aa,h-aa,abs(x));}
float rate(float a,float b,float c,float d){return S(a,b,t)-S(c,d,t);}
float wedge(vec2 q,float len,float ht,float rake){
    float x=q.x/len;
    float w=sat(1.-abs(x))*ht;
    return beam(q.y-x*rake,w)*S(1.,.96,abs(x));
}
float spark(vec2 q,float r,float squash){
    q=abs(q)/vec2(squash,1.);
    float a=max(q.x,q.y)+min(q.x,q.y)*3.95;
    return S(r+aa,r-aa,a);
}
void show(vec3 tint,float a){
    filmLight=mix(filmLight,tint,sat(a));
    coverage=mix(coverage,1.,sat(a));
}
void add(vec3 tint,float a){
    filmLight+=tint*a;
}
vec3 screenSource(){
    // The opening's reflected night light is a broad cool plane with an
    // independent rim, kept away from the brightest exposed skin.
    vec3 q=base.rgb/max(.001,base.a);
    vec3 shadow=vec3(.043,.034,.106);
    vec3 cool=mix(q*vec3(.864,.889,.991),q*vec3(.761,.782,.929),S(0.,.7,uv.y));
    cool=shadow+(cool-shadow)*vec3(1.05,1.04,1.084);
    vec2 dx=vec2(1.78,1.45)/unit;
    float left=1.-texture(cel,uv-dx).a;
    float edge=1.-texture(cel,uv+dx*vec2(1.,-.7)).a;
    cool+=vec3(.095,.121,.173)*(.66*left+.59*edge)*S(.13,.36,q.r);
    float central=bell((p.x-528.)/231.)*bell((p.y-171.)/201.);
    cool=mix(cool,q,.26+.35*central+.19*S(47.,68.,t));
    return cool;
}
