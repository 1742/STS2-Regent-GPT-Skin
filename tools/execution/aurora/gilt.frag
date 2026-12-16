#version 330
#include "common.glsl"
#include "../../aurora/photometry.glsl"
#include "../../aurora/gold.glsl"
void main(){
    p=uv*unit;
    aa=clamp(.73*1024./resolution.x,.45,1.);
    base=texture(cel,uv);
    vec2 d=p-gate.xy;
    d.y-=gate.z*d.x;
    filmLight=mode==1?vec3(.039,.039,.078):texture(scene,uv).rgb;
    coverage=0.;
    spill(d);
    if(mode!=1)filmLight=mix(filmLight,reflected(d),base.a);
    if(mode!=1)crystal();
    immersion(d);
    color=vec4(clamp(filmLight,0.,1.),1.);
}
