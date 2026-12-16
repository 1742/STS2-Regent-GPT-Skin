#version 330
#include "common.glsl"
#include "../../rift/shaders/carousel.glsl"
#include "../../rift/shaders/gravity.glsl"
#include "../../rift/shaders/longitude.glsl"
uniform int debug;
uniform float thickness, pressure, beam, thunder, eclipse;
uniform float rippleFlash;
#include "../../rift/shaders/highcloud.glsl"
#include "../../rift/shaders/jet.glsl"
vec3 heatDusk(Gap g,vec2 di){
    vec2 p0=vec2(g.s-(peakX-.5)*ASP.x,g.h);
    float lean=.113+.134*core;
    vec2 p=rot(p0,-lean);
    float h=sector==0?.621:.484;
    p.y-=.004+.038*heatIn-.022*core;
    float depth=S(.01,.285,abs(p.y));
    float r=length(p);
    // Camera rises under the ceiling, distant light staying on its own horizon.
    vec2 coord=vec2(p.x*.42,p.y*1.27);
    coord.x+=(-.067*coord.x+.025)*depth*lip+.008*core;
    coord+=vec2(.539,h);
    coord.x+=.017*depth*(1.-core);
    vec3 tex=texture(furnace,coord).rgb;
    float value=lum(tex);
    float lightbeam=bell((p.y+.004)/(.029+core*.047))*bell(p.x/.486);
    float seam=bell(p.y/.0043)*bell(p.x/.486);
    float orange=tex.r;
    float chroma=tex.r-tex.g;
    vec3 base=tex*vec3(1.05,1.032,1.028);
    base.g+=tex.r*(.059+.31*pow(value,1.37))*(.625+.66*core);
    base.b+=tex.g*tex.g*.162*core;
    vec3 gold0=vec3(1.,.615,.175);
    vec3 gold1=vec3(1.,.767,.398);
    vec3 gold2=vec3(1.,.859,.688);
    // Detail stays legible on both sides of the disappearing horizon.
    float edge=abs(g.inner);
    float light=bell(p.y/.092)*(.117+.771*bell(p.x/.27));
    float shot=.34*seam+.211*lightbeam;
    float far=bell((p.x+.054)/(.081+.245*core));
    vec3 distant=base*(.72+.58*value+.116*core);
    distant+=gold0*shot*sqrt(.14+value);
    distant+=gold1*light*(.21+.513*value+.471*core);
    distant+=gold2*(.46+.71*core)*far*lightbeam;
    float sweep=wisps(vec2(p.x*11.15+forceFrame*.003,p.y*25.73+.4));
    float hush=wisps(vec2(p.x*5.42+forceFrame*.004,p.y*53.-.79));
    distant*=.804+.27*sweep+.087*hush;
    distant+=gold2*bell(p.y/.0037)*(.38+.79*core)*bell(p.x/.154);
    // Small hot points under the distant ceiling suggest depth even at a narrow angle.
    float debris=dotstars(vec2(p.x,p.y*2.1)+vec2(-.006,.012)*forceFrame,17.,112.);
    float jet=bell(p.x/.029)*(.15+.51*core)*light;
    distant+=vec3(1.,.78,.37)*(debris*(.57+.57*value)+jet);
    float amber=.16+.84*S(-.032,.129,value);
    float edgeDarken=1.-thickness*(1.-.68*core)*exp(-edge/(.0025+.016*heatIn));
    return max(distant,.0)*gainDusk*edgeDarken;
}

void main(){
    Gap m=sheets(uv);
    vec2 dv=curvature(m);
    float aa=1.054/resolution.y;
    float A=S(aa,-aa,m.dark);
    float B=S(aa,-aa,m.inner)*S(.0,.001,bRadius);
    if(debug==1||debug==2)dv=vec2(0.);
    vec3 cold=heavens(uv,m,dv);
    float j=slashTime;
    float L=lum(cold);
    vec2 path=(uv-epicenter)*ASP;
    float r=length(path)+.0001;
    vec2 radial=path/r;
    float omega=atan(radial.y,radial.x);
    float heat=heatIn;
    float hot=core;
    float distance=max(.0,m.inner);
    float rim=max(.0,-m.dark);
    float notHot=1.-hot;
    float right=S(-.51,.74,m.s);
    float strand=wisps(vec2(m.s*4.-j*.004,m.h*27.-.14));
    float strand2=wisps(vec2(m.s*16.-.61*j*.004,m.h*49.));
    float fs=m.h-(m.lower+m.upper)*.5;
    float side=sign(fs);
    float tip1=1.-S(.02,.24,m.s-leftEnd);
    float gapSize=max(.00004,m.lower-m.upper);
    float innerDepth=.002+.61*gapSize;
    float thicknessM=exp(-rim/(.511*innerDepth+.002));
    float wallAlpha=thicknessM*(.47+.53*strand)*(.59+.46*right);
    // Fine radial ink on the occluding slab catches cold light and the hot return separately.
    float lines=wisps(vec2(m.s*.88,-.6*m.s+rim*207.));
    float os=bell((rim-.006)/.004);
    float bed=clamp((strand*.43+.41*strand2+.71*lines)-.66,.0,.47);
    vec3 black=vec3(.004,.0021,.012)+vec3(.007,.002,.018)*(1.-thicknessM);
    black+=vec3(.071,.068,.173)*(.14+bed+.17*os)*wallAlpha*S(179.,202.,j);
    float amberLayer=exp(-distance/(.01+.042*heat+.041*hot));
    float amberBleed=exp(-distance/(.046+.089*heat));
    float thicknessLocal=m.dark<.0?.78:1.;
    float firelit=sat(.5+.6*strand+.24*strand2);
    vec3 copper=vec3(1.,.41,.135);
    vec3 gild=vec3(1.,.744,.379);
    vec3 sunlight=vec3(1.,.876,.62);
    float lid=max(.02,.56+side*.44);
    black+=copper*heat*amberLayer*(.049+.147*bed+.031*os)*(1.+hot)*firelit;
    black+=vec3(.612,.088,.043)*amberBleed*heat*wallAlpha*bed;
    float pressureEdge=exp(-abs(m.dark)/.016)*(.13+.87*m.ramp)*distortion;
    cold+=vec3(.098,.157,.236)*pressureEdge*(.72+.32*L);
    float above=S(horizon+.008,horizon-.16,uv.y);
    float blanket=exp(-abs(horizon-uv.y)/.072);
    cold*=.62+.38*above;
    cold+=vec3(.112,.071,.137)*blanket;
    cold+=vec3(.115,.044,.012)*heat*amberBleed*strand;
    vec3 deep=realm==0?heatDusk(m,dv):abyssal(m);
    vec3 env=mix(cold,black,A);
    env=mix(env,deep,B);
    // Returning light grows into a volume. Keep the dark mouth plainly visible for a full beat.
    float source=bell(r/(.097+.41*hot));
    float spark=bell(r/(.009+.042*heat));
    float first=S(197.,203.,j);
    float ignite=S(198.,201.,j)*S(212.,204.,j);
    vec3 emitted=vec3(0.);
    emitted+=sunlight*ignite*bell(r/.0031)*1.32;
    emitted+=gild*first*(.31+.72*ignite)*spark;
    emitted+=copper*amberLayer*(.019+.093*heat+.33*hot)*heat*firelit;
    float central=bell(r/(.091+.63*hot));
    emitted+=gild*hot*amberBleed*(.547*source+.121*firelit)*(.648+.37*hot);
    float pierce=bell(dot(path,m.normal)/(.00136+.0036*hot))*exp(-abs(dot(path,m.axis))*4.);
    emitted+=(.18*sunlight*pierce+.14*copper*source)*first;
    float beams=noise(radial*14.-vec2(.31,.118)*j*.033);
    float beam2=noise(50.*radial+vec2(.24,.146)*j*.031);
    float beam3=noise(157.*radial+vec2(.056,.119)*j*.034);
    float optical=(.34+.57*beams+.19*beam2+.17*beam3);
    float ray=pow(optical,4.)*S(.009,.28,r)*exp(-r*.93);
    emitted+=vec3(1.,.61,.338)*ray*(.007*heat+.303*hot*hot)*beam;
    emitted+=sunlight*bell(path.y/.003)*(.063+.165*core)*exp(-4.*abs(path.x))*first;
    float drain=1.-.113*pressure*exp(-abs(m.dark)*2.8);
    vec3 result=jet(m,deep,env*drain+emitted,B);
    if(debug==1)result=cold;
    if(debug==2||debug==4)result=mix(cold,black,A);
    if(debug==3)result=vec3(A-B,B,.054+.346*B);
    if(debug==5)result=vec3(.52+dv.x*4.,.53+dv.y*3.,A);
    if(debug==6)result=vec3(A,B,0.);
    if(debug==7)result=env;
    color=vec4(result,1.);
}
