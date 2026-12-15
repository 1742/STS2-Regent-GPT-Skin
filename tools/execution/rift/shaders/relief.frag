#version 330
#include "common.glsl"
uniform sampler2D cel;
uniform vec2 center;
uniform float mag,roll;
uniform int drawing;

void main(){
    vec2 v=(rot((uv-center)*ASP,-roll)/mag/ASP+.5)*vec2(1024.,576.);
    vec4 a=texture(cel,uv);
    float x=v.x,y=v.y;
    if(drawing==18){
        // Match the moving lock to the overpainted crystal. The rest is behind the lock.
        float cut=abs(y-(555.-.356*x));
        float keep=S(346.,380.,x);
        if(x<362.&&y>374.)a*=S(365.,385.,x);
        if(y>372.&&cut<24.&&x<391.)a*=S(356.,380.,x);
    }
    if(drawing>=20 && x<498.&& y>151. && y<546.){
        float hy=drawing<=21?405.:(drawing<=23?383.:362.);
        float py=drawing<=21?461.:(drawing<=23?422.:380.);
        float mid=mix(hy,py,(358.-x)/340.);
        float ribbon=S(19.,13.,abs(y-mid)-5.*S(290.,323.,x))+S(28.,19.,abs(x-355.))*S(61.,54.,abs(y-hy));
        float sleeve=S(378.,394.,x)*S(37.,25.,abs(y-hy+(x-357.)*.167));
        float strands=S(464.,494.,x)+S(483.,514.,y)+S(475.,487.,x)*S(369.,310.,y);
        float gate=sat(ribbon+sleeve+strands);
        a*=mix(S(.92,.979,a.a),S(.271,.622,a.a),gate);
        if(x<486.&&y<480.&&gate<.01)a=vec4(0.);
    }
    color=a;
}
