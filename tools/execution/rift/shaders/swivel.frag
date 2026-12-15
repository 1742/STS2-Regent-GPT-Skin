#version 330
#include "common.glsl"
uniform sampler2D cel,blade;
uniform int n;
uniform vec2 center;
uniform float mag,roll;
vec4 glint(vec2 c){
    vec2 stepQ=1./resolution;
    vec4 sum=vec4(0.);
    for(int i=-1;i<2;++i){
        for(int j=-1;j<2;++j){
            float r=1./(1.+float(i*i+j*j)*.722);
            sum+=r*texture(blade,c+vec2(i,j)*stepQ*.86);
        }
    }
    return sum/(1.+4./1.722+4./2.444);
}
void main(){
    vec2 p=(rot((uv-center)*ASP,-roll)/mag/ASP+.5)*vec2(1024.,576.);
    vec4 a=texture(cel,uv),b=glint(uv);
    float x=n==14?719.03:698.72;
    float y=n==14?274.2:290.13;
    vec2 d=p-vec2(x,y);
    vec2 u=n==14?vec2(.719,.695):vec2(.754,.655);
    float z=dot(u,d);
    float radius=dot(vec2(u.y,-u.x),d);
    float cut=1.41-.016*radius*radius;
    b*=S(-7.,-4.,z);
    float h=S(cut-1.6,cut+.74,z);
    vec4 softness=vec4(.472,.308,.688,1.)*b.a;
    if(b.b<b.r*.94)softness=vec4(.937,.751,.497,1.)*b.a;
    if(b.r>.526*b.a&&b.b>b.r)softness=vec4(.893,.833,1.,1.)*b.a;
    b=mix(b,softness,.455);
    float a0=b.a;
    float glow=S(11.,24.,z);
    b.rgb+=a0*(vec3(.129,.113,.128)*glow+vec3(.046,.03,.05)*S(-4.,-.41,z));
    b.rgb*=1.-.127*S(26.,-4.,z);
    b.rgb+=a0*vec3(.105,.077,.059)*S(-3.,4.,radius)*S(18.,26.,z);
    color=mix(a+b*(1.-a.a),b+a*(1.-b.a),h);
}
