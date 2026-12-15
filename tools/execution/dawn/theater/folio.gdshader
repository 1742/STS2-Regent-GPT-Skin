shader_type canvas_item;
render_mode unshaded;

// Based on the Astra print shader. The new copper and separate die are registered at 1440 x 2000.
// Local units are card heights. The display quad includes room for tilt and glow.
uniform sampler2D ink : source_color, filter_linear_mipmap, repeat_disable;
uniform sampler2D foil : filter_linear_mipmap, repeat_disable;
uniform sampler2D art : source_color, filter_linear_mipmap, repeat_disable;
uniform vec2 tilt;
uniform float phase;
uniform float reveal;

float edge(vec2 p) {
 vec2 q = abs(p) - vec2(0.328,0.468);
 return length(max(q,vec2(0.0)))+min(max(q.x,q.y),0.0)-0.032;
}
float beam(float x, float width) {
 float a=x/width;
 return exp(-a*a);
}
vec3 spectrum(float t) {
 return 0.5+0.5*cos(6.283185*(t+vec3(0.0,0.66,0.33)));
}
float glint(vec2 p) {
 vec2 d=abs(p);
 return exp(-length(p)*90.0)+beam(d.x,0.0016)*beam(d.y,0.034)+beam(d.y,0.0016)*beam(d.x,0.029);
}
void fragment(){
 vec2 screen=(UV-.5)*1.45;
 float a=tilt.x, b=tilt.y;
 vec3 right=vec3(cos(a),0.,-sin(a));
 vec3 down=vec3(sin(a)*sin(b),cos(b),cos(a)*sin(b));
 vec3 n=cross(right,down);
 vec3 camera=vec3(0.,0.,2.15);
 vec3 ray=vec3(screen,-camera.z);
 float t=-dot(camera,n)/dot(ray,n);
 vec3 point=camera+t*ray;
 vec2 p=vec2(dot(point,right),dot(point,down));
 vec2 slope=vec2(dot(ray,right),dot(ray,down))/dot(ray,n);
 float sd=edge(p);
 float aa=max(fwidth(sd),.0007);
 float base=edge(p-slope*.015);
 float outline=min(base,sd);
 float mask=1.-smoothstep(-aa,aa,sd);
 float thickness=1.-smoothstep(-aa,aa,outline);
 vec2 uv=p/vec2(.72,1.)+.5;
 vec4 frame=texture(ink,uv);
 float metal=texture(foil,uv).r;
 vec2 art_uv=(p-.022*slope-vec2(0.,-.1665))/vec2(.654,.497)+.5;
 vec3 pic=texture(art,art_uv).rgb;
 float is_art=1.-frame.a;
 vec3 rgb=mix(pic,frame.rgb,frame.a);
 vec3 view=normalize(-ray);
 float rim=1.0-clamp(dot(n,view),0.,1.);
 // Sweeping softbox and a second, narrow diffraction band on the engraved lines.
 float stripe=p.x-.42*p.y+.66*n.x-.29*n.y;
 float shine=.69*sin(phase*2.-1.21)+.28;
 float wide=beam(stripe-shine,.17);
 float fine=beam(stripe-shine-.13,.025);
 float burn=beam(stripe-(reveal*2.1-1.18),.13);
 float grating=.5+.5*sin(p.y*340.+sin(p.x*33.)*2.);
 vec3 spectral=mix(vec3(.97,.58,.21),spectrum(.8*stripe+.4*p.y+.26*sin(9.*p.y+4.*p.x)+phase/TAU),.43);
 float reflection=pow(max(dot(reflect(-view,n),normalize(vec3(-.44,-.26,1.))),0.),12.);
 float gloss=.12+wide*.65+fine*.22+reflection*.36;
 rgb=mix(rgb,vec3(.98,.91,.73)+.3*spectral,metal*gloss*.74);
 rgb+=metal*gloss*spectral*.45;
 rgb+=is_art*(spectral*(.13+.045*grating)+vec3(.036))*gloss;
 rgb*=1.-(.15-.15*spectral)*wide*(1.-is_art);
 rgb+=vec3(1.,.96,.84)*(.24*burn+.07*fine+.21*rim);
 for(int i=0;i<4;i++){
  float j=float(i);
  vec2 at=vec2(.54*fract(.67*j+.6)-.27,.38*fract(.43*j+.15)-.36);
  float flash=pow(.5+.5*cos(phase*3.+j*4.6),7.);
  rgb+=glint(p+ .023*slope-at)*flash*vec3(1.4,1.28,.89);
 }
 rgb+=vec3(1.,.85,.5)*.36*beam(sd,.006);
 vec3 side=mix(vec3(.29,.16,.11),vec3(1.,.8,.44),.63+.34*sin(19.*p.y+phase));
 float glow=exp(-max(0.,outline)*34.)*(.31+.134*wide);
 float shadow=exp(-max(0.,edge(p-vec2(.016,.032)))*23.)*.67;
 vec3 halo=mix(vec3(.065,.035,.17),vec3(1.,.82,.49),glow/max(glow+shadow,.001));
 COLOR=vec4(mix(halo,mix(side,rgb,mask),thickness),mix(glow+shadow,1.,thickness)*smoothstep(0.,.26,reveal)*COLOR.a);
}
