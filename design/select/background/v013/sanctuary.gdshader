shader_type canvas_item;
render_mode unshaded;
uniform sampler2D plate : source_color, filter_linear, repeat_disable;
uniform float preview_time = -1.0;
// PART_UNIFORMS
float sq(float x){return x*x;}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.31,73.17)))*4375.123);}
vec2 wind(vec2 p,float t,int kind){
 if(kind==0)return vec2(0.);
 if(kind==1||kind==2){
   bool right=kind==2;
   float u=smoothstep(0.,490.,(right?p.x-657.:383.-p.x)+.44*(p.y-360.));
   float a=t-1.2*u+(right?.32:0.);
   return u*vec2(13.*sin(a)+3.*sin(2.*a),19.*sin(a-.6)+4.*sin(2.*a+.5));
 }
 if(kind==3){
   float u=smoothstep(0.,750.,700.-p.x+.38*(p.y-1190.)),a=t-1.65*u-.32;
   return u*vec2(12.*sin(a+.9),32.*sin(a)+6.*sin(2.*a));
 }
 float u=smoothstep(0.,540.,p.y-755.),a=t-.86*u-.48;
 return u*vec2(14.*sin(a)+3.*sin(2.*a),9.*sin(a-.7));
}
vec4 over_piece(vec4 back,sampler2D tex,vec2 p,vec4 box,float t,int kind){
 vec2 d=p-box.xy;
 if(any(lessThan(d,vec2(-44.)))||any(greaterThan(d,box.zw+44.)))return back;
 vec2 uv=(d-wind(p,t,kind))/box.zw;
 if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return back;
 vec4 c=texture(tex,uv);
 return vec4(mix(back.rgb,c.rgb,c.a),back.a+(1.-back.a)*c.a);
}
float dust(vec2 p,float t){
 // One mote per cell. Fade before wrapping vertically.
 vec2 cell=floor(p/vec2(108.,152.)),f=mod(p,vec2(108.,152.));
 float h=hash(cell),k=hash(cell+17.),age=fract(h+t/TAU);
 vec2 d=f-vec2(23.+61.*k+12.*sin(t+h*TAU),130.-108.*age);
 float r=dot(d,d)/(01.1+3.1*h);
 return (exp(-r)+.16*exp(-r*.065))*sq(sin(PI*age))*(.42+.28*sin(3.*t+40.*k));
}
void fragment(){
 float t=TAU*mod(preview_time<0.?TIME:preview_time,12.)/12.;
 vec2 uv=SCREEN_UV;
 float ratio=SCREEN_PIXEL_SIZE.y/SCREEN_PIXEL_SIZE.x*(9./16.);
 if(ratio<=1.)uv.x=.75+(uv.x-.75)*ratio;
 else{
   float x=(uv.x-.5)*ratio+.5,e=(ratio-1.)*.5;
   uv.x=x;
   if(x<.22)uv.x=(x+e)*.22/(.22+e);
   if(x>.97)uv.x=1.-(1.+e-x)*.03/(.03+e);
 }
 vec2 size=vec2(1672.,941.),p=uv*size;
 float water=smoothstep(723.,830.,p.y);
 float ripple=sin(.79*p.y+.011*p.x-4.*t)+.5*sin(1.81*p.y-.017*p.x+6.*t)+.25*sin(3.1*p.y+8.*t);
 vec2 q=p+water*vec2(1.65*ripple,.31*sin(.23*p.y+.012*p.x-3.*t));
 vec3 col=texture(plate,q/size).rgb;
 vec3 gold=vec3(1.,.69,.34);
 float warm=smoothstep(.055,.32,col.r-col.b*.8)*smoothstep(.32,.93,col.r);
 // Let highlights travel along the painted arc and lake ring.
 // Follow the painted rim. Its centre is already nearly white, so move
 // the warm spill on BOTH sides of the rim as well as the bright core.
 vec2 e=(q-vec2(1070.,-298.))/vec2(563.,569.);
 float radial=(length(e)-1.)*566.;
 float along=566.*atan(e.x,e.y);
 float dx=mod(along-2160.*t/TAU+345.+360.,720.)-360.;
 float behind=max(-dx,0.);
 float front=max(dx,0.);
 float trail=exp(-sq(behind/108.)-sq(front/13.));
 float head=exp(-sq(dx/18.));
 float glow=exp(-sq(dx/46.));
 float rim=exp(-sq(radial/32.));
 col+=rim*(.055+.022*sin(t))*(warm*gold+.23*vec3(1.,.45,.13));
 col+=vec3(1.,.49,.15)*(trail*.46*exp(-sq(radial/6.))
                          +glow*.29*exp(-sq(radial/21.))
                          +head*.15*exp(-sq(radial/41.)));
 col+=vec3(1.,.89,.60)*head*.94*exp(-sq(radial/5.5));
 vec2 ring=(q-vec2(1014.,826.))/vec2(588.,55.);
 float edge=exp(-sq((length(ring)-1.)/.095));
 float a=atan(ring.y,ring.x+.00001);
 float sweep=pow(.5+.5*cos(3.*a-2.*t),12.);
 float flicker=.5+.5*sin(43.*a+4.*t+sin(13.*a-3.*t));
 col+=edge*(.48*sweep+.15*flicker)*(.26+warm)*gold;
 col+=water*warm*.085*ripple*gold;
 float area=smoothstep(625.,960.,p.x)*smoothstep(10.,115.,p.y)*(1.-smoothstep(684.,825.,p.y));
 col+=1.55*area*gold*(dust(p,t)+.55*dust(p*1.29+53.,2.*t));
 bool mirror=p.y>879.;
 vec2 pos=mirror?vec2(p.x-2.*ripple,1757.-p.y):p;
 vec2 local=(pos-vec2(935.822705,29.730203-15.*sin(2.*t)))/.5758584443;
 vec4 actor=vec4(0.);
 // PART_LAYERS
 float opacity=mirror?.31*clamp(1.-(p.y-879.)/63.,0.,1.):1.;
 COLOR=vec4(col*(1.-actor.a*opacity)+actor.rgb*opacity,1.);
}
