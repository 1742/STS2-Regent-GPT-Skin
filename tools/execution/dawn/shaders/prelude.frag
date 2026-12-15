#version 330
#include "common.glsl"
uniform sampler2D orb;
uniform sampler2D background;
uniform vec2 hub;
uniform float f;
uniform float mag;
uniform float level;
uniform float blank;
uniform float strike;
uniform float roll0;
uniform float strength;
uniform float style;
uniform float mirror0;

vec3 warm=vec3(1.183,.701,.335);
vec3 faint=vec3(.383,.384,.833);
vec3 pearl=vec3(1.22,1.107,.843);
float ripple(vec2 q){
    float a=f*.062;
    vec2 w=vec2(17.,168.)*q;
    float n=noise(w+vec2(a,-a));
    n+=.61*noise(w*.222+vec2(a+.416,a*.647));
    n+=.21*noise(w*2.73-vec2(1.75*a,-a));
    return n-.91;
}
vec4 disc(vec2 q){
    vec4 m=texture(orb,q);
    m.a*=step(max(abs(q.x-.5),abs(q.y-.5)),.5);
    return m;
}
void main(){
    vec2 p=(uv-hub)*ASP;
    float d=length(p);
    float a=atan(p.y,p.x);
    vec2 loc=(uv-.5)*ASP;
    float wind=sin(a*17.-f*.04);
    vec3 bg=texture(background,uv).rgb;
    float depth=S(-1.,.355,loc.y);
    float light=bell((p.y+.015)/.174)*bell(p.x/.587);
    bg*=vec3(.486,.459,.722)*(.439+.549*depth);
    float twinkle=dotstars(p,21.,19.3)+.713*dotstars(p,47.,253.);
    bg+=vec3(.614,.728,.986)*.428*twinkle;
    float wash=bell((d-mag*.66)/(.47*mag));
    bg+=faint*.43*wash*sat(1.713-mag);
    float fog=S(.78,.062,abs(uv.y-level));
    float shine=exp(-d/mag*1.552);
    vec4 solid=disc(uv);
    vec3 col=mix(bg,solid.rgb,solid.a);
    float glint=bell(d/(.117*mag));
    float ang=bell(sin(a*2.)*12.)*.44;
    float shard=exp(-d/(.34*mag))*.092;
    float bias=pow(max(0.,cos(a*16.+.681)*cos(a*3.-roll0*.7)),3.);
    float rays=(.338+.373*bias)*bell(d/(.789*mag))*.334;
    col+=warm*(shine*.105+ang*shard+glint*.27+rays*strength)*(1.-mirror0);
    if(uv.y>level){
        float w=uv.y-level;
        float r=w/(.027+w);
        float tide=ripple(vec2(uv.x,w*.68));
        vec2 q=vec2(uv.x,level-(uv.y-level)*2.047+.011*tide);
        q+=r*vec2(.029*tide,.074*tide-.016);
        vec4 water=disc(q);
        water.a*=S(-.01,.05,q.y);
        float cut=S(-.22,.2,tide)*.75+.25;
        col=mix(col,.844*water.rgb,.592*water.a*cut);
        col+=warm*(.114+.51*cut)*bell((q.x-hub.x)/.096)*bell((q.y-hub.y)/.136);
        col+=faint*.168*bell((q.x-hub.x)/.215)*S(.378,.67,tide);
    }
    float reflected=level+(level-hub.y)/2.047;
    vec2 echo=(uv-vec2(hub.x,reflected))*ASP;
    float under=bell(echo.x/.246)*bell(echo.y/.062);
    col+=warm*.062*under*strength;
    float caustic=bell(p.y/.00146)*bell(p.x/.517)*.61+bell(p.y/.0038)*bell(p.x/.358)*.37;
    col+=strength*(.29*caustic+.53*glint)*pearl;
    float edge=length(echo*vec2(1.,2.8));
    float front=.051+.088*(.5+.5*cos(.13*f));
    col+=faint*(.317*bell((edge-front)/.00197)+.184*bell((edge-front-.023)/.00291))*strength*bell(length(echo)/.213);
    float bright=star(echo,.036+.124*strike);
    col+=strike*(pearl*.789*bright+faint*.944*bell(length(echo)/.087));
    col*=1.-blank;
    color=vec4(col,1.);
}
