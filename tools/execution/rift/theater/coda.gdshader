shader_type canvas_item;
render_mode unshaded;
// The foil on the print becomes one sharp glint. The warm and midnight sheets part in opposite directions.
uniform float frame=0.;
uniform vec2 origin=vec2(712.,524.);
uniform bool holding=false;

float ease(float a,float b,float x){
	float w=clamp((x-a)/(b-a),0.,1.);
	return w*w*(3.-2.*w);
}
vec2 spin(vec2 d,float a){
	return vec2(d.x*cos(a)-d.y*sin(a),d.y*cos(a)+d.x*sin(a));
}
float sigil(vec2 q,float r,float h,float waist){
	vec2 z=abs(q)/vec2(1.,h);
	float d=min(z.x,z.y)+waist*max(z.x,z.y);
	return ease(waist*r+.48,waist*r-.48,d)*ease(.0,.35,r);
}
float pulse(float x,float w){
	return exp(-x*x/max(.01,w*w));
}
float thin(float l,float t){
	return 1.-smoothstep(t-.52,t+.52,abs(l));
}

void fragment(){
	float t=frame;
	vec2 p=UV*vec2(1280.,720.);
	vec3 black=vec3(.03,.019,.074);
	vec3 jet=vec3(.078,.053,.151);
	vec3 brass=vec3(1.,.699,.247);
	vec3 silk=vec3(1.,.971,.895);
	vec3 coral=vec3(.954,.254,.106);
	float snap=ease(0.,5.3,t);
	float roll=ease(3.,8.,t);
	float fly=ease(10.,21.,t);
	vec2 mark=mix(origin,holding?vec2(632.,542.):vec2(642.,367.),snap);
	mark=mix(mark,vec2(642.,364.),roll);
	float tilt=.27+.066*(1.-snap)-.174*fly;
	vec2 d=spin(p-mark,tilt);
	vec2 k=d;
	float reach=832.*ease(1.31,8.15,t)-127.;
	float depart=1132.*ease(10.,21.2,t)-187.;
	float field=abs(d.y)+.118*d.x;
	float h=field-reach;
	float split=abs(d.y)+.183*d.x*sign(-d.y)-depart;
	float film=ease(.72,-.72,h)*ease(-.76,.76,split);
	vec3 base=mix(black,jet,.71*ease(767.,.0,length(d)));
	float warm=thin(h+18.,13.)+thin(h+46.,1.23);
	base=mix(base,brass,clamp(warm,0.,1.));
	base=mix(base,coral,thin(h+31.,3.5));
	base=mix(base,silk,thin(h+3.,4.53));
	float back=ease(10.1,12.1,t);
	base=mix(base,brass,back*thin(split-15.,13.));
	base=mix(base,silk,back*thin(split-24.,3.3));
	base=mix(base,coral,back*thin(split-1.,2.));
	base=mix(base,brass,back*thin(split-45.,1.17));
	float halo=pulse(length(d),220.);
	float lines=pulse(d.y,19.)*pulse(d.x,567.);
	base+=vec3(.137,.051,.016)*halo+.361*brass*lines*pulse(t-8.7,1.33);
	float edge=ease(1.2,4.,t)*ease(8.6,6.7,t)*pulse(h,34.);
	float stop=ease(10.6,14.,t)*ease(21.,17.,t);
	edge+=stop*pulse(split,37.);
	float spark=ease(.0,4.2,t)*ease(15.1,9.1,t);
	vec2 point=spin(k,.531*(1.-snap));
	point.y+=point.x*.024*(1.-snap);
	float sz=(26.+143.*ease(3.,8.,t))*(1.-ease(10.,16.,t));
	float lens=sigil(point,sz,.864,.191);
	float gem=sigil(point,sz*.791,.81,.179);
	float hole=sigil(point,sz*.346,.897,.143);
	float inner=ease(4.1,7.7,t);
	float sun=pulse(t-5.,1.02)+pulse(t-11.,.67);
	vec3 stamp=mix(brass,silk,.54+.44*sun);
	stamp=mix(stamp,black,gem*inner);
	stamp=mix(stamp,brass,hole);
	float xline=thin(d.y,1.53)*ease(1163.,-25.,abs(d.x));
	xline=max(xline,thin(d.y,4.83)*pulse(d.x,318.));
	float flash=ease(.31,3.5,t)*ease(16.8,11.9,t);
	float parallax=abs(d.x)+.12*abs(d.y);
	float glint=pulse(d.y,14.)*pulse(parallax,235.);
	float caustic=flash*glint*.62;
	float stripe=flash*xline;
	float light=spark*pulse(length(d),158.)*.324;
	float top=clamp(max(max(stripe,edge*.682),max(spark*lens,caustic+light)),0.,1.);
	float alpha=film+(1.-film)*top;
	vec3 exposure=(silk*(edge*.41+caustic+light)+brass*stripe);
	vec3 rgb=mix(base,silk,1.-film);
	rgb+=exposure;
	rgb=mix(rgb,stamp,lens*ease(0.,1.8,t));
	// The handoff frame is fully opaque throughout every aspect ratio inside the gate.
	COLOR=vec4(rgb,alpha*ease(.0,.82,t)*ease(24.,20.,t));
}
