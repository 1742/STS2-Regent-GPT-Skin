#version 330
#include "common.glsl"
uniform sampler2D plate;
uniform sampler2D swordTex;
uniform sampler2D gripTex;
uniform vec2 anchor;       // the four-point opening, in screen coordinates
uniform float reach;      // projected length in screen-height units
uniform float bank;
uniform float hinge;
uniform float yaw;
uniform float t;
uniform float gap0;
uniform float gap1;
uniform float gleam;
uniform float sweep;
uniform float temper;
uniform float detail;
uniform float contour;
uniform float handMix;
uniform float portrait;
uniform float macro;
uniform float focusFalloff;
uniform float waterAt;
uniform float firstRing;
uniform float secondRing;
uniform float silver;
uniform float facetAngle;

#include "mineral.glsl"
// Ray through the pixel meets the plane of a blade section. The projected
// distance to the tip, and its local incidence, change independently.
vec2 project(vec2 xy,float gap,int i,out float glancing){
    float turn=bank+gap*(i==1?.16:-.198);
    float tilt=clamp(hinge+gap*(i==1?.817:-1.7),-1.01,1.012);
    float drift=(i==1?-.129:.187)*gap;
    float ca=cos(yaw);
    float sa=sin(yaw);
    float cb=cos(tilt);
    float sb=sin(tilt);
    mat3 axes=mat3(vec3(ca,0.,sa),vec3(-sa*sb,cb,ca*sb),vec3(-sa*cb,-sb,ca*cb));
    float cen=i==0?0.:(i==1?.371:.62);
    vec2 point=vec2(cen*ca,0.)/(1.+cen*sa)+vec2(gap*(i==1?.123:.24),drift);
    vec2 rel=rot(xy/reach-rot(point,bank),-turn);
    rel+=vec2(cen*ca,0.)/(1.+cen*sa);
    vec3 ray=vec3(rel,1.);
    float proj=max(.12,dot(ray,axes[2]));
    vec3 local=transpose(axes)*(ray*(axes[2].z/proj)-vec3(0.,0.,1.));
    glancing=proj;
    return vec2(local.x*1000.+227.,local.y*1000.);
}
#include "ingot.glsl"
vec4 piece(vec2 st,float gap,int part,vec3 view,out vec3 bloom){
    if(carat>.5&&part>0)return spinning(st,part,bloom);
    bloom=vec3(0.);
    vec2 delta=(st-anchor)*ASP;
    float incidence=0.;
    vec2 coord=project(delta,gap,part,incidence);
    float u=coord.x,y=coord.y;
    float w=widthAt(u);
    float px=clamp(1000./(reach*resolution.y*max(.36,incidence)),.047,2.3);
    float first=u+1.1*y;
    float second=u+1.065*y;
    float edgeSide=part==0?max(168.-u,(first-488.)*.684):(
        part==1?max((502.-first)*.684,(second-714.)*.684):max((727.-second)*.684,u-997.));
    vec2 aperture=vec2((u-227.)*.968,y);
    float hole=voidStar(aperture,vec2(33.-4.*portrait,22.+1.1*portrait),vec2(5.1+.44*portrait,4.2+.92*portrait));
    float d=max(max(abs(y)-w,edgeSide),-hole);
    float alpha=feather(d,px);
    float lower=S(-.63*px,.63*px,y);
    float ridge=bell(y/(.41+.22*px));
    float v=(u+1.21*y)*.01576;
    float side0=fract(v),side1=fract((u-2.3*y)*.01103+.37);
    float face0=step(.43,fract(v*.775+.34));
    float facet=(.24*step(side1,.45)+.13*step(side0,.51)+.28*face0);
    facet+=.164*step(.4,fract((u+3.5*y)*.0069+.067))+.06*sin(.069*u);
    float band=pow(max(0.,cos(v*4.1+y*.013+1.)),12.);
    float y0=abs(y)/max(w,.001);
    float g=S(.63,.91,incidence);
    vec3 cold=mix(vec3(.475,.356,.756),vec3(.737,.69,.985),facet);
    vec3 bright=mix(vec3(.795,.801,1.),vec3(1.,1.,1.14),facet);
    vec3 tint=mix(bright,cold,lower);
    tint*=vec3(.883,.924,1.)*(.74+.26*g);
    tint+=vec3(.085,.073,.08)*ridge+vec3(.133,.095,.26)*pow(sat(y0),4.);
    vec2 normal=rot(vec2((face0-.5)*.8,.3-lower)*.036*sat(reach*.42),bank);
    vec3 through=texture(plate,st+normal/ASP).rgb;
    tint=mix(tint,through*vec3(.78,.72,1.18),(.036+.137*portrait)*(.64+.65*lower));
    tint+=vec3(.033,.028,.047)*band;
    vec3 fire=vec3(1.07,.772,.444);
    float shine=bell((u+y*1.43-sweep)/62.);
    float glint=bell((u-1.07*y-sweep)/10.);
    float hot=firstRing*exp(-abs(first-495.)*.052)+secondRing*exp(-abs(second-720.)*.052);
    float glow=hot+temper*(shine*.49+.042)+gleam*.217;
    float bevel=max(max(abs(y)-(w-1.),edgeSide+2.1),-hole+1.2);
    float cut=S(-.37*px,.58*px,bevel);
    vec3 edge=mix(mix(vec3(.43,.365,.728),vec3(1.,.932,1.),sat(.96-lower+.54*facet)),fire,sat(glow*.62));
    tint=mix(tint,edge,cut);
    tint+=fire*(.74*glow+temper*glint*.8)*(.88+.17*lower);
    tint+=vec3(.12,.096,.175)*bell((d+.05)/(.38+px*.5));
    if(facetAngle>.5 && portrait>.01 && part==0){
        // Refracted light moves at a different speed on the four inside walls.
        float x=u-227.;
        float polish=S(1.72,1.54,hole)*S(-.1,.42,hole);
        vec2 facetN=normalize(vec2(dFdx(hole),dFdy(hole))+vec2(.000001));
        float angleNow=bank+.243+.32*hinge;
        vec2 inc=vec2(cos(angleNow),sin(angleNow));
        float depth=dot(facetN,inc);
        float side=step(0.,depth);
        float gloss=bell((depth+.032)/.24)*S(0.,.4,abs(depth)+.24);
        float spec=x-.63*y+(macro>.5?14.-1.88*t:31.-1.37*t);
        float lip=bell((hole-.347)/.173);
        float xlight=bell(spec/.92)+.41*bell((spec+2.5)/.44);
        vec3 inky=vec3(.32,.197,.604), opal=vec3(.707,.759,1.);
        vec3 metal=mix(inky,opal,side+.179*abs(depth));
        metal+=vec3(.47,.376,.389)*S(.493,.874,hole);
        metal+=vec3(.17,.158,.292)*gloss;
        metal+=lip*vec3(.694,.59,.544);
        if(facetAngle>=2.){
            // Interpolate between bevel faces with an analytic, anti-aliased join.
            float face=S(-px,px,abs(aperture.x)*.917-abs(y));
            float azi=mix(-sign(x),-.18*sign(x),face)+.37*sign(y)*face;
            metal=mix(inky,opal,S(-.56,.28,azi)*.829)+vec3(.18,.15,.213)*lip;
            polish*=(.492+.094*lower)*S(1.09,.857,hole);
            xlight*=.69;
        }
        tint=mix(tint,metal,.684*polish);
        tint+=vec3(.74,.658,.591)*xlight*(.397*polish+.09*exp(-max(.0,hole)*.15));
        vec2 spectral=rot(vec2(x,y),bank);
        float hairline=spectral.x+.261*spectral.y-.021*sq(spectral.y)+2.5-t*.566;
        float spring=step(.0,y)*S(2.,6.,hole);
        tint+=vec3(.166,.127,.189)*bell(hairline/.541)*spring;
        tint+=vec3(.065,.111,.267)*bell((hairline+.46)/1.26)*spring;
    }
    if(part==0) {
        // Handle and guard use the selected artwork. Keep the hole analytic at macro scale.
        vec2 spriteUV=vec2(u/1000.,(y+80.)/160.);
        vec4 sprite=texture(swordTex,spriteUV);
        float inside=S(159.,151.,u)*S(.0,.72,u)*S(80.,79.,abs(y))*S(8.,7.,abs(y));
        vec4 copper=vec4(sprite.rgb*vec3(.99,.93,1.11),sprite.a*inside);
        tint=mix(tint,copper.rgb,copper.a);
        alpha=max(alpha,copper.a);
        vec2 base=vec2(u,abs(y));
        float fork=tri(base,vec2(96.,-.22),vec2(138.,23.7),vec2(127.,-.22));
        float inner=tri(base,vec2(105.,.13),vec2(132.5,17.9),vec2(124.,.14));
        float left=tri(base,vec2(96.,-.09),vec2(156.,12.),vec2(162.,-.09));
        float leftIn=tri(base,vec2(112.,-.08),vec2(154.,6.),vec2(161.,-.08));
        vec3 gold=mix(vec3(.875,.552,.159),vec3(1.05,.899,.466),S(.0,-1.,y));
        vec3 violet=mix(vec3(.266,.16,.425),vec3(.36,.227,.611),S(.0,-1.,y));
        tint=mix(tint,mix(gold,violet,feather(inner,px)),feather(fork,px));
        tint=mix(tint,mix(gold,violet,feather(leftIn,px)),feather(left,px));
        alpha=max(alpha,feather(min(fork,left),px));
        float edge0=voidStar(coord-vec2(165.,0.),vec2(32.,77.),vec2(11.,10.));
        tint=gilded(coord-vec2(165.,0.),gleam,px,tint);
        alpha=max(alpha,feather(edge0,px));
        if(handMix>0.){
            // Foreground fingers filmed with the hilt, projected onto the same coordinates.
            vec2 gp=(vec2(1164.,550.)+vec2((u-165.)*6.46,y*6.17))/vec2(1672.,941.);
            vec3 z=texture(gripTex,gp).rgb;
            float grip=1.-S(.005,.649,z.g-z.r);
            grip*=S(.02,.03,gp.y)*S(.99,.98,gp.y)*S(110.,100.,u)*S(-.08,.013,gp.x);
            tint=mix(tint,z*vec3(.831,.769,.989),grip*handMix);
            alpha=max(alpha,grip*handMix);
        }
    }
    float nearLight=exp(-max(0.,d)*.051);
    bloom=nearLight*(fire*(glow*.54+temper*glint*.17)+vec3(.103,.074,.219)*.37);
    bloom+=vec3(1.,.84,.61)*(.28*hot+.09*temper*shine)*exp(-max(0.,d)*.024);
    return vec4(tint,alpha);
}
void main(){
    vec3 outCol=texture(plate,uv).rgb;
    vec3 glow=vec3(0.);
    for(int i=2;i>=0;i--){
        vec3 extra;
        vec4 blade=piece(uv,i==0?0.:(i==1?gap0:gap1),i,outCol,extra);
        outCol=mix(outCol,blade.rgb,blade.a);
        glow+=extra;
    }
    vec2 q=(uv-anchor)*ASP;
    outCol+=glow*(1.-silver);
    if(carat>1.5&&silver<.5){
        for(int i=0;i<2;i++){
            float r=i==0?.268:.493;
            vec2 center=rot(vec2(r*cos(yaw)/(1.+r*sin(yaw)),0.),bank)*reach;
            vec2 a=rot(q-center,-bank);
            float d=length(a);
            float w=i==0?firstRing:secondRing;
            if(carat>2.5)w*=S(-1.24,-.05,t-(i==0?7.:11.));
            vec3 ivory=vec3(1.14,.811,.429);
            float stripe=bell((a.x+1.17*a.y)/.0044)*bell(a.y/.108);
            float halo=bell(d/.125);
            float glint=bell(a.y/.0017)*bell(a.x/.317);
            outCol+=ivory*w*(.44*halo+.78*glint+.38*stripe+.85*star(rot(a,-.127),.123));
            if(carat>2.5){
                float f=t-(i==0?7.:11.);
                float age=S(-.11,5.,f);
                vec2 lens=rot(a,1.060);
                lens.y*=2.18;
                float front=length(lens)-.164*sqrt(age);
                float arc=bell(front/.0015);
                arc*=S(.183,.045,abs(lens.y))*S(0.,1.26,f)*S(4.93,1.25,f);
                outCol+=ivory*(.293*arc+.121*bell(front/.038)*w);
            }
        }
    }
    outCol+=vec3(1.08,.84,.439)*star(rot(q,-bank),min(.165,reach*.044))*gleam;
    color=vec4(outCol,1.);
}
