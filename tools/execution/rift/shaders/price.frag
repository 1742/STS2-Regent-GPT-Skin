#version 330
#include "common.glsl"
uniform sampler2D lake,surge;
uniform float horizon, realFrame,spire,tail;
uniform vec3 projection;
uniform int wet;
uniform float columnShade;
vec4 projectionAt(vec2 p,float shore){
    vec2 coord=(p-vec2(.584,shore))/projection.xy+vec2(projection.z,.941);
    vec4 col=texture(surge,coord);
    float a=S(.0,.043,coord.x)*S(1.,.948,coord.x)*S(.0,.013,coord.y)*S(1.,.953,coord.y);
    vec3 body=col.rgb/max(.001,col.a);
    float face=lum(body);
    float gold=body.r-.95*body.b;
    float warm=sat(gold*1.2);
    vec3 dark=mix(vec3(.076,.032,.131),vec3(.426,.119,.211),S(.0,.536,face));
    vec3 edges=mix(vec3(.969,.268,.07),vec3(1.37,1.067,.576),S(.311,.799,face));
    vec3 tint=mix(dark,edges,S(.176,.644,face));
    tint=mix(tint,vec3(1.266,.351,.049),warm*.69);
    tint+=vec3(1.241,.63,.27)*(.417*bell((p.x-.584)/.221)+.111*face);
    return vec4(tint,a*col.a);
}
void main(){
    float t=realFrame;
    vec2 p=uv;
    float h=p.y-horizon;
    vec2 d=(p-vec2(.584,horizon+.079))*ASP;
    float b=length(d);
    vec2 dir=d/max(.001,b);
    float age=S(275.,282.,t);
    float strength=S(278.,285.,t);
    float mirror=bell(h/.123);
    float motion=(t-275.)*.082;
    vec2 lead=vec2(t*.051,-t*.081);
    float noise0=wisps(p*vec2(22.,34.)-lead);
    float detail=wisps((p-dir*.024*motion)*vec2(71.,156.)+lead*.19);
    vec2 r=vec2(d.x,d.y*3.);
    float radial=length(r);
    float cx=bell((radial-.78*motion)/.207);
    float parallel=bell((b-.42*motion)/.217);
    float frame=S(-.367,-.182,h)*S(.384,.28,h);
    float broken=(.388*cx+.57*parallel+.19*mirror+.316*strength)*frame;
    float near=S(.061,.17,h);
    float wind=(noise0+.573*detail-.72);
    float waterdetail=(.56+.44*detail)*(.47+.61*noise0);
    vec2 distort=vec2((noise0-.5)*.037,(detail-.5)*.012+wind*.026);
    vec2 q=p+(age*broken+.13*age*near)*distort*(.431+.57*near);
    vec3 c=texture(lake,q).rgb;
    vec3 c1=textureLod(lake,q,2.4).rgb;
    c=mix(c,c1,age*.21*broken);
    vec3 foam=vec3(1.07,.92,.78);
    vec3 red=vec3(.859,.183,.095);
    if(wet>0){
        float anchor=horizon+.097+.076*strength;
        if(wet==2)anchor=horizon+.082;
        if(wet==3)anchor=horizon+.126+.039*strength;
        vec4 high=projectionAt(uv,anchor);
        vec4 echo=projectionAt(vec2(q.x,anchor-.74*(p.y-anchor))+.673*distort,anchor);
        float lit=wet==1?.72:wet==2?.51:.426;
        if(wet>=4){
            lit=wet==4?.594:.479;
            float z=lum(high.rgb);
            vec3 prism=mix(vec3(.089,.04,.107),high.rgb,S(.197,.805,z));
            high.rgb=mix(high.rgb,prism,.83);
            high.rgb*=mix(vec3(.77,.75,.78),vec3(1.,.941,.876),S(.413,.978,z));
        }
        float vis=S(277.,283.,t);
        float split=bell((p.x-.584)/.136);
        c=mix(c,echo.rgb*vec3(.92,.843,.817),echo.a*.47*vis*near);
        c=mix(c,high.rgb,high.a*lit*vis*(1.-.54*split));
        c+=foam*(.387*high.a+.21*echo.a)*split*vis;
    }
    // The front edge of the disturbance throws a veil of backlit spray.
    vec3 mist=mix(red,foam,S(.24,.628,waterdetail)*.84);
    float depth=bell((uv.x-.584)/.714);
    float mistgap=parallel*S(-.48,.24,h)*pow(sat(noise0+.12),2.);
    float front=bell((radial-motion+.127*wind)/.071);
    float storm=(.231*broken+.397*mistgap+.151*mirror+.132*front)*waterdetail;
    vec3 glitter=.47*mix(vec3(.664,.346,.236),foam,waterdetail+.173);
    c+=age*mist*storm;
    c+=age*glitter*(.31*mistgap+.284*front+.293*mirror);
    vec3 beam=mix(textureLod(lake,uv,4.37).rgb,textureLod(lake,uv,6.).rgb,.46);
    vec3 rec=min(beam,vec3(1.543));
    c+=age*vec3(1.,.791,.559)*rec*storm*.24;
    // Rolling reflected edges break up on the water instead of making a second hard silhouette.
    c*=1.-age*.119*near*(1.-S(.0,.19,abs(d.x)));
    if(columnShade>.0){
        float active=S(277.,282.,t)*columnShade;
        float head=bell((p.x-.584)/.271);
        float delta=S(-.391,.067,h);
        float ink=bell(h/.152);
        vec3 faded=c-vec3(1.,.888,.682)*(age*storm*.138+.128*head*ink*waterdetail);
        faded*=vec3(1.,.96,.918)-.139*vec3(.87,.969,.624)*delta;
        float m=max(max(faded.r,faded.g),faded.b);
        float k=1./(1.+.197*max(.0,m-.621));
        c=mix(c,max(vec3(.0),faded*k),active*(.627+.319*delta));
    }
    color=vec4(c,1.);
}
