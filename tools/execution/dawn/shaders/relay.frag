#version 330
#include "common.glsl"
uniform sampler2D frameIn;
uniform sampler2D sleeve;
uniform vec2 start;
uniform vec2 crest;
uniform float k;
uniform float amount;
// The light left by the drop flows under the still moving fingers.
// Derive all dimensions on the common axis of the two crystals.
void main(){
    vec3 src=texture(frameIn,uv).rgb;
    vec4 cel=texture(sleeve,uv);
    float a=cel.a;
    vec2 v=(crest-start)*ASP;
    vec2 q=(uv-start)*ASP;
    float s=length(v);
    vec2 p=vec2(dot(q,v),dot(q,vec2(-v.y,v.x)))/(s*s);
    float touch=S(0.,2.1,k)*S(9.,3.,k);
    vec2 v0=p-vec2(-.004-.01*S(.93,-.41,k),-.113*sq(S(2.,-.9,k)));
    float spark=star(v0,(.047+.084*touch)*S(8.,3.,k));
    float splash=length(v0*vec2(1.,1.15));
    float cover=S(.019,.106,cel.r-cel.b)*S(.48,.858,cel.r);
    float wave=bell((splash-.076*S(.62,7.,k))/.0062)*S(1.,3.,k)*S(7.,3.,k);
    float first=bell(splash/.213)*(.31+.69*touch)*S(8.,4.,k);
    vec3 cyan=vec3(.671,.743,1.137);
    vec3 amber=vec3(1.13,.795,.472);
    vec3 gleam=mix(cyan,amber,.75*S(1.,17.,k));
    float rise=S(3.,17.,k);
    float x=p.x-rise;
    float weather=exp(-abs(x)*4.5)*S(.086,.021,abs(p.y));
    float lamp=exp(-abs(x)*18.)*bell(p.y/.019);
    float trace=bell((p.y+.017*sin(p.x*57.-.4))/.0026)*S(.01,.17,p.x)*S(.866,.687,p.x);
    float along=bell((p.x-rise+.051)/.17)*S(-.02,.07,p.x);
    float energy=along*S(17.,14.,k);
    float response=a*(1.-.997*cover);
    float caustic=(.031+.21*weather+1.7*lamp)*energy;
    float contact=energy*bell((p.y+.071)/.118)*S(.0,.171,k/24.)*.63;
    vec3 col=src;
    col+=gleam*(.901*spark+.218*first+.47*wave)*(1.-.76*cover);
    col+=cyan*bell(v0.y/.00142)*bell(v0.x/.208)*touch*.41;
    col+=gleam*((caustic+.72*energy*trace)*response+.119*energy*bell(p.y/.205));
    col+=vec3(.188,.11,.037)*cover*contact;
    col+=cyan*cover*.11*bell((p.x-.21)/.335)*bell((p.y+.099)/.13)*S(18.,2.,k);
    col+=gleam*.232*bell((p.y+.072)/.027)*S(.065,.135,p.x)*S(.645,.54,p.x)*energy*cover;
    color=vec4(mix(src,col,amount),1.);
}
