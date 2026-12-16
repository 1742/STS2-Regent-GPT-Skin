#version 330
#include "common.glsl"
uniform sampler2D hero,gild,card,letters,day;
uniform float t,phase;
const vec3 ink=vec3(.044,.024,.098), gold=vec3(1.,.705,.288),cream=vec3(1.,.947,.812);
float line(float x,float s){return S(s+.0008,s-.0005,abs(x));}
float lozenge(vec2 p){vec2 d=abs(p);return min(d.x,d.y)+.236*max(d.x,d.y);}
float dots(vec2 p){vec2 q=fract(rot(p,.53)*149.)-.5;return S(.37,.23,length(q));}
void main(){
 vec2 p=uv*ASP;
 float k=phase*TAU;
 float come=S(16.,27.,t), r=S(18.,32.,t);
 vec2 j=(uv-vec2(.657,.415))*ASP;
 vec2 z=(uv-vec2(.149,.31))*ASP;
 float d=length(z),h=p.y+.282*p.x;
 vec3 dawn=texture(gild,uv*vec2(.92,.702)+vec2(.035,.12)+.006*vec2(cos(k),sin(k))).rgb;
 vec3 c=ink+vec3(.12,.086,.17)*bell((h-.21)/.47)*(.80+.2*dots(p));
 float yaw=.016*sin(k);
 float flare=bell((d-.359)/.052)*sat(1.2-2.*uv.y);
 c+=gold*((.38*flare+.7*line(d-.359,.0012)+.5*line(d-.37,.0006))*S(.583,.409,h));
 c+=vec3(.24,.13,.1)*bell((d-.359)/.008)*S(.583,.409,h);
 float inkEdge=h-.991;
 float slash=p.y+.71*p.x-1.09+.015*sin(k)+.48*(1.-come);
 float flash=S(-.004,.004,slash)*S(.378,.374,slash);
 vec3 band=mix(vec3(.67,.258,.075),cream,clamp(.46+.51*dawn.g+.1*dots(p),.0,1.));
 c=mix(c,band,flash);
 c=mix(c,gold,line(slash+.014,.0043));
 c=mix(c,cream,line(slash-.042,.0012));
 c=mix(c,ink,S(.0,.002,inkEdge));
 c=mix(c,vec3(.19,.115,.226),S(.037,.04,inkEdge)*(.47+.21*dots(p)));
 c+=gold*line(inkEdge-.024,.0016);
 float m=length(j);
 c=mix(c,mix(dawn,cream,.19),S(.483,.481,m));
 c+=gold*(line(m-.498,.002)+.57*line(m-.536,.0006));
 float a=atan(j.y,j.x)+yaw;
 c+=gold*(.45*pow(abs(cos(104.*a)),14.)*line(m-.513,.006));
 vec2 cross0=rot((uv-vec2(.434,.237))*ASP,.24+yaw)*vec2(1.21,1.);
 float g=lozenge(cross0);
 c=mix(c,gold,S(.046,.044,g));
 c=mix(c,ink,S(.041,.039,g));
 c+=cream*star(cross0,.085)*(.82+.15*cos(k));
 c+=.041*(hash(floor(p*1080.))-.5);
 // Card and typography share a tilted baseline with the blade.
 vec2 pos=vec2(.156,.305)+vec2(-.282,.112)*(1.-r);
 vec2 w=rot((uv-pos)*ASP,.118+.009*sin(k)+.225*(1.-r));
 w.x*=1.+w.y*.084;
 vec2 b=vec2(.215,.1634);
 vec2 delta=abs(w)-b;
 float dist=max(max(delta.x,delta.y),delta.x+delta.y+.011);
 float rim=S(.008,.006,dist);
 vec3 art=texture(card,w/(2.*b)+.5).rgb;
 float gleam=bell((w.x+.32*w.y+.63*cos(k-.24))/.065);
 art+=vec3(.25,.213,.162)*(gleam+.48*bell((w.x+.32*w.y+.12+.63*cos(k-.24))/.011));
 c*=1.-.57*S(.052,.007,dist)*r;
 c=mix(c,mix(mix(cream,gold,S(-.14,.13,w.y)+.11*sin(k)),art,S(.001,-.001,dist)),rim*r);
 vec2 u=rot((uv-vec2(.151,.638))*ASP,.141);
 u.x+=.22*(1.-S(24.,35.,t));
 vec4 type=texture(letters,u/vec2(.508,.275)+.5);

 vec4 fg=texture(hero,uv);
 c=mix(c,ink,texture(hero,uv+vec2(.004,-.006)).a*.9);
 c=mix(c,fg.rgb,fg.a);
 c=mix(c,type.rgb,type.a*S(24.,35.,t));
 vec2 pt=rot((uv-vec2(.552,.737))*ASP,.253);
 float pulse=bell((t-23.)/2.2);
 c+=cream*(pulse*star(pt,.156)+.31*pulse*bell(length(pt)/.127));
 float blaze=bell((pt.x+.151*(t-23.))/.176)*S(.0,-.04,pt.x)*S(30.,26.,t);
 c+=cream*blaze*(bell(pt.y/.024)*.46+.8*bell(pt.y/.003));
 float gate=S(-.07,.07,h-1.782+2.11*S(15.,25.,t));
 color=vec4(mix(texture(day,uv).rgb,c,gate),1.);
}
