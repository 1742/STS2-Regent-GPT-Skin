#version 330
#include "common.glsl"
uniform sampler2D paint;
uniform sampler2D figure;
uniform vec2 guard;
uniform vec2 point;
uniform vec2 center;
uniform vec2 source;
uniform float f;
uniform float size;
uniform float strength;
uniform float revision;
float alphaAt(vec2 v){return texture(figure,uv+v*size/ASP).a;}
#include "locks.glsl"

void main(){
    vec3 bg=texture(paint,uv).rgb;
    vec4 cel=texture(figure,uv);
    if(cel.a<=.0001){color=vec4(bg,1.);return;}
    vec2 pos=(uv-center)*ASP/size;
    vec3 pigment=cel.rgb/max(.03,cel.a);
    float density=lum(pigment);
    float ivory=S(.392,.736,density);
    float luminous=bell((density-.785)/.21);
    vec2 a=(point-guard)*ASP;
    vec2 b=rot((uv-guard)*ASP,-atan(a.y,a.x));
    float u=b.x/length(a);
    float blade=S(-.23,-.052,u)*S(1.07,.919,u)*S(.081,.019,abs(b.y)/size);
    float first=S(60.,52.,f);
    float wind=S(58.,81.,f);
    float peak=S(76.,92.,f);
    float bloom=S(81.,92.,f)*S(104.,94.,f);
    vec3 orange=vec3(1.086,.54,.207);
    vec3 sun=vec3(1.232,.913,.548);
    vec3 silver=vec3(.392,.421,.817);
    vec3 midnight=vec3(.081,.062,.193);
    // Return a cool silhouette in places where the hot edge had eaten into the blade.
    float contrast=first*blade;
    vec3 mineral=midnight+.411*silver*density+vec3(.37,.189,.226)*sq(density);
    vec3 original=vec3(.056,.028,.121)+pigment*vec3(.64,.48,.7)*max(.13,density*1.17);
    vec3 metal=mix(original,mineral,ivory*.48);
    float edge=alphaAt(vec2(0.,-.0045))+alphaAt(vec2(.0047,.0));
    metal+=sun*.48*S(1.9,1.19,edge);
    vec3 col=mix(bg,metal,contrast*.92);
    if(revision>43.5){
        // For a few exposures the blade and the inner world coincide exactly.
        // Preserve the two slits and the pinhole. The top plane faces the night.
        float side=b.y/size;
        float top=S(.005,-.002,side+u*.002);
        float bevel=S(.186,.644,abs(side)*26.+u*.25);
        float keep=S(-.002,.082,u)*S(1.03,.946,u);
        vec3 blue=vec3(.026,.022,.098)+vec3(.187,.131,.36)*density;
        vec3 lila=vec3(.124,.092,.271)+vec3(.41,.264,.661)*density;
        vec3 steel=mix(lila,blue,.89*top)+silver*(.04+.106*bevel);
        steel=mix(metal,steel,.865*keep);
        vec2 p=normalize(a);
        vec2 q=vec2(-p.y,p.x);
        float fleck=1.-alphaAt(vec2(q.x,q.y)*.002);
        float night=1.-alphaAt(-q*.002);
        steel=mix(steel,vec3(.037,.012,.087),.81*night*keep);
        steel+=keep*fleck*sun*.42;
        float overprint=S(60.,55.,f)*blade;
        if(revision>=45.)overprint*=.832;
        col=mix(col,steel,sat(overprint/strength));
    }
    // Key passes from the right side to the crown, reflection comes from the pool.
    vec2 ray=(source-uv)*ASP;
    vec2 r=normalize(ray+vec2(0.,-.048));
    vec2 down=normalize(ray+vec2(0.,.563));
    float heat=0.,chill=0.,leaf=0.;
    for(int j=0;j<8;j++){
        float i=float(j)/7.;
        vec2 k=rot(r,(.41*sin(13.78*i)));
        float p=.002+.038*i*i;
        heat+=(1.-alphaAt(k*p))*(1.-.37*i);
        chill+=(1.-alphaAt(-k*p))*(1.-.29*i);
        leaf+=(1.-alphaAt(down*p));
    }
    float line=1.-alphaAt(r*.0059);
    float reverse=1.-alphaAt(-r*.0044);
    float fringe=S(.38,3.4,heat);
    float seams=abs(density-lum(texture(figure,uv+r*.0061*size/ASP).rgb));
    float crease=S(.093,.45,seams)*ivory;
    float wave=pos.y-.21*pos.x-.095*sq(pos.x)-.153*luminous;
    float mark=S(79.,93.,f);
    float stripe=wave-.59+1.264*mark;
    float halfTone=S(-.015,.009,stripe);
    float glint=bell(stripe/.057);
    vec3 rim=(.177*line+.274*fringe+.121*crease+.046*heat)*mix(orange,sun,wind);
    vec3 counter=silver*(.128*reverse+.081*chill);
    // The wind lifts the silver locks into warm light. Then a distinct band
    // of reflected dawn travels up from her feet to repeat the profile shot.
    float fill=bell((pos.x-.068)/.357)*S(.26,-.21,pos.y);
    float light0=(.078+.227*ivory)*S(.179,.94,density);
    vec3 lit=rim*(.284+wind*.68+.157*bloom)+counter*(1.-.76*peak);
    lit+=orange*fill*light0*(.25+.41*wind+.86*bloom);
    lit+=sun*.021*ivory*leaf*(.36+.79*wind);
    lit+=orange*ivory*(.196*halfTone+.124*glint)*bloom;
    lit+=sun*glint*(.061+.119*luminous)*bloom;
    col+=lit*(1.-blade)*(1.-.55*first);
    col=mix(col,col*vec3(.87,.811,.909)+midnight*.145,(1.-ivory)*.43*wind*(1.-.744*fringe));
    if(revision>=105.)col=combLight(col,pigment,pos,density,r,revision,blade);
    color=vec4(mix(bg,col,cel.a*strength),1.);
}
