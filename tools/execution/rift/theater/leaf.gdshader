shader_type canvas_item;
render_mode unshaded;
// Cut glass photo mount. The live 4:3 image extends up to the bevel.
uniform sampler2D art : source_color, filter_linear_mipmap, repeat_disable;
uniform vec2 tilt;
uniform float phase;
uniform float reveal=1.;
uniform float ratio=1.236;
uniform float warm=1.;
uniform float design=0.;
uniform float zoom=0.;
uniform float flare=0.;

float stock(vec2 p, vec2 b) {
	vec2 v = abs(p) - b + .016;
	float d = length(max(v,vec2(0.)))+min(max(v.x,v.y),0.)-.016;
	d=max(d,(abs(p.x+p.y)-b.x-b.y+.051)*.7071);
	return d;
}
float lobe(float x,float w) {
	float v=x/w;
	return exp(-v*v);
}
float diamond(vec2 p,vec2 r){
	vec2 q=abs(p)/r;
	return 1.-smoothstep(.972,1.031,sqrt(q.x)+sqrt(q.y));
}
void fragment(){
	vec2 screen=(UV-.5)*1.92;
	float a=tilt.x, b=tilt.y;
	vec3 right=vec3(cos(a),0.,-sin(a));
	vec3 down=vec3(sin(a)*sin(b),cos(b),cos(a)*sin(b));
	vec3 n=cross(right,down);
	vec3 cam=vec3(0.,0.,2.84);
	vec3 ray=vec3(screen,-cam.z);
	float t=-dot(cam,n)/dot(ray,n);
	vec3 point=cam+t*ray;
	vec2 p=vec2(dot(point,right),dot(point,down));
	vec2 slope=vec2(dot(ray,right),dot(ray,down))/dot(ray,n);
	vec2 card=vec2(ratio,1.)*.5;
	float d=stock(p,card);
	float aa=max(fwidth(d)*.67,.00084);
	float seal=1.-smoothstep(-aa,aa,d);
	float outline=min(d,stock(p-slope*.025,card));
	float block=1.-smoothstep(-aa,aa,outline);
	float moving=p.x+.391*p.y+.89*n.x-.37*n.y;
	float hot=1.66*sin(phase-.21)+.347;
	float wide=lobe(moving-hot,.233);
	float line=lobe(moving-hot+.161,.037);
	float secondary=lobe(p.x-.12*p.y+.673*n.x+.37*n.y+hot*.627-.73,.081);
	vec3 fire=vec3(1.,.745,.328);
	vec3 ivory=vec3(1.,.965,.874);
	vec3 ink=vec3(.055,.034,.116);
	vec3 edge=mix(vec3(.42,.221,.083),ivory,.381+.27*sin(p.x*7.-p.y*5.+phase)+.13*n.y+.23*wide);
	vec3 varnish=.5+.5*cos(TAU*(moving*.63-.15*phase+vec3(.091,.63,.43)+.07*sin(4.*p.y-6.*p.x)));
	vec3 metal=mix(fire,ivory,.52+.23*warm+.12*sin(phase*2.+p.y*5.1));
	vec3 board=mix(ink,metal,step(.4,warm));
	float r=design<1.5?.018:.041;
	float w=card.x-r;
	float h=.75*w;
	float y0=-card.y+r+(.011+.026*step(1.5,design));
	vec2 sample_at=p-vec2(0.,y0+h);
	vec2 uv=(sample_at-.014*slope)/vec2(w,h)*.5+.5;
	float window=1.-smoothstep(-aa,aa,max(abs(sample_at.x)-w,abs(sample_at.y)-h));
	vec3 print_color=texture(art,uv).rgb;
	// Refraction confined to the inner lip and subtle diffraction in the print.
	float glare=.513*wide+.184*line+.22*secondary;
	float rim=1.-clamp(dot(n,normalize(-ray)),0.,1.);
	vec3 imprint=print_color+glare*(.034+.123*varnish);
	imprint+=vec3(.167,.158,.157)*rim;
	float bottom=(p.y-y0-h*2.)/(.5-y0-h*2.);
	float sig=diamond(vec2(p.x,p.y-(y0+2.*h+.5)*.5),vec2(.091,.463*(.5-y0-h*2.)));
	float slash=1.-smoothstep(.014,.016,abs(p.x+.14*p.y+.21));
	board=mix(board,warm>.4?ink:fire,sig);
	if(design>1.5){
		float slit=lobe(bottom-.482,.009)*smoothstep(.09,.12,abs(p.x))*(1.-smoothstep(.311,.317,abs(p.x)));
		board=mix(board,fire,slit);
		board+=.341*fire*diamond(vec2(p.x,p.y-.49),vec2(.156,.14));
	}
	board+=metal*(glare*.46+.162*secondary);
	vec3 rgb=mix(board,imprint,window);
	rgb=mix(rgb,metal,1.-smoothstep(.0019,.0061,abs(d+.0047)));
	rgb+=glare*(.42*varnish+.32)*lobe(d+.007,.018);
	rgb+=.13*ivory*line*(.4+zoom)+.18*fire*flare;
	vec3 side=mix(edge,ink,.21+.11*sin(172.*outline));
	float shadow=exp(-max(0.,stock(p-vec2(.023,.036),card))*23.)*.74;
	float bloom=exp(-max(0.,outline)*46.)*(.184+.176*wide+.041*zoom);
	vec3 surround=mix(ink,ivory,bloom/max(.0001,bloom+shadow));
	COLOR=vec4(mix(surround,mix(side,rgb,seal),block),mix(min(.83,bloom+shadow),1.,block)*smoothstep(0.,.31,reveal)*COLOR.a);
}
