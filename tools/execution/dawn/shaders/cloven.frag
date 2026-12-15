#version 330
#include "common.glsl"
uniform float depthPass;
#include "wheel.glsl"
#include "cut.glsl"
#include "fault.glsl"
#include "solstice.glsl"
#include "keystone.glsl"
#include "lucent.glsl"
#include "penumbra.glsl"
#include "starfall.glsl"
uniform float deepScale;
uniform vec2 city;
uniform float sunFlash;
uniform float fountain;
uniform float fadeNight;
uniform float pulse;
uniform float beacon;

vec3 goldRay(vec2 p,float h){
    float rho=length(p);
    float theta=atan(p.y,p.x);
    vec2 k=vec2(cos(theta),sin(theta));
    float r=wisps(k*vec2(18.,23.)+vec2(.027,.055)*time);
    float s=noise(rot(k,-.03*time)*vec2(72.,72.));
    return vec3(.72,.45,.19)*h*(.18+.66*r*r+.46*pow(s,5.))*exp(-rho*2.46);
}

void main(){
    vec2 p=rot((uv-.5)*ASP,-turn)/zoom+shift*ASP;
    vec2 origin=(fracture-.5)*ASP;
    vec2 q=rot(p-origin,slope);
    float w=1./resolution.y/zoom;
    float x=q.x;
    float d,h,k,bend,mark,y;
    banks(q,d,h,k,bend,mark,y);
    vec2 bent=bendPlane(q,d,h,k,bend,mark,y);
    if(accel>1.5)bent+=tug(q,d,k,y);
    vec2 sphere=rot(bent,-slope)+origin;
    vec2 cloudUV=vec2(.5+p.x/ASP.x,.99*uv.y/horizon);
    vec3 col=universe(cloudUV,sphere,shutter);
    if(accel>.5)col=mobiles(col,sphere,d,mark,k,y);
    float delta=max(0.,d);
    float rt=exp(-delta*6.15);
    float rim=exp(-delta*45.);
    float surface=crack*S(w,-w,d);
    float propagation=S(1.34,-.94,1.49*(1.11-age)-x);
    surface*=1.-speed*(1.-propagation);
    col*=1.-crack*(.2*rt+.235*rim);
    col+=vec3(.089,.072,.218)*bend*rt*(.67+.32*sin(15.*x+k));
    // Cut through to the sunrise on the opposite side. The morning horizon is level.
    vec2 wrap=vec2(.627,.515)-vec2((uv.x-city.x)*ASP.x,(city.y-uv.y)) / (ASP*deepScale);
    wrap.y+=.034*S(50.,100.,age);
    vec2 z=vec2(wrap.x-.627,wrap.y-.515);
    vec2 opticalDepth=mix(vec2(.615,.514),vec2(.365,.475),step(vec2(0.),z));
    vec2 edge=opticalDepth*.62;
    vec2 overrun=max(abs(z)-edge,vec2(0.));
    vec2 lens=sign(z)*(min(abs(z),edge)+(opticalDepth-edge)*(1.-exp(-overrun/(opticalDepth-edge))));
    wrap=mix(wrap,vec2(.627,.515)+lens,opal);
    vec3 dawn=texture(cloudTex,clamp(wrap,.002,.998)).rgb;
    dawn=mix(dawn,clamp((dawn-.68)*vec3(1.19,1.24,1.12)+vec3(.618,.56,.54),.0,1.),opal);
    vec2 sunDelta=(uv-(city-vec2(0.,(.03+.034*S(50.,100.,age))*deepScale)))*ASP;
    float sun=length(sunDelta);
    float fire=1./(1.+sq(sun*5.));
    float corrugation=wisps(vec2(x*4.7+k*1.84,k+time*.17));
    float r1=noise(vec2(13.1*x+k*6.,k+time*.28));
    float thickness=(.019+.161*opening)*(.70+.44*corrugation+.145*k-.11*x);
    thickness*=.81+.37*r1-.09*sin(18.*x+.3);
    thickness=mix(thickness,(.018+.057*opening)*(.84+.12*corrugation+.084*k-.04*x+.025*r1),opal);
    thickness*=1.+day*(.33+.32*sin(x*7.36+.35)+.22*corrugation);
    float alpine=tempest>1.5?S(16.,57.,age):0.;
    float strata=breakage(x,k);
    thickness*=1.+alpine*(.04+.55*strata+.144*k-.17*sin(5.*x+1.37*k));
    if(tempest>2.5)thickness*=1.-.182*alpine;
    if(depthPass>5.5){
        float peel=S(18.,53.,age)*S(94.,71.,age);
        float edge=sin(x*6.66+.13*age)*.51+.36*sin(x*12.7-.047*age);
        float facet=fract(x*3.98+.66*k);
        float thin=S(.0,.97,abs(facet-.56)*2.);
        thickness*=1.+peel*(.38*edge+.14*thin-.09*k);
    }
    float ledge=min(max(.0005,h*.67),thickness);
    float inner=d+ledge;
    float frac=sat(-d/max(.00003,ledge));
    float fireWidth=.11+.34*heat;
    float breakthrough=S(22.+17.*abs(x-.002)-5.*mark,35.+32.*abs(x-.003),age);
    float threads=bell((x-(.018+.55*S(30.,62.,age)))/fireWidth);
    float leak=heat*(.42+.44*threads+.25*corrugation);
    float anchor=tempest>2.5?beacon:0.;
    float gleam=S(15.,34.,age)*(.11+.89*bell((x-.012-anchor)/(.023+.067*S(15.,37.,age))));
    float gold=sat(leak*.55+.72*breakthrough+.35*gleam);
    vec3 carbon=vec3(.005,.001,.016);
    vec3 amber=vec3(1.,.472,.125);
    vec3 pearl=vec3(1.,.799,.445);
    // Two displaced planes of basalt glass. Each wall has a broken edge which projects into the light.
    float v=x*14.+(.26+.61*r1)*frac+.14*k;
    float hash1=hash(vec2(floor(v),k));
    float bevel=step(fract(v),frac*.88);
    float fine=fract(3.12*v-frac*.4);
    float base=.23+.39*hash1+.26*bevel+.055*step(.39,fine);
    base=mix(base,.32+.21*corrugation+.052*bevel+.17*hash1+.05*step(.48,frac),opal);
    float ridges=smoothstep(.02,.18,frac)+smoothstep(.14,.43,frac)+step(.88,frac);
    vec3 rock=mix(vec3(.026,.015,.087),vec3(.245,.132,.305),base)*(.6+frac);
    rock*=.21+.33*crack+.26*ridges;
    rock+=amber*(.16+.78*r1)*(.09+.79*base)*gold*(.16+.19*ridges+.62*sq(frac));
    rock+=pearl*(.56+.44*base)*gold*pow(frac,5.)*(.25+pow(corrugation,3.));
    rock+=pearl*S(.04,.0,abs(frac-.22))*leak*(.1+.22*hash1);
    rock*=S(8.,32.,age);
    rock+=opal*vec3(.65,.33,.089)*sat(.45+.53*frac)*gold*(.16+.76*base+.37*sq(r1));
    if(day>0.){
        // Project the night paint over the chamfer. A narrow band of rock is left unlit.
        float chisel=frac+.044*hash1+.033*mark;
        float grooves=step(.405,fract(v*1.31+.27));
        float dark=S(.52,.18,chisel);
        float pit=S(.72,.0,frac)*S(.33,.66,frac);
        vec3 lamina=vec3(.66,.354,.183)*gold*(.21+.56*hash1+.17*grooves);
        vec3 chips=mix(rock*.66+lamina*.36,vec3(.021,.011,.07)+col*.178,dark);
        chips+=vec3(.98,.501,.146)*gold*(.53*bell((chisel-.358)/.038)+.11*bell((chisel-.54)/.021));
        chips+=rock*.054*step(.84,fine);
        chips*=1.-.53*pit;
        rock=mix(rock,chips,day*bend);
    }
    if(tempest>1.5)rock=cliffs(rock,col,x,k,frac,min(.31,w/max(.001,ledge)),gold,alpine,ledge);
    vec3 near=mix(carbon,rock,.97);
    vec3 beyond=mix(carbon,amber*(.4+.55*pow(corrugation,2.)+.49*threads),gold);
    beyond=mix(beyond,dawn*vec3(.997,.973,.99),S(.018,.95,breakthrough));
    beyond+=pearl*(1.-breakthrough)*gleam*.85;
    beyond+=vec3(.9,.57,.215)*fire*sunFlash*.37;
    if(day>0.){
        vec3 tint=vec3(1.024,.984,.948);
        float sunspot=S(.28,.051,sun);
        float dull=S(67.,96.,age);
        vec3 cloud=mix(dawn*tint,vec3(1.23,1.14,.875),.26*sunspot);
        cloud*=mix(vec3(1.),vec3(.872,.79,.747),dull*.73*(1.-sunspot));
        cloud+=vec3(.901,.43,.096)*fire*.185;
        beyond=mix(beyond,cloud,day*S(.17,.95,breakthrough));
    }
    vec3 cut=mix(beyond,near,S(-w,w,inner));
    col=mix(col,cut,surface);
    // Star fields stretch right up to the edge and are lit from inside.
    float wire=bell(d/(.00072+w*.49))+.13*bell(d/.0035);
    float line=bell(inner/(.0011+w*.5+.0015*opening));
    float tip=bell((x-.052-anchor)/.022)*bell(y/.064);
    float lacing=wisps(vec2(x*24.+k*4.-1.02*time,frac*1.05));
    col+=wire*crack*mix(vec3(.122,.113,.354),pearl,heat)*(.26+.86*lacing);
    col+=line*gold*pearl*(.2+1.2*lacing);
    col+=amber*gold*.13*exp(-abs(inner)*52.);
    col+=gold*vec3(.37,.128,.039)*exp(-abs(d)*12.)*(.13+.67*r1);
    col+=amber*pow(lacing,2.)*bell(inner/.007)*gold;
    col+=tip*gleam*pearl*(1.-opal*S(43.,62.,age));
    // The shell masks broad shafts and narrow streaks that have a common vanishing point.
    float proj=(x-.091)/max(.3,.84-y*.57);
    float beam=wisps(vec2((proj+.24*k)*6.-.09*time,k*.183));
    float comb=noise(vec2(proj*67.+.5*time+1.7*k,k));
    float shafts=(.065+.33*sq(beam)+.115*pow(comb,4.))*exp(-delta*3.65);
    col+=gold*vec3(.92,.49,.237)*(1.-surface)*shafts*(.53+1.24*bend);
    col+=goldRay(sunDelta,sunFlash*2.3*(1.-.85*surface));
    col+=opal*(goldRay(sunDelta,sunFlash*1.3*(1.-surface))+.28*vec3(1.,.57,.135)*exp(-abs(d)*12.)*gold);
    col+=flare*vec3(.98,.862,.65)*(bell(y/.0035)+.58*bell(y/.016)+.29*bell(y/.095));
    if(speed>.0){
        float dash=1.49*(1.11-age)-x;
        float light=bell(dash/.11)*bell(y/.025);
        col+=vec3(.884,.853,1.)*light*1.43;
        col+=vec3(.523,.291,1.)*flare*bell(y/.051)*(.72+.57*sin(x*9.+age*.7));
        col+=vec3(.774,.735,.99)*bell(y/.0024)*bell(dash/.74);
    }
    float fog=S(.78,.99,cloudUV.y);
    vec3 bank=texture(nightTex,clamp(cloudUV,vec2(.0),vec2(1.))).rgb;
    bank=bank*vec3(.95,.97,1.05)+gold*vec3(.2,.125,.103)*(.35+.89*fire);
    col=mix(col,bank,fog*(1.-.96*surface));
    col+=vec3(1.,.8,.43)*sunFlash*.52*bell(sunDelta.y/.0025)*exp(-abs(sunDelta.x)*4.1);
    col+=pearl*sunFlash*.16*fire;
    col+=vec3(.59,.34,.16)*exp(-abs(y)*3.)*heat*(1.-.85*surface)*.45;
    if(tempest>1.5){
        float lum0=bell(d/.153);
        float sky0=alpine*(1.-surface);
        float cooled=sky0*(.52+.48*(1.-lum0));
        col*=vec3(1.)-cooled*vec3(.419,.34,.104);
        col+=sky0*vec3(.042,.031,.151)*lum0;
        float notch=pow(noise(vec2(proj*18.-.063*age,k*2.7)),4.);
        float lance=pow(noise(vec2((proj+.023)*7.56-.113*age,k)),2.);
        float path=pow(max(.0,1.-abs(x-.064)*.81),1.62);
        col+=sky0*pearl*(.27*notch+.125*lance)*exp(-delta*3.68)*(.83+.71*path);
        col+=sky0*vec3(.227,.118,.23)*bell(d/.077)*(.18+.538*lance);
        col+=sunFlash*alpine*pearl*.217*bell(sunDelta.y/.027)*bell(sunDelta.x/.61);
    }
    col+=pearl*sunFlash*star(sunDelta,.056+.038*pulse);
    if(tempest>=5.)col=solstice(col,q,sunDelta,d,inner,k,h,ledge,frac,w,gold,1.);
    if(depthPass>.5)col=lenticular(col,p,q,sunDelta,k,d,inner,h,ledge,frac,w,gold,dawn);
    if(depthPass>2.5)col=dawnCone(col,q,sunDelta,d,inner,h,ledge,y,frac,k,w,dawn);
    if(tempest>=6. && age>37.)col=keystones(col,q,age);
    // Last moment of the release is left to the separate skyline/reflection pass.
    col+=last*vec3(1.2,1.06,.79)*(.16+.72*fire+.33*bell(y/.105))*(1.-day*.956);
    col*=1.-day*sunFlash*(1.-surface)*(.13+.21*last);
    color=vec4(max(col,vec3(0.)),1.);
}
