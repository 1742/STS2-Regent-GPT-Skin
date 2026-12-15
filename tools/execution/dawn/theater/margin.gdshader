shader_type canvas_item;
render_mode unshaded;
// The placeholder reward capture belongs to the older preview. Match the figure
// in its dimmed left margin to our own offline black-outfit still.
uniform sampler2D forest : source_color, filter_linear, repeat_disable;
void fragment(){
	vec3 behind = texture(TEXTURE, UV).rgb;
	vec3 same_room = texture(forest, UV).rgb * .15;
	vec2 edge = abs(UV-vec2(.24,.526));
	float cover = 1.-smoothstep(.82,1.,max(edge.x/.114,edge.y/.179));
	COLOR = vec4(mix(behind,same_room,cover),1.);
}
