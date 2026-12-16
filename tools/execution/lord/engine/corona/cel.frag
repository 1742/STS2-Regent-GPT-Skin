#version 330
#include "common.glsl"
uniform sampler2D vault,person,galaxy;
uniform vec2 glint;
uniform float n,angle0,beamY,grad;
float when(float a,float b,float c,float d){return S(a,b,n)*S(d,c,n);}
vec3 pool(vec2 d,float t){
    vec3 tint=vec3(1.,.47,.12),white=vec3(1.,.96,.77);
    float r=length(d);
    float a=abs(d.y);
    float b=abs(d.x);
    float w=1.+S(5.,14.,t)*3.2;
    vec2 p=d/vec2(w,w*.16);
    float dist=length(p);
    float flare=star(d*vec2(1.,.52),.056*w);
    float ring=bell((dist-.059)/.0022)+.45*bell((dist-.071)/.0008);
    float plane=bell(p.y/(.009+.03*S(8.,15.,t)))*bell(p.x/.117);
    float pr=wisps(vec2(p.x*21.+t*.116,p.y*27.));
    vec3 col=tint*(.65*bell(r/(.123*w))+.55*bell(r/(.037*w))+.22*ring+.19*bell(a/.039)*bell(b/.63));
    col+=white*(flare+ring*(.22+pr)+plane*1.24+.64*bell(a/.0023)*bell(b/(.117*w)));
    // narrow, differently pitched crystalline shafts around the point of contact
    for(int i=0;i<7;i++){
       float k=float(i),seed=h1(k+15.);
       vec2 j=rot(d,(seed-.54)*1.52);
       float z=j.x-(h1(k+3.)-.5)*.097*w;
       float ray=bell(z/(.002+.003*seed))*S(.0,.036,-j.y)*S(.14+.75*seed,.02,-j.y);
       col+=mix(tint,white,.46)*ray*(.36+.76*pr)*S(4.,13.,t);
    }
    return col;
}
void main(){
 vec2 p=uv*ASP;
 vec4 a=texture(person,uv);
 vec3 sky=texture(vault,uv).rgb;
 vec2 offset=rot((uv-.5)*vec2(.727,.713),angle0)*vec2(.83,1.)+.5;
 vec3 early=texture(galaxy,clamp(offset,0.,1.)).rgb;
 float speed=S(42.,78.,n);
 vec2 v=(offset-.5)*ASP;
 early+=vec3(.79,.72,1.)*(dotstars(v,18.,44.)+.62*dotstars(v,33.,2.));
 sky=mix(early,sky,.055+.945*S(31.,75.,n));
 vec2 d=(uv-glint)*ASP;
 vec2 h=rot(d,-.078);
 float reach=when(.2,6.,15.,22.);
 float near=when(8.,14.,20.,29.);
 float glow=bell(length(d)/(.16+.38*near));
 float take=when(16.,21.,23.,29.);
 vec3 gold=vec3(1.,.563,.203),milk=vec3(1.,.923,.685);
 vec3 forge=pool(h,n)*reach;
 float line=uv.y-beamY-grad*(uv.x-.5);
 float radius=length(uv-vec2(.27,.87));
 float edge=bell(line/.009)*(.53+.55*wisps(vec2(uv.x*8.+n*.4,line*139.)));
 vec3 flare=gold*bell(line/.121)+milk*(1.07*edge+.81*bell(line/.051));
 float bounce=bell(radius/.72)*near;
 float pull=take*bell(line/.17);
 vec3 light=gold*(.54*glow*reach+.27*bounce+.39*pull);
 sky+=forge+light*.35;
 float cosmo=S(102.,121.,n);
 // A penumbra on lower planes and a cool rim on hair only. Leave the raised eyes clear.
 float steel=when(28.,33.,43.,55.);
 vec2 silk=(uv-vec2(.14,.65))*ASP;
 float eye=bell((uv.y-.44)/.205)*steel;
 float iris=when(29.,33.,36.,41.);
 float power=when(55.,79.,93.,100.)+.68*S(103.,120.,n);
 vec2 tex=1./resolution;
 float e=max(.0,a.a-.25*(texture(person,uv+vec2(3.,1.)*tex).a+texture(person,uv+vec2(-3.,1.)*tex).a+texture(person,uv+vec2(.0,-3.)*tex).a+texture(person,uv+vec2(0.,3.)*tex).a));
 vec3 c=a.rgb;
 float k=1.-.68*eye;
 c*=mix(vec3(1.),vec3(.846,.858,1.02),(.72+.27*power)*k);
 c+=vec3(.218,.281,.66)*e*(.67+speed*.76);
 c+=vec3(.112,.083,.185)*(1.-lum(c))*.26;
 c=over(c,light*k);
 c+=gold*(.13*iris*bell((uv.y-.55)/.144)+.12*take*bell((uv.y-.64)/.28));
 float gem=when(42.,46.,52.,58.)+when(88.,90.,96.,98.);
 vec2 gemPos=glint;
 float shard=star(d,.063)*.92+.45*bell(length(d)/.071);
 c+=milk*gem*shard;
 float gleam=bell((uv.x+uv.y*.19-.036*(n-38.))/.064)*S(.58,.76,uv.y)*when(42.,48.,55.,57.);
 c+=vec3(.41,.369,.57)*gleam;
 // blade crosses the lens; the contact front then runs along the opening behind her.
 float wipe=when(97.,99.,100.,102.);
 float wake=when(99.,101.,103.,108.);
 float scan=bell((uv.x-(n-98.)*.34)/.244);
 float back=when(104.,111.,118.,126.)*cosmo;
 c+=milk*wipe*scan*.38*S(.28,.65,uv.y)+vec3(.367,.351,.62)*wake*e;
 c=mix(c,c*vec3(.946,.838,.84)+gold*e*1.63,back);
 vec3 col=mix(sky,c,a.a);
 col+=forge*(.128+.36*bell(h.y/.016))*a.a+flare*take*(.46-.32*eye)*(.36+.69*bell((uv.x-(n-18.)*.115)/.31));
 col+=vec3(.66,.77,1.)*wipe*(.12+.48*scan)*bell(line/.066);
 float front=(n-99.)*.328;
 col+=vec3(.86,.82,1.)*wake*bell(line/.011)*bell((uv.x-front)/.278);
 col+=milk*gem*shard*.23;
 col+=vec3(.57,.72,1.)*(.73*star(d,.083)+.27*bell(length(d)/.089))*when(101.,104.,106.,110.);
 color=vec4(col,1.);
}
