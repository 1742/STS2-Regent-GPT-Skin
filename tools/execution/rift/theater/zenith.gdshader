shader_type canvas_item;
render_mode unshaded;
// Screen printed sky. Bound to a 1280-point card, not to the size of the viewport.
uniform float accent = .49;
uniform float exposure = 32.;
uniform float print_kind = 0.;
uniform float drift = 0.;
uniform float phase;
uniform float fold = 1.;
uniform float varnish;
uniform float throb;
float rng(vec2 p){
	vec3 p3=fract(vec3(p.xyx)*.1031);
	p3+=dot(p3,p3.yzx+33.33);
	return fract((p3.x+p3.y)*p3.z);
}
float fade(float a,float b,float x) {
	float w=clamp((x-a)/(b-a),0.,1.);
	return w*w*(3.-2.*w);
}
float line(float d,float w) {
	return fade(w+.6,w-.6,abs(d));
}
float up(float d) {
	return fade(-.57,.57,d);
}
vec2 turn(vec2 p,float a){
	return vec2(cos(a)*p.x-sin(a)*p.y,sin(a)*p.x+cos(a)*p.y);
}
float streak(vec2 p,float rad,float width){
	return line(length(p)-rad,width);
}
float raster(vec2 p,float r,float angle){
	vec2 axis=turn(p,angle);
	float g=length(fract(axis)-.5);
	float a=.6*length(fwidth(axis));
	return fade(r+a,r-a,g);
}
float star(vec2 p,float w,float h,float shoulder){
	vec2 t=abs(p)/vec2(w,h);
	float d=max(t.x,t.y)*shoulder+min(t.x,t.y);
	return fade(shoulder+.005,shoulder-.003,d);
}
float starshell(vec2 p,float seed,float off){
	float z=length(p);
	vec2 s=vec2(atan(p.y,p.x)/TAU,z/8.);
	float id=floor(s.y)+seed;
	float j=rng(vec2(id,seed));
	float a=rng(vec2(seed,id+31.));
	float k=fract(1.+s.x+j*TAU-off);
	float width=.026+.124*j;
	float dist=abs(fract(s.y)-.5)*8.;
	return fade(.01+.22*a,.0,k)*fade(.95,.21,dist)*step(.23,j);
}
float shell(vec2 p,float r,float w,float a){
	float heading=atan(p.y,p.x);
	float span=fract((heading-a)/TAU);
	return streak(p,r,w)*fade(.55,.522,span)*fade(.0,.028,span);
}
void fragment(){
	vec2 p=UV*vec2(1280.,720.);
	vec3 black=vec3(.034,.022,.077);
	vec3 ink=vec3(.092,.072,.157);
	vec3 grape=vec3(.218,.143,.406);
	vec3 wheat=vec3(1.,.778,.402);
	vec3 foil=vec3(.982,.644,.221);
	vec3 cream=vec3(1.,.976,.903);
	vec3 red=vec3(.945,.187,.143);
	vec2 piercing=vec2(658.,190.)+vec2(4.*sin(TAU*drift),-2.*sin(TAU*phase));
	vec2 k=turn(p-piercing,.237);
	float rho=length(k);
	float glow=fade(365.,52.,rho);
	float rasterized=raster(p/6.29,.556*fade(592.,-95.,length((p-vec2(56.,44.))*vec2(.81,1.))),.27);
	vec3 jet=mix(black,ink,fade(724.,78.,length(p-vec2(35.))));
	jet=mix(jet,grape,.637*rasterized);
	jet=mix(jet,black,glow);
	float spin=1.811+phase*TAU;
	float halo=starshell(k,3.,phase)+starshell(k*.719,11.,phase);
	float clean=fade(111.,275.,p.y)*fade(52.,355.,p.x);
	jet=mix(jet,wheat,.46*halo*clean);
	float circles=.38*shell(k,246.,.82,spin)+.72*shell(k,252.,1.08,spin-.71);
	circles+=.78*shell(k,257.,.63,spin+.69)+.22*shell(k,297.,.69,spin-.681);
	jet=mix(jet,wheat,circles*clean);
	float t=fold;
	float l0=p.y+.421*p.x-533.+(1.-t)*125.;
	float l1=p.y+.321*p.x-619.-(1.-t)*178.;
	float bar=p.y+.273*p.x-724.;
	float loc=.138*p.y+p.x;
	float light=exp(-abs(loc-1640.*varnish)*.011)*throb;
	float shade=fade(790.,.0,p.x)*.86+.079*sin(TAU*phase+p.x*.004);
	vec3 gold=mix(wheat,foil,shade);
	gold=mix(gold,cream,.412*light);
	vec3 sunset=mix(gold,red,accent);
	float dots=raster(p/4.787,fade(358.,-14.,length(p-vec2(289.,442.)))*.518,.286);
	if(print_kind>1.5){
		float d=length(k+vec2(47.,18.));
		float edge=up(175.-rho)*up(d-176.);
		jet=mix(jet,gold,.92*edge);
		jet=mix(jet,red,.53*edge*raster(p/5.6,.44,.31));
		jet=mix(jet,red,.671*streak(k,183.,1.43)*fade(481.,671.,p.x));
	}else{
		float spot=raster(p/5.787,fade(409.,0.,rho)*.469,.133);
		jet=mix(jet,grape,.35*spot);
	}
	jet=mix(jet,sunset,up(l0+21.));
	jet=mix(jet,gold,up(l0+4.5));
	jet=mix(jet,cream,line(l0-5.,1.6)+line(l0-69.,5.));
	jet=mix(jet,black,up(l1+27.));
	jet=mix(jet,gold,line(l1+23.,.78));
	float window=up(l0+6.)*(1.-up(l1+27.));
	jet=mix(jet,red,dots*.382*window);
	k*=1.+.011*sin(TAU*phase*2.);
	k=turn(k,.062*sin(TAU*drift)+.189*(1.-t));
	if(print_kind>1.5) {
		jet=mix(jet,cream,star(k,84.,151.,.232));
		jet=mix(jet,black,star(k,57.,119.,.181));
	}else{
		k.x-=13.;
		k.y-=24.;
		jet=mix(jet,gold,star(k,136.,262.,.23));
		jet=mix(jet,black,star(k,117.,223.,.189));
		jet=mix(jet,cream,star(k,23.,53.,.131));
	}
	jet=mix(jet,gold,up(bar+1.));
	jet=mix(jet,cream,.91*line(bar-4.,1.2));
	jet=mix(jet,ink,line(bar-24.,.934));
	float grain=rng(floor(p*1.47)+.23);
	jet+=.021*(grain-.5);
	// A narrow travelling slit bites out the old morning. Its two banks uncurl separately.
	float open=fade(12.4,24.,exposure);
	float trajectory=p.y+.34*p.x-697.;
	float reach=(1.-open)*2343.-715.;
	float cut=p.x+.41*p.y-reach;
	float speed=fade(24.,11.,exposure);
	float lip=abs(trajectory+23.);
	float shape=cut-.89*lip;
	float enter=up(shape);
	float arc=fade(21.,.0,abs(shape))+.29*fade(91.,.0,abs(shape));
	jet+=arc*cream*speed;
	COLOR=vec4(jet,enter);
}
