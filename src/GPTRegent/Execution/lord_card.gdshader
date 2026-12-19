shader_type canvas_item;
render_mode unshaded;
uniform sampler2D art : source_color, filter_linear, repeat_disable;
uniform float phase;
void fragment(){
	vec2 w=(UV-.5)*vec2(.45,.343);
	w.x*=1.+w.y*.084;
	vec2 b=vec2(.215,.1634);
	vec2 d=abs(w)-b;
	float dist=max(max(d.x,d.y),d.x+d.y+.011);
	vec3 paper=vec3(1.,.947,.812);
	vec3 edge=mix(paper,vec3(1.,.705,.288),smoothstep(-.14,.13,w.y)+.11*sin(phase));
	vec3 c=texture(art,w/(2.*b)+.5).rgb;
	float a=w.x+.32*w.y+.63*cos(phase-.24);
	float gleam=exp(-pow(abs(a/.065),2.))+.48*exp(-pow(abs((a+.12)/.011),2.));
	c+=vec3(.25,.213,.162)*gleam;
	COLOR=vec4(mix(c,edge,smoothstep(-.001,.001,dist)),COLOR.a*(1.-smoothstep(.006,.008,dist)));
}
