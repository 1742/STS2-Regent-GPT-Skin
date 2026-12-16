#version 330
#include "common.glsl"
#include "../../aurora/photometry.glsl"
vec3 bounce(vec3 q,vec2 d){
    vec3 g=base.rgb/max(.001,base.a);
    float u=abs(d.x)/max(1.,d.x>0.?rays.y:rays.x);
    float dist=length(d*vec2(.59,1.));
    float lift=sat(1.21-u*.91)*bell(d.y/(116.+gate.w));
    float influence=rays.w*(.60*bell(dist/374.)+.43*lift);
    float skin=S(-.037,.023,g.r-g.b)*S(.403,.815,g.r);
    float hair=S(-.025,.06,g.b-g.r)*S(.29,.94,g.r);
    vec2 cast=normalize(gate.xy-p+vec2(.0001));
    vec2 v=cast*vec2(7.1,7.1)/unit;
    vec4 nearby=texture(cel,uv+v);
    float exposure=max(1.-nearby.a,S(.126,.31,g.r-nearby.r));
    float border=max(1.-texture(cel,uv+v*.26).a,S(.19,.38,g.r-texture(cel,uv+v*.28).r));
    float angle=exposure*(.3+.7*S(.03,.84,g.r));
    float reflect=S(.15,.88,influence*(.85+.69*angle));
    vec3 peach=mix(vec3(.931,.47,.184),vec3(1.,.95,.72),skin+.23*hair);
    // Broad underlighting, two distinct planes for the fingers, a thin line
    // under the cuff & on the flowing locks where the light peeks through.
    vec3 col=q+influence*vec3(.281,.148,-.035)*mix(.66,1.,skin);
    col=mix(col,max(col,peach),reflect*.53);
    col+=vec3(.21,.174,.039)*influence*angle;
    col=mix(col,max(col,vec3(1.,.915,.623)),(border*.54+angle*.31)*sat(influence*1.4));
    col+=influence*influence*vec3(.11,.089,.037)*skin;
    return col;
}

void source(vec2 d){
    // A longitudinal section through the glowing cut, in her palm's plane.
    float side=step(0.,d.x);
    float x=d.x/max(1.,mix(rays.x,rays.y,side));
    float a=abs(x);
    float v=1.-a;
    float h=gate.w;
    float top=h*v*(1.17-.35*side);
    float lip=h*v*(.71+.12*side);
    float white=span(-top,lip,d.y)*S(1.,.986,a);
    float line=beam(d.y,.79+1.23*S(10.,19.,t))*S(1.075,.94,a);
    float e=rate(5.,8.,49.,55.);
    float track=rate(8.,12.,49.,55.);
    float m=rate(11.,22.,36.,51.);
    float L=length(d*vec2(1.,.79));
    float falloff=bell(d.y/(29.+h*1.28))*bell(a*1.38);
    add(vec3(1.,.31,.035),(.55*falloff+.28*bell(L/(32.+h*2.4)))*track);
    add(vec3(.942,.418,.137),(.175+.39*rays.w)*bell(L/(92.+h*2.2))*e);
    vec2 b=vec2(d.x,d.y+.19*h);
    float upper=wedge(b+vec2(.16*rays.x,0.),max(1.,rays.y),h*.61,-h*1.15);
    float lower=wedge(d-vec2(.18*rays.y,-.13*h),max(1.,rays.y*.81),h*.421,h*.985);
    show(coral,.81*max(upper,lower)*m);
    show(fire,(span(-top*1.31-2.,lip*1.23+1.4,d.y)*S(1.065,.963,a))*track);
    show(flax,(span(-top*1.12-1.,lip*1.08+.4,d.y)*S(1.034,.99,a))*track);
    show(ivory,white*track);
    show(vec3(1.,1.,.93),line*track);
    // The opening star and its return at the instant of the draw.
    float r=rays.z;
    float flash=rate(5.,9.,10.,17.)+rate(29.,31.,32.,36.);
    if(r>0.){
        vec2 f=rot(d,gate.z*.63-.19);
        add(vec3(1.,.57,.061),(.44*bell(L/(r*.67))+.805*bell(L/(r*.36)))*e);
        float flare=wedge(f,r*2.87,.84,0.)+wedge(f.yx,r*1.6,.71,0.);
        show(flax,flare*flash*.72);
        show(flax,spark(f,r*1.32,.72)*e);
        show(ivory,spark(f,r,.72)*e);
    }
}

void eclipse(vec2 d){
    // Near bank cuts the lowered fingertips, far bank remains behind them.
    float a=abs(d.x/max(1.,d.x>0.?rays.y:rays.x));
    float h=gate.w*(1.-a);
    float inc=rate(12.,20.,35.,42.);
    float warm=rays.w*S(1.09,.07,a)*bell(d.y/(43.+gate.w));
    float drift=17.*sin(.281*t);
    float y=d.y+.19*h-d.x*.024;
    float g=span(-h*.38,h*.76,y)*S(1.,.958,a);
    float white=beam(y,.369*h)*S(1.,.931,a);
    // First reveal the purple grip by letting the veil slip rightward.
    float band=rate(17.,25.,37.,41.);
    float f=S(-183.,-8.,d.x)+S(34.,28.,t);
    add(vec3(.36,.10,.014),warm*(.34+inc*.5));
    show(vec3(1.,.617,.137),g*.93*band*sat(f));
    show(ivory,white*band*sat(f));
    float thread=beam(y-.596*h,1.1)*S(.96,.44,a);
    show(flax,thread*inc);
    float push=rate(26.,30.,31.,35.);
    float sheet=wedge(d+vec2(-24.+drift,45.),408.,54.*push,-59.);
    show(vec3(1.,.79,.2),sheet*push*.87);
    show(ivory,wedge(d+vec2(-31.+drift,39.),351.,38.*push,-61.)*push);
}
void main(){
    aa=clamp(.75*1024./resolution.x,.395,1.);
    p=uv*unit;
    base=texture(cel,uv);
    vec2 d=p-gate.xy;
    d.y-=gate.z*d.x;
    filmLight=texture(scene,uv).rgb;
    coverage=0.;
    if(mode==1)filmLight=vec3(.035,.022,.103);
    if(t>4.&&t<56.)source(d);
    if(mode!=1){
        vec3 actor=screenSource();
        if(t>4.&&t<65.)actor=bounce(actor,d);
        filmLight=mix(filmLight,actor,base.a);
    }
    if(t>10.&&t<48.)eclipse(d);
    color=vec4(clamp(filmLight,0.,1.),1.);
}
