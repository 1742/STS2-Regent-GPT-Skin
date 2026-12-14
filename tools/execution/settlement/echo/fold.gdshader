shader_type canvas_item;
render_mode unshaded;
uniform float frame;
uniform vec2 origin;
// The eclipse follows the last rendered card centre.
const vec3 ink=vec3(.068,.039,.146);
const vec3 plum=vec3(.226,.115,.57);
const vec3 iris=vec3(.373,.238,.809);
const vec3 foil=vec3(1.,.713,.239);
const vec3 cream=vec3(1.,.962,.865);
float inside(float d){return 1.-smoothstep(-.95,.95,d);}
float sparkle(vec2 q){
 vec2 r=sqrt(abs(q));
 return (r.x+r.y)*(r.x+r.y);
}
void fragment(){
 float k=frame;
 vec2 xy=UV*vec2(1280.,720.);
 float glide=smoothstep(3.4,10.5,k);
 vec2 c=mix(origin,vec2(651.,341.),glide);
 vec2 p=xy-c;
 float a=.22-.21*smoothstep(6.,16.,k);
 vec2 q=mat2(vec2(cos(a),sin(a)),vec2(-sin(a),cos(a)))*p;
 float t=smoothstep(1.8,10.,k);
 float diag=xy.x-xy.y*.53;
 float w=mix(1480.,-570.,t);
 float edge=w-diag;
 float u=smoothstep(11.,24.,k);
 float radius=25.+smoothstep(11.,14.,k)*92.+u*u*1610.;
 float cut=sparkle(q*vec2(.80,1.12))-radius;
 float m=inside(edge);
 vec2 z=vec2(xy.x+.27*xy.y,xy.y-.27*xy.x);
 float tooth=length(mod(z,vec2(9.))-4.5);
 float dots=inside(tooth-3.4+2.8*UV.y);
 vec3 col=mix(ink,plum,clamp(.84-UV.y+.23*UV.x,0.,1.));
 col=mix(col,iris,.32*dots);
 // Raking strips cut from the title block.
 float strip=z.y+156.*glide-70.*u;
 col=mix(col,ink,inside(strip-92.)+inside(558.-strip));
 col=mix(col,foil,inside(abs(strip-557.)-2.));
 col=mix(col,cream,inside(abs(strip-77.)-4.));
 col=mix(col,iris,inside(abs(strip-54.)-10.));
 col=mix(col,cream,inside(abs(strip-41.)-1.3));
 col=mix(col,foil,inside(abs(strip-587.)-8.)*step(.52,fract(z.x/28.)));
 // An offset crescent and screen-printed penumbra, in the same axis as the palm.
 float r=length(q);
 float sun=113.+103.*glide+u*345.;
 float theta=atan(q.y,q.x);
 float turn=floor(k*.5)*.021;
 float spoke=sin(theta*19.+turn+sin(theta*8.)*1.6);
 float burst=smoothstep(.948,.97,spoke)*(.39+.61*dots);
 float chip=step(.77,fract(7.*theta+turn));
 col=mix(col,iris,.57*burst*inside(sun-r)*(1.-smoothstep(282.,810.,r)));
 col=mix(col,cream,.65*chip*inside(abs(r-sun-28.)-1.5));
 col=mix(col,foil,inside(abs(r-sun-62.)-1.)*inside(q.y+57.));
 // Negative moons ride the upper paper strip in two-frame steps.
 vec2 lane=vec2(z.x-291.+floor(k*.5)*7.,strip-151.);
 float slot=floor(lane.x/54.+.5);
 vec2 disc=lane-vec2(slot*54.,0.);
 float phase=inside(length(disc)-13.)*inside(abs(slot)-3.5);
 col=mix(col,cream,phase*(1.-inside(length(disc-vec2((slot<0.?-1.:1.)*(26.-abs(slot)*6.5),0.))-13.)));
 float shard=sparkle((z-vec2(936.+k*3.,438.))*vec2(.68,1.));
 col=mix(col,foil,inside(shard-51.));
 col=mix(col,cream,inside(shard-32.));
 col=mix(col,cream,inside(sparkle(z-vec2(1021.+k*4.,412.))-19.));
 float gleam=abs(q.y+.38*q.x+21.)-max(.1,4.-abs(q.x)*.006);
 col=mix(col,cream,inside(gleam));
 float lun=length(q-vec2(56.+u*100.,-31.))-sun;
 col=mix(col,foil,inside(r-sun));
 col=mix(col,ink,inside(lun)*inside(r-sun+1.));
 col=mix(col,cream,.36*dots*inside(r-sun)*inside(3.-lun));
 col=mix(col,iris,.24*dots*inside(lun)*smoothstep(25.,sun,r));
 col=mix(col,cream,inside(abs(r-sun-12.)-.85)*step(.0,q.x*q.y));
 float ray=abs(q.y+.078*q.x)-max(0.,3.2-.004*abs(q.x));
 col=mix(col,foil,inside(ray));
 col=mix(col,cream,inside(abs(q.y+.078*q.x+8.)-.72));
 float s=sparkle(q*vec2(.8,1.2));
 col=mix(col,foil,inside(s-(135.+50.*glide)));
 col=mix(col,cream,inside(s-(106.+42.*glide)));
 col=mix(col,ink,inside(s-35.));
 col=mix(col,iris,inside(-edge-133.));
 col=mix(col,ink,inside(-edge-96.));
 col=mix(col,cream,inside(-edge-64.));
 col=mix(col,foil,inside(-edge-18.));
 col=mix(col,plum,inside(-edge-86.)*inside(edge+68.)*dots);
 col=mix(col,ink,inside(-edge-12.));
 // The engraving changes to a transparent aperture above the live reward layer.
 if(k>=11.){
  col=mix(col,iris,inside(cut-112.));
  col=mix(col,ink,inside(cut-78.));
  col=mix(col,foil,inside(cut-58.));
  col=mix(col,cream,inside(cut-41.));
  col=mix(col,ink,inside(cut-9.));
  m*=inside(-cut);
 }
 float tw=smoothstep(0.,2.7,k)*(1.-smoothstep(6.,10.,k));
 float star=inside(s-176.*tw)*tw;
 vec2 tail=c+vec2(182.,-54.)-xy;
 float glint=inside(sparkle(tail)-36.*tw)*tw;
 star=max(star,glint);
 float slash=abs(q.y+.04*q.x)-max(0.,2.3*tw-.0036*abs(q.x));
 star=max(star,inside(slash)*tw*inside(abs(q.x)-740.*tw));
 float border=inside(s-205.*tw)*tw;
 col=mix(col,mix(ink,cream,star),border);
 col=mix(col,cream,star);
 COLOR=vec4(col,max(max(m,star),border));
}
