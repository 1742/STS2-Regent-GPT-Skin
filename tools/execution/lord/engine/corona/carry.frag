#version 330
#include "common.glsl"
// Same matte in both lighting models. Only the illumination changes.
uniform sampler2D wide, sky, actor;
uniform float u;
void main(){
    vec4 p=texture(actor,uv);
    vec2 px=3./resolution;
    float edge=max(0.,p.a-.25*(texture(actor,uv+vec2(px.x,0.)).a+
        texture(actor,uv-vec2(px.x,0.)).a+texture(actor,uv+vec2(0.,px.y)).a+
        texture(actor,uv-vec2(0.,px.y)).a));
    vec3 c=p.rgb/max(.002,p.a);
    c*=mix(vec3(1.),vec3(.846,.858,1.02),.9036);
    c+=vec3(.218,.281,.66)*edge*1.43;
    c+=vec3(.112,.083,.185)*(1.-lum(c))*.26;
    c=mix(c,c*vec3(.946,.838,.84)+vec3(1.,.563,.203)*edge*1.63,.844);
    vec3 a=mix(texture(sky,uv).rgb,c,p.a);
    color=vec4(mix(a,texture(wide,uv).rgb,u),1.);
}
