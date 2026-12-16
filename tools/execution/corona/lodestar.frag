#version 330
#include "common.glsl"
uniform sampler2D glass,battle,person,galaxy,cel;
uniform float t,src;
uniform int version;
uniform vec3 view;
uniform vec2 focus;

vec3 night(vec2 q){
    vec2 offset=rot((q-.5)*vec2(.727,.713),-.411+.007*src)*vec2(.83,1.)+.5;
    vec2 v=(offset-.5)*ASP;
    return texture(galaxy,offset).rgb+vec3(.79,.72,1.)*(dotstars(v,18.,44.)+.62*dotstars(v,33.,2.));
}

void main(){
    bool fast=version==0;
    float transit=S(4.,17.,t);
    float warm=S(6.,19.,t);
    float bloom=S(19.,27.,t);
    vec2 d=(uv-focus)*ASP;
    float r=length(d);
    vec2 h=rot(d,-.078+.18*S(14.,2.,t));
    vec3 ice=vec3(.52,.70,1.), gold=vec3(1.,.48,.15);
    vec3 beam=mix(ice,gold,warm);
    vec3 core=mix(vec3(.81,.87,1.),vec3(1.,.94,.71),warm);
    float breakOut=S(.1,3.,t)*S(8.,4.,t);
    float onset=S(0.,1.75,t);
    float radius=.058+.145*breakOut+.018*bell((t-9.)/2.6)+.026*bloom;
    if(version==2) radius*=1.-.47*bell((t-23.)/1.7);
    vec3 fire=core*(1.59*star(h*vec2(1.,.92-.35*warm),radius));
    fire+=beam*((.32+.32*warm)*bell(r/(.081+.042*bloom))+.56*bell(r/.034)+.105*bell(r/.32));
    fire+=core*(.49*bell(h.y/.0019)+.18*bell(h.y/.015))*bell(h.x/(.123+.18*bloom));
    fire+=beam*.235*bell(h.x/.005)*bell(h.y/.19);
    fire+=beam*.32*exp(-abs(r-.285*max(0.,t-2.))*69.)*breakOut;
    // Travel through the opening. Far stars slip past much slower than the shards.
    vec2 q=uv-.028*(1.-transit)*vec2(1.,1.);
    q=focus+rot((q-focus)*ASP,.095*(1.-transit))/ASP*(1.+.21*(1.-transit));
    vec3 bg=night(q)*(.41+.55*S(12.,25.,t));
    vec2 coord=(uv-view.yz)/view.x;
    vec4 a=texture(person,coord);
    if(any(lessThan(coord,vec2(0.)))||any(greaterThan(coord,vec2(1.))))a=vec4(0.);
    vec2 ray=d/max(.001,r);
    float rim=max(0.,a.a-texture(person,coord-ray*(.0055/ASP)).a);
    float skyEdge=max(0.,a.a-texture(person,coord+vec2(.002,-.003)).a);
    float light=S(.36,.01,r)*S(10.,16.,t)*.82;
    float first=fast?10.:(version==2?12.:14.);
    float front=1.72*S(first,26.,t);
    float roll=S(front+.275,front-.21,r);
    float shadow=S(9.,first+1.,t);
    float face=S(first+2.,first+7.,t);
    vec3 dark=a.rgb*vec3(.095,.093,.235)+vec3(.022,.018,.058);
    vec3 c=mix(dark,a.rgb*vec3(.83,.816,1.),.75*roll+.25*face);
    c+=beam*light*(.37+.33*lum(a.rgb));
    c+=vec3(.58,.67,1.)*skyEdge*(.18+.4*face);
    c+=rim*mix(vec3(.36,.33,.88),vec3(1.,.79,.42),warm)*(.33+.73*light);
    c+=gold*bell((r-front)/.18)*.25*lum(a.rgb)*S(10.,16.,t);
    c+=gold*.12*face*bell(length((uv-vec2(.60,.319))*ASP)/.23);
    if(version==2){
        float grace=S(.88,.53,uv.y-.25*(uv.x-.5));
        c*=mix(vec3(.21,.23,.47),vec3(1.),max(grace,S(20.,27.,t)));
        c+=core*rim*bell((r-front)/.38)*.46;
        c+=gold*.105*bell((r-.86)/.21)*bell((t-19.5)/2.5)*lum(a.rgb);
        shadow=S(9.+min(r,.95)*4.,13.+min(r,.95)*4.,t);
    }
    vec3 col=mix(bg,c,a.a*shadow);
    vec4 shard=texture(glass,uv);
    vec3 old=texture(battle,shard.xy).rgb;
    vec3 mirror=night(uv*1.18+shard.xy*.15);
    float silver=shard.a*S(0.,2.,t);
    vec3 pane=mix(old,mirror+vec3(.074,.057,.154),.96*S(5.,13.,t));
    if(version==2){
        vec4 echo=texture(person,vec2(.90-.56*shard.x,.05+.59*shard.y));
        pane+=vec3(.37,.38,.69)*echo.a*lum(echo.rgb)*S(8.,13.,t);
    }
    col=mix(col,pane,shard.b);
    col+=silver*mix(vec3(.88,.87,1.),ice,S(3.,10.,t));
    col+=fire*onset;
    if(version==2) col+=beam*bell((t-25.5)/1.1)*(.35*bell(r/.16)+.6*bell(h.y/.003)*bell(h.x/.44));
    color=vec4(mix(col,texture(cel,uv).rgb,S(24.,28.,t)),1.);
}
