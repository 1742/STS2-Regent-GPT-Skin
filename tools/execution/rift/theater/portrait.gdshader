shader_type canvas_item;
render_mode unshaded;
uniform sampler2D cel:source_color,filter_linear,repeat_disable;
uniform sampler2D eyelid:source_color,filter_linear,repeat_disable;
uniform vec4 zone;
uniform bool close_eye=false;
uniform float exposure;
uniform float blend;
uniform float shadow;
uniform float select;
uniform float spark;
uniform float depth;
uniform vec2 jewel;

float ease(float a,float b,float x){
	float w=clamp((x-a)/(b-a),0.,1.);
	return w*w*(3.-2.*w);
}
float sq(float v){return v*v;}
void fragment(){
	vec2 p=UV*vec2(1920.,1080.);
	vec4 a=texture(cel,UV);
	if(close_eye){
		vec2 t=(p-zone.xy)/zone.zw;
		vec2 b=abs(t-.5);
		if(max(b.x,b.y)<.496){
			vec4 q=texture(eyelid,t);
			a=mix(a,q,ease(.496,.47,max(b.x,b.y)));
		}
	}
	vec3 gold=vec3(1.,.702,.275);
	vec3 ink=vec3(.028,.017,.073);
	vec3 ivory=vec3(1.,.953,.796);
	vec2 delta=vec2(.00315,-.00547)*(1.+.654*(1.-shadow));
	float bleed=texture(cel,UV+delta).a*shadow;
	float height=mix(bleed,1.,a.a);
	vec3 tone=a.rgb;
	float entry=exp(-sq((exposure-22.93)/1.84));
	float flash=.0;
	if(exposure<38.){
		vec2 q=UV*vec2(1280.,720.)-jewel;
		vec2 b=vec2(dot(q,vec2(.967,-.254)),dot(q,vec2(.254,.967)));
		float spot=exp(-dot(q,q)/5318.);
		tone+=entry*spot*vec3(.47,.296,.083);
		float shine=exp(-sq(b.y/18.))*ease(0.,-77.,b.x);
		float march=exp(-sq((b.x+245.*(exposure-23.57))/185.))*ease(28.,-7.,b.x);
		tone+=gold*shine*march*.517;
		// A white negative counter, then a single spall of light runs down the crystal.
		vec2 axes=abs(b)*vec2(.841,1.);
		float sum=min(axes.x,axes.y)+.158*max(axes.x,axes.y);
		float arm=ease(6.4+5.6*entry,5.1+5.6*entry,sum);
		float peel=exp(-sq(b.y/3.77))*march;
		flash=clamp(entry*(.55*spot+.94*arm)+peel*.85,.0,1.);
	}
	vec3 color=mix(ink,tone,a.a/max(.00001,height));
	// Keep her face at full value even at maximum enlargement.
	float exclusion=ease(546.,912.,p.x);
	color*=1.-.139*depth*(1.-exclusion);
	COLOR=vec4(mix(color,ivory+vec3(.23,.09,.003),flash),max(height,flash)*blend);
}
