#version 330
#include "common.glsl"
uniform sampler2D sky,actor;
uniform float water,f;
uniform vec2 foot;
void main(){
    vec3 col=texture(sky,uv).rgb;
    vec2 v=vec2(uv.x,2.*water-uv.y);
    float dy=uv.y-water;
    float glitter=noise(vec2(uv.x*47.,uv.y*177.-.14*f))-.5;
    float drift=noise(vec2(uv.x*23.,uv.y*126.+.071*f))-.5;
    vec2 look=v+vec2(.006*drift+.019*glitter,.038*drift+.017*glitter);
    vec4 refl=texture(actor,look);
    float halo=S(.84,.31,lum(col));
    float range=S(.0,.014,dy)*S(.313,.112,dy);
    col=mix(col,col*(1.-.64*refl.a)+refl.rgb*.128,range*(.47+.32*halo));
    vec2 r=(uv-vec2(foot.x,water))*ASP;
    float distance=length(r*vec2(1.,6.));
    float wave=distance-.046-.011*(f-16.)-.024*glitter;
    col+=vec3(.463,.478,.816)*S(16.,25.,f)*(.111*bell(wave/.029)+.21*bell(wave/.011));
    color=vec4(col,1.);
}
