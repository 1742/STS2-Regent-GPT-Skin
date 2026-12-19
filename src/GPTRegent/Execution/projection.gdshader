shader_type canvas_item;
render_mode unshaded;
uniform sampler2D arena : source_color, filter_linear, repeat_disable;
uniform sampler2D subject : source_color, filter_linear, repeat_disable;
uniform sampler2D plate : filter_linear, repeat_disable;
uniform int exposure;
void fragment(){
 vec4 film=texture(TEXTURE,UV);
 vec3 coord=texture(plate,UV).rgb;
 if(exposure<13){
  float t=smoothstep(.08,.98,float(exposure)/13.);
  vec2 pivot=vec2(.287,.506);
  vec2 q=pivot+(UV-pivot)/(1.+.067*t);
  film.rgb+=texture(arena,q).rgb*coord.b;
 }else if(coord.b>.06){
  vec2 q=coord.rg;
  vec4 art=texture(subject,q);
  float d=.010;
  float border=max(max(texture(subject,q+vec2(d,0)).a,texture(subject,q-vec2(d,0)).a),
                   max(texture(subject,q+vec2(0,d)).a,texture(subject,q-vec2(0,d)).a));
  bool negative=exposure==173;
  vec3 cream=vec3(1.,.961,.86);
  vec3 dark=vec3(.033,.022,.079);
  vec3 ink=negative?cream:dark;
  if(exposure<172 || (exposure>=176 && exposure<=182)){
   float l=dot(art.rgb,vec3(.34,.51,.15));
   float bands=smoothstep(.29,.33,l)*.33+smoothstep(.5,.53,l)*.38+smoothstep(.74,.78,l)*.29;
   ink=mix(dark,vec3(.65,.51,.99),bands);
  }
  float a=coord.b;
  if(exposure<172||exposure>=175)
    film.rgb=mix(film.rgb,negative?dark:cream,border*a);
  film.rgb=mix(film.rgb,ink,art.a*a);
 }
 COLOR=vec4(film.rgb,COLOR.a);
}
