shader_type canvas_item;
render_mode unshaded;
// Screen printed sky. Bound to a 1280-point card, not to the size of the viewport.
uniform float model;
uniform float phase;
uniform float fold = 1.;
uniform float varnish;
uniform float throb;
uniform float shear;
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
	return fade(.01+.22*a,.0,k)*fade(.89,.191,dist)*step(.23,j);
}
void fragment(){
	vec2 p=UV*vec2(1280.,720.);
	vec3 black=vec3(.032,.022,.077);
	vec3 ink=vec3(.097,.073,.157);
	vec3 purple=vec3(.234,.167,.449);
	vec3 wheat=vec3(1.,.762,.348);
	vec3 foil=vec3(.984,.621,.215);
	vec3 cream=vec3(1.,.978,.921);
	vec3 red=vec3(.955,.234,.128);
	vec3 claret=vec3(.415,.093,.173);
	float loop=phase*TAU;
	float t=fold;
	float ratio=.65-.13*cos(loop);
	float dotfield=raster(p/6.82,.534*fade(486.,-55.,length((p-vec2(30.,22.))*vec2(.76,1.))),.237);
	vec2 centre=vec2(689.,287.);
	vec2 h=turn(p-centre,.323);
	vec2 q=h*vec2(.873,1.09);
	float r=length(q);
	float dot2=raster(p/5.+.5,.53*fade(311.,108.,r),.331);
	float l0=p.y+.421*p.x-538.+(1.-t)*132.;
	float l1=p.y+.321*p.x-615.-(1.-t)*163.;
	float y=h.y*.337-23.;
	float offset=phase;
	float orbit=starshell(q,4.,offset)+starshell(q*1.229,16.,-offset);
	float bar=p.y+.273*p.x-723.;
	float halfplane=up(l0);
	float r1=streak(q,249.,1.16)+.716*streak(q,254.,.62);
	float quill=up(l1+18.)*up(-l1-12.);
	float flash=exp(-abs(h.x-530.*(varnish-.5))*0.0113);
	vec3 gold=mix(wheat,foil,fade(630.,.0,p.x)*.83+.041*sin(loop+p.x*.009));
	gold=mix(gold,cream,.071*dot2+.386*flash*throb);
	float thin=line(l0+6.,1.21);
	float edge=up(l0+12.)*(1.-up(l0));
	float starfield=star(turn(p-vec2(683.,226.),.263),173.,282.,.198);
	float smaller=star(turn(p-vec2(683.,226.),.263),144.,248.,.141);
	float halo=dot2*.194+orbit*.314+r1;
	vec3 bg=mix(black,ink,fade(889.,.0,p.x));
	bg=mix(bg,purple,.46*dotfield);
	bg=mix(bg,black,fade(389.,146.,r));
	float clean=fade(113.,269.,p.y+.08*p.x);
	if(model<.5){
		bg=mix(bg,wheat,halo*clean*.63);
		bg=mix(bg,cream,edge);
		bg=mix(bg,gold,halfplane);
		bg=mix(bg,cream,line(l0-4.,2.17)+quill);
		bg=mix(bg,ink,up(l1));
		bg=mix(bg,black,up(l1+12.)*(1.-up(l1+9.)));
		bg=mix(bg,gold,starfield);
		bg=mix(bg,black,smaller);
	}
	else if(model<1.5){
		vec2 p0=p-vec2(649.,172.);
		float d=length(p0);
		vec2 c=p0+vec2(41.,19.);
		float h1=length(c);
		float sun=up(139.-d);
		bg=mix(bg,ink,.29*orbit);
		bg=mix(bg,red,sun);
		bg=mix(bg,gold,sun*raster(p/5.46,.391,.53)*.93);
		bg=mix(bg,black,up(155.-h1));
		bg=mix(bg,red,.744*streak(p0,146.,1.1)*fade(413.,667.,p.x));
		bg=mix(bg,cream,up(l0+1.));
		bg=mix(bg,red,up(l0-8.));
		bg=mix(bg,gold,up(l0-26.));
		bg=mix(bg,black,up(l1+16.));
		bg=mix(bg,cream,quill);
		vec2 b=turn(p0,.369);
		bg=mix(bg,cream,star(b,93.,138.,.202));
		bg=mix(bg,black,star(b,66.,106.,.147));
	}
	else if(model<2.5){
		vec2 p0=p-vec2(460.,-95.);
		float d=length(p0);
		bg=mix(cream,wheat,dotfield*.934);
		bg=mix(bg,ink,up(d-431.));
		bg=mix(bg,black,up(p.y+.286*p.x-336.));
		bg=mix(bg,red,up(l0+56.)*up(-l0-34.));
		bg=mix(bg,gold,halfplane);
		bg=mix(bg,cream,up(l0-52.));
		bg=mix(bg,ink,up(l1));
		bg=mix(bg,ink,starfield);
		bg=mix(bg,wheat,smaller);
	}
	else{
		bg=mix(bg,claret,.55*dotfield);
		bg=mix(bg,black,.59*dot2);
		bg=mix(bg,red,.76*orbit*clean);
		bg=mix(bg,red,up(l0+96.));
		bg=mix(bg,claret,up(l0+95.)*dot2*.56);
		bg=mix(bg,gold,up(l0+42.+16.*sin(p.x*.003)));
		bg=mix(bg,cream,halfplane);
		bg=mix(bg,ink,up(l1+15.));
		bg=mix(bg,black,starfield);
		bg=mix(bg,gold,smaller);
	}
	bg=mix(bg,gold,up(bar));
	bg=mix(bg,cream,.892*line(bar-5.,2.));
	bg=mix(bg,ink,line(bar-25.,.82)*.83);
	if(model>3.5){
		float fire=clamp(model-4.,0.,1.);
		bool disk=model>5.5;
		vec3 charcoal=vec3(.053,.038,.111);
		vec3 amethyst=vec3(.203,.154,.412);
		vec2 piercing=vec2(657.,192.)+vec2(6.*sin(loop),0.);
		vec2 k=turn(p-piercing,.218);
		float rho=length(k);
		float glow=fade(307.,22.,rho);
		float pole=up(176.-rho);
		vec3 jet=mix(charcoal,ink,fade(679.,-36.,p.x));
		jet=mix(jet,amethyst,.61*dotfield);
		jet=mix(jet,black,glow);
		float pinwheel=starshell(k,2.,phase)+starshell(k*.765,11.,phase);
		jet=mix(jet,wheat,.448*pinwheel*fade(94.,244.,p.y)*fade(411.,614.,p.x));
		vec3 sunset=mix(gold,red,fire);
		float corona=length(k+vec2(23.,19.));
		float gap=up(174.-rho)*up(corona-174.);
		float spot=raster(p/5.21,fade(321.,31.,rho)*.57,.11);
		float sym=up(l0+22.)-up(l0+4.);
		if(disk){
			jet=mix(jet,gold,.847*pole);
			jet=mix(jet,red,.582*pole*spot);
			jet=mix(jet,black,up(174.-corona));
			jet=mix(jet,sunset,.58*streak(k,181.,.91)*fade(463.,696.,p.x));
		}else{
			jet=mix(jet,amethyst,.267*spot);
			jet=mix(jet,gold,fade(244.,.0,abs(p.x-498.))*.41*fade(138.,244.,p.y)*streak(k,265.,1.));
		}
		jet=mix(jet,sunset,sym);
		jet=mix(jet,gold,up(l0+4.));
		jet=mix(jet,cream,line(l0-4.,1.6));
		jet=mix(jet,cream,line(l0-62.,5.));
		jet=mix(jet,black,up(l1+28.));
		jet=mix(jet,gold,line(l1+22.,.85));
		float wing=up(l0+5.)*(1.-up(l1+28.));
		float pin=raster(p/4.8,fade(326.,15.,length(p-vec2(324.,382.)))*.39,.286);
		jet=mix(jet,red,pin*.373*wing);
		float breath=1.+.012*sin(loop*2.);
		k*=breath;
		if(disk) {
			jet=mix(jet,cream,star(k,88.,155.,.237));
			jet=mix(jet,black,star(k,57.,119.,.181));
		}else{
			k.x-=13.;
			k.y-=26.;
			jet=mix(jet,gold,star(k,136.,254.,.235));
			jet=mix(jet,black,star(k,113.,213.,.188));
			jet=mix(jet,cream,star(k,24.,53.,.123));
		}
		jet=mix(jet,gold,up(bar+1.));
		jet=mix(jet,cream,.93*line(bar-4.,1.32));
		jet=mix(jet,ink,line(bar-24.,1.03));
		bg=jet;
	}
	float grain=rng(floor(p*1.47)+.23);
	bg+=.019*(grain-.5);
	COLOR=vec4(bg,1.);
}
