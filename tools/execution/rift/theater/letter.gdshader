shader_type canvas_item;
render_mode unshaded;
uniform sampler2D etching:source_color,filter_linear_mipmap,repeat_disable;
uniform vec4 gold : source_color;
uniform vec4 ivory : source_color;
uniform vec4 cast : source_color;
uniform vec2 shift;
uniform float brush=0.;
uniform float travel=1.;
uniform float pulse=0.;
float split(vec2 p){
	if(brush>.5){
		float h=.849-.311*smoothstep(.233,.256,p.x)-.077*smoothstep(.317,.505,p.x)-.31*smoothstep(.612,.69,p.x);
		h-=.118*smoothstep(.176,.239,p.x)*(1.-smoothstep(.241,.28,p.x));
		return step(p.y,h);
	}
	float h=.673-.132*smoothstep(.278,.318,p.x)-.051*smoothstep(.329,.612,p.x)-.113*smoothstep(.635,.69,p.x);
	return step(p.y,h);
}
float stroke(vec2 st){
	vec2 q=abs(st-.5);
	float plane=1.-smoothstep(.495,.50,max(q.x,q.y));
	return plane*(1.-smoothstep(.011,.957,texture(etching,st).r));
}
vec2 print_ink(vec2 p){
	vec2 st=p-vec2(-.07,.0)*(1.-travel);
	vec2 lower=p-shift-vec2(.17,.03)*(1.-travel);
	return vec2(stroke(st)*split(st),stroke(lower)*(1.-split(lower)));
}
void fragment(){
	vec2 p=UV*vec2(1.53,1.27)-vec2(.11,.116);
	vec2 w=print_ink(p);
	float a=max(w.x,w.y);
	vec2 v=print_ink(p+vec2(.0073,-.014));
	float depth=max(v.x,v.y);
	vec3 paper=mix(gold.rgb,ivory.rgb,w.x);
	float cut=p.x*.52+p.y*.66;
	float spec=clamp(1.-27.*abs((pulse*1.9-.37)-cut),0.,1.);
	paper+=vec3(.52,.258,.113)*spec;
	float height=mix(depth*cast.a,1.,a);
	vec3 color=mix(cast.rgb,paper,a/max(.0001,height));
	COLOR=vec4(color,height*smoothstep(0.,.75,travel)*COLOR.a);
}
