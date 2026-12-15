shader_type canvas_item;
render_mode unshaded;
// Preserve exact channel values. Never enable sRGB or linear interpolation on the map.
uniform sampler2D field : filter_nearest, repeat_disable;
uniform sampler2D battle : source_color, filter_linear, repeat_disable;
uniform sampler2D subject : source_color, filter_linear, repeat_disable;
uniform int pass_kind = 0;
uniform float rim_scale = 1.0;

const vec3 ink=vec3(.042,.031,.081);
const vec3 indian=vec3(.117,.067,.209);
const vec3 iris=vec3(.346,.203,.545);
const vec3 honey=vec3(1.,.713,.206);
const vec3 amber=vec3(.929,.458,.073);
const vec3 silk=vec3(1.,.969,.897);
const vec3 blank=vec3(1.,.991,.979);
const vec3 straw=vec3(1.,.858,.45);
const vec3 pearl=vec3(.786,.72,.92);
const vec3 muted=vec3(.453,.335,.591);

float S(float a, float b, float x) {
	float v=clamp((x-a)/(b-a),0.,1.);
	return v*v*(3.-2.*v);
}

vec3 imprint(vec3 col,vec4 rule){
    float fade=rule.b;
    int code=int(floor(rule.a*255.+.5));
    vec2 q=rule.xy;
    vec4 v=texture(subject,q);
    float l=v.r*.32+v.g*.52+v.b*.16;
    float edge=v.a;
    for(int j=0;j<8;j++){
        float th=float(j)*.785398;
        edge=max(edge,texture(subject,q+rim_scale*.011*vec2(cos(th),sin(th))).a);
    }
    vec3 coat=ink;
    vec3 border=silk;
    if(code==1||code==2){
        coat=mix(ink,indian,S(.27,.31,l));
        coat=mix(coat,code==1?iris:honey,S(.55,.6,l));
        coat=mix(coat,code==1?straw:silk,S(.79,.81,l));
        border=code==1?straw:ink;
    }
    if(code==3){coat=silk;border=ink;}
    if(code==4){coat=ink;border=honey;}
    if(code==5){coat=vec3(.246,.148,.408);border=indian;}
    if(code==6){coat=honey;border=silk;}
    if(code==7){coat=ink;border=ink;}
    if(code==8){coat=blank;border=blank;}
    if(code==9){
        coat=mix(honey,straw,S(.25,.4,l));
        coat=mix(coat,ink,S(.54,.61,l));
        coat=mix(coat,silk,S(.78,.81,l));
        border=honey;
    }
    if(code==10){
        coat=mix(indian,muted,S(.27,.5,l));
        coat=mix(coat,honey,S(.53,.6,l));
        coat=mix(coat,silk,S(.76,.84,l));
        border=straw;
    }
    col=mix(col,border,fade*edge);
    return mix(col,coat,fade*v.a);
}

void fragment() {
	vec2 st=UV;
	vec3 rgb=texture(TEXTURE,st).rgb;
	if(pass_kind==1){
		vec4 key=texture(field,st);
		float fine=floor(key.a*255.+.5);
		vec2 q=(floor(key.rg*255.+.5)*16.+vec2(floor(fine/16.),mod(fine,16.)))/4095.;
		rgb+=texture(battle,q).rgb*key.b;
	}
	if(pass_kind==2){
		vec4 rule=texture(field,st);
		if(rule.b>.00001)rgb=imprint(rgb,rule);
	}
	COLOR=vec4(rgb,1.);
}
