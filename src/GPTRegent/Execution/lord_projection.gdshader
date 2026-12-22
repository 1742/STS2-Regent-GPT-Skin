shader_type canvas_item;
render_mode unshaded;
uniform sampler2D arena : source_color, filter_linear, repeat_disable;
uniform sampler2D subject : source_color, filter_linear, repeat_disable;
uniform sampler2D plate : filter_nearest, repeat_disable;
uniform int exposure;
uniform bool marquee = false;
const vec3 ink=vec3(.042,.031,.081), indian=vec3(.117,.067,.209);
const vec3 honey=vec3(1.,.713,.206), silk=vec3(1.,.969,.897);
const vec3 straw=vec3(1.,.858,.45), muted=vec3(.453,.335,.591);

void fragment(){
	vec3 film=texture(TEXTURE,UV).rgb;
	vec4 rule=texture(plate,UV);
	if(marquee && exposure<51){
		film+=texture(arena,UV).rgb*rule.r;
	}else if(exposure<19){
		vec3 field=texture(arena,UV).rgb;
		vec3 sepia=vec3(1.06,.89,.69)*dot(field,vec3(.299,.587,.114));
		film+=mix(field,sepia,.82*smoothstep(0.,6.,float(exposure)+1.))*rule.g;
	}else if(rule.b>.0){
		int code=int(floor(rule.a*255.+.5));
		vec2 q=rule.xy;
		vec4 art=texture(subject,q);
		float edge=art.a;
		for(int j=0;j<8;j++){
			float th=float(j)*.785398;
			edge=max(edge,texture(subject,q+.011*vec2(cos(th),sin(th))).a);
		}
		float l=dot(art.rgb,vec3(.32,.52,.16));
		vec3 coat=ink, border=silk;
		if(code==2){
			coat=mix(ink,indian,smoothstep(.27,.31,l));
			coat=mix(coat,honey,smoothstep(.55,.6,l));
			coat=mix(coat,silk,smoothstep(.79,.81,l));
			border=ink;
		}
		if(code==3){coat=silk;border=ink;}
		if(code==4){border=honey;}
		if(code==7){border=ink;}
		if(code==8){coat=vec3(1.,.991,.979);border=coat;}
		if(code==9){
			coat=mix(honey,straw,smoothstep(.25,.4,l));
			coat=mix(coat,ink,smoothstep(.54,.61,l));
			coat=mix(coat,silk,smoothstep(.78,.81,l));
			border=honey;
		}
		if(code==10){
			coat=mix(indian,muted,smoothstep(.27,.5,l));
			coat=mix(coat,honey,smoothstep(.53,.6,l));
			coat=mix(coat,silk,smoothstep(.76,.84,l));
			border=straw;
		}
		if(marquee && code>=11){
			vec3 black=vec3(.012,.007,.021);
			vec3 gold=vec3(1.,.753,.298);
			vec3 paper=vec3(1.,.956,.842);
			// Live enemy textures are brighter than the pre-keyed demonstration plate.
			float light=smoothstep(.67,.71,l);
			coat=mix(black,vec3(1.,.691,.075),light);
			coat=mix(coat,paper,smoothstep(.82,.87,l));
			border=vec3(1.,.728,.026);
			if(code==11){
				coat=mix(vec3(.125,.065,.194),muted,smoothstep(.27,.5,l));
				coat=mix(coat,gold,light);
				coat=mix(coat,paper,smoothstep(.78,.81,l));
				border=vec3(1.,.84,.512);
			}
			if(code==12){
				coat=mix(gold,vec3(.32,.178,.091),smoothstep(.52,.89,coat.r));
				edge=0.;
			}
			if(code>=14){
				coat=code==15?paper:vec3(.039,.025,.074);
				border=coat;
			}
		}
		film=mix(mix(film,border,rule.b*edge),coat,rule.b*art.a);
	}
	COLOR=vec4(film,COLOR.a);
}
