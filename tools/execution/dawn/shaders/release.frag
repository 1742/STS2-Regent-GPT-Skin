#version 330
#include "common.glsl"
uniform sampler2D scene;
uniform sampler2D actress;
uniform vec2 orbit;
uniform vec2 mark;
uniform vec2 gaze;
uniform float zoom;
uniform vec2 translation;
#include "aqueduct.glsl"
uniform float age;
uniform float variant;
#include "endpaper.glsl"
void main(){
    vec3 c=texture(scene,uv).rgb;
    vec4 fig=texture(actress,uv);
    vec2 p=(uv-orbit)*ASP;
    vec2 b=(uv-mark)*ASP;
    vec3 day=vec3(1.22,1.061,.841);
    vec3 amber=vec3(1.064,.523,.134);
    vec3 pool=vec3(.118,.081,.281);
    float meet=bell((age-12.3)/2.07);
    float later=S(7.,13.,age)*S(34.,15.,age);
    float radiate=sat((age-12.)/22.);
    float lamp=length(p);
    float light=star(rot(p,.009),.073+.088*meet);
    float ray=bell(p.y/.0024)*bell(p.x/.41);
    float deep=bell(p.y/.013)*bell(p.x/.093);
    float area=bell(lamp/.079);
    if(variant>3.5){
        light=star(rot(p,.009),.032+.053*meet);
        c+=day*(.48*light+.193*ray+.302*deep)*meet;
    }else c+=day*(.68*light+.33*ray+.33*deep)*meet;
    c+=amber*(.137*ray+.36*area)*later;
    c+=vec3(.076,.059,.038)*bell(lamp/.75)*later;
    float law=length(p)-1.89*pow(radiate,1.56);
    float echo=radiate*bell(law/.161);
    float chime=bell((length(b))/.064)*bell((age-30.)/2.78);
    c+=day*.136*echo*fig.a;
    c+=amber*.09*echo;
    c+=day*(star(b,.037)+.142)*chime;
    if(variant>2.5&&variant<3.5){
        float angle=uv.y+.51*uv.x;
        float shadow=age*.143-3.28;
        c=mix(c,c*vec3(.707,.618,.731)+pool*.097,.421*bell((angle-shadow)/.137));
    }
    if(variant>3.5)c=aqueduct(c,uv,age,variant,day,amber,fig);
    if(variant>9.5)c=afterimage(c,uv,age,fig);
    else if(variant>6.5)c=outro(c,uv,age,fig);
    color=vec4(c,1.);
}
