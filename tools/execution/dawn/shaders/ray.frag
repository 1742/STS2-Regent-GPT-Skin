#version 330
#include "common.glsl"
uniform sampler2D paint;
uniform sampler2D figure;
uniform vec2 guard;
uniform vec2 point;
uniform float f,version;

void main(){
    vec3 col=texture(paint,uv).rgb;
    vec4 actor=texture(figure,uv);
    vec2 x=(point-guard)*ASP;
    vec2 a=(uv-guard)*ASP;
    float axis=atan(x.y,x.x);
    vec2 v=rot(a,-axis);
    float n=max(.03,length(x));
    float u=v.x/n;
    vec2 tip=v-vec2(n,0.);
    float t=1.014-.97*S(21.8,30.3,f);
    float head=S(17.,24.,f);
    float edge=bell(v.y/.0062)+.41*bell(v.y/.021);
    float gloss=bell((u-t+.54*v.y)/.091);
    float cut=bell((v.x-n*t+.91*v.y)/.0018)*bell(v.y/.073);
    float line=S(-.06,.045,u)*S(1.06,.81,u);
    if(f>=53.){
        t=.138+1.17*S(51.,65.,f);
        head=S(68.,55.,f);
        gloss=bell((u-t+v.y*.64)/.172);
        cut=bell((v.x-n*t+.91*v.y)/.0033)*bell(v.y/.064);
    }
    float hot=bell((f-22.8)/2.67);
    float glaze=bell((f-25.)/4.37)+.55*bell((f-58.)/5.13);
    float after=bell((f-63.)/3.58);
    float cold=bell((f-54.)/3.63);
    if(version>=41. && f>=53.){
        cold*=.31;
        glaze*=.16+.84*S(53.,59.,f);
    }
    float lock=sat((lum(actor.rgb)+.076)*1.63)*actor.a;
    vec3 gold=vec3(1.216,.766,.285);
    vec3 sun=vec3(1.131,.975,.813);
    float fire=star(rot(tip,.4),.053+hot*.056);
    col+=gold*hot*(.294*fire+.26*bell(length(tip)/.058));
    col+=sun*hot*.633*star(rot(tip,.477),.043);
    col+=gold*head*glaze*lock*(.56*gloss*edge+.31*line*edge+.77*cut);
    col+=sun*head*glaze*lock*.83*gloss*line;
    col+=sun*(.35*cold+.32*after)*star(rot(a,.365),.056);
    col+=gold*after*(.45*fire+.33*bell(length(tip)/.061));
    col+=gold*.32*glaze*bell((v.x-n*t)/.042)*bell(v.y/.036);
    color=vec4(col,1.);
}
