shader_type canvas_item;
render_mode unshaded;

uniform float clock;
uniform vec2 focus;
uniform float cut;
const vec2 ASPECT = vec2(1.77777778,1.);
const vec3 VIOLET = vec3(.285,.184,.462);
const vec3 INK = vec3(.047,.033,.109);
const vec3 FLAX = vec3(1.,.751,.376);
const vec3 IVORY = vec3(1.,.966,.879);

vec2 turn(vec2 v, float x){
	float c=cos(x);
	float s=sin(x);
	return vec2(c*v.x-s*v.y,s*v.x+c*v.y);
}
float ease(float a,float b,float x){
	float k=clamp((x-a)/(b-a),0.,1.);
	return k*k*(3.-2.*k);
}
float band(float x,float w,float px){return ease(w+px,w-px,abs(x));}
float star(vec2 p, float s){
	vec2 q=sqrt(abs(p));
	return (q.x+q.y)*(q.x+q.y)-s;
}
float register_arc(vec2 p,float r,float twist,float px){
	float d=length(p)-r;
	float phi=atan(p.y,p.x)/TAU+twist;
	float segment=phi*120.;
	float t=(fract(segment)-.5)*TAU*r/120.;
	float large=step(3.,mod(floor(segment),4.));
	float stroke=.011+.018*large;
	float track=band(d,.002,px)+.56*band(d-.039,.001,px);
	float hatch=band(t,.001+.001*large,px)*band(d-.5*stroke,.5*stroke,px);
	return clamp(track+hatch,0.,1.);
}
void fragment(){
	float f=clock;
	float px=1./720.;
	float birth=ease(0.,5.,f);
	float draw=ease(2.,7.,f);
	float press=ease(4.,10.,f);
	float open=ease(11.,23.,f);
	vec2 seed=focus/vec2(1280.,720.);
	vec2 center=mix(seed,vec2(.5),ease(6.,12.,f));
	vec2 xy=(UV-center)*ASPECT;
	vec2 q=turn(xy,.285+.059*press-.094*open);
	float r=length(q);
	float initial=abs(q.y);
	float sign0=step(0.,q.y);
	float width=.003*draw+1.23*press;
	float ext=.08+2.25*draw;
	float guard=star(q*vec2(1.03,.96),.214*birth+.503*press+2.91*open);
	float crevice=star(q*vec2(1.1,.94),.07*birth+.023*press+3.06*open);
	float half0=band(q.y,width,px)*band(q.x,ext,px);
	float iris=ease(px,-px,guard);
	float revealed=ease(2.*px,-2.*px,crevice);
	float fade=1.-ease(20.,23.,f);
	float out_alpha=max(iris,half0)*birth*fade;
	float daylight=mix(sign0,1.-sign0,iris);
	vec3 dark=mix(INK,VIOLET,.24+.62*exp(-r*3.3));
	vec3 light=mix(IVORY,FLAX,.21*exp(-r*2.88));
	vec3 color=mix(dark,light,daylight);
	float arc=register_arc(q,.213+.081*press+.43*open,.031*f,px);
	float track=register_arc(q,.425+.19*press+.407*open,-.013*f,px);
	float echo=band(r-.138-.04*press-.66*open,.0022,px);
	float curve=band(r-.352-.164*open,.0018,px);
	float radius=band(guard,.0151,px);
	float disk=band(abs(q.y)-width,.004,px);
	float rim=band(crevice,.016,px);
	float stroke=band(q.y,.0038,px)+.57*band(abs(q.y)-.013,.001,px);
	float ridge=band(guard-.038,.0042,px);
	vec3 metal=mix(FLAX,vec3(.738,.458,.213),daylight);
	color=mix(color,metal,clamp((.72*arc+.26*track+.59*echo+.48*curve)*press+disk+ridge+stroke+radius+rim,0.,1.));
	color+=FLAX*.35*exp(-abs(guard)*33.);
	float seam=abs(q.y);
	float streak=exp(-seam*376.)+.21*exp(-seam*41.);
	float cutoff=band(q.x,.231+2.*draw,px);
	float flare=streak*cutoff*(1.-open)*birth;
	float spark=exp(-r*15.)*birth*(1.-open);
	float thread=.031*birth+.048*press;
	float pin=ease(px,-px,star(q,thread));
	color=mix(color,IVORY,clamp(flare+spark+pin,0.,1.));
	out_alpha=max(out_alpha,clamp(flare+spark,0.,1.));
	if(f>=10. && f<=11.)out_alpha=1.;
	if(f>11.){
		float slit=star(q*vec2(1.10,.94),3.22*open);
		float cover=ease(-.001,.001,slit);
		if(cut>0.5){
			slit=initial-1.21*open;
			cover=ease(-.001,.001,slit);
		}
		color=mix(color,FLAX,band(slit,.026,px));
		color+=vec3(.99,.874,.644)*.27*exp(-abs(slit)*13.);
		out_alpha*=cover;
	}
	COLOR=vec4(color,out_alpha);
}
