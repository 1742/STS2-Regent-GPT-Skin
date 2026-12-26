shader_type canvas_item;
render_mode unshaded;
uniform int slot;
uniform float head_scale=1.;
uniform vec4 fall;
uniform sampler2D erosion : filter_nearest,repeat_disable;
uniform vec4 trunk;
uniform vec4 cloth;
uniform vec4 skirt;
uniform vec4 limb;
uniform vec4 source_pose;
uniform vec4 sheet;
uniform vec4 links[7];
vec2 turn(vec2 p,vec2 center,float angle){
 float c=cos(angle),s=sin(angle);
 return center+mat2(vec2(c,s),vec2(-s,c))*(p-center);
}
varying vec4 tint;
vec2 head_uv(vec2 p,vec2 neck){
 float w=(1.-smoothstep(143.,178.,p.y))*(1.-smoothstep(80.,175.,abs(p.x-neck.x)));
 return mix(p,neck+(p-neck)/head_scale,w);
}
void vertex(){
 tint=COLOR;
 VERTEX=UV*vec2(832.,896.)-vec2(444.,847.);
}
void fragment(){
 vec2 p=UV*vec2(832.,896.)-vec2(160.,96.)-trunk.xy;
 vec2 hip=vec2(309.,310.);
 vec2 neck=vec2(307.,150.);
 if(slot==0){
  for(int i=0;i<7;i++){
   vec4 h=links[i];
   float w=i==0?1.:smoothstep(-21.,21.,dot(p-h.xy,vec2(cos(h.z),sin(h.z))));
   p=turn(p,h.xy,-h.w*w);
  }
 }else if(slot==1){
  p=turn(turn(p,hip,-trunk.z),neck,-trunk.w);
  p=head_uv(p,neck);
  float w=smoothstep(0.,220.,270.-p.x);
  float phase=2.6*(fall.x-1.4)-w*1.7-p.y*.011;
  vec2 air=vec2(20.,34.)*cloth.x;
  vec2 drift=vec2(45.*fall.z+21.*cloth.x*sin(phase+.7),-13.*fall.z-14.*cloth.x-18.*cloth.x*sin(phase));
  p+=w*mix(air,drift,smoothstep(.1,.7,fall.x));
 }else if(slot==2||slot==8){
  vec2 a=slot==8?vec2(260.,188.):vec2(354.,193.);
  vec2 e=slot==8?vec2(232.,282.):vec2(393.,251.);
  p=turn(turn(p,hip,-trunk.z),a,-limb.x);
  float axis=limb.y*.5+radians(slot==8?12.:-100.);
  float f=smoothstep(-29.,29.,dot(p-e,vec2(-sin(axis),cos(axis))));
  p=turn(p,e,(limb.w-limb.y)*f);
  p=turn(turn(p,a,limb.z),hip,source_pose.z)+source_pose.xy;
 }else if(slot==4||slot==5){
  vec2 k=slot==5?vec2(500.,680.):vec2(512.,686.);
  vec2 foot=vec2(slot==5?237.:331.,k.y)+limb.zw-trunk.xy;
  p=turn(p,foot,-radians(slot==5?17.:12.)*fall.w*smoothstep(640.,694.,p.y));
  float y=p.y;
  vec2 corr=vec2(0.);
  for(int i=0;i<3;i++){
   float u=smoothstep(352.,k.x,y), v=smoothstep(k.x,k.y-22.,y);
   corr=u*(trunk.xy-limb.xy)+v*(limb.xy-limb.zw);
   y=p.y+corr.y;
  }
  p+=corr;
 }else{
  p=turn(p,hip,-trunk.z*smoothstep(0.,104.,340.-p.y));
  p=turn(p,neck,-trunk.w*smoothstep(0.,45.,177.-p.y));
  if(slot==6)p=head_uv(p,neck);
  float w=smoothstep(328.,713.,p.y),side=clamp((p.x-306.)/133.,-1.,1.);
  p.x+=w*(trunk.x-(skirt.x+side*skirt.y)*(.56+.44*side*side));
  p.y+=w*trunk.y+side*(1.-w)*smoothstep(300.,395.,p.y)*6.*cloth.z;
  p.y+=w*side*side*(9.+skirt.z*side+skirt.w);
  if(fall.x>0.){
   float phase=2.6*(fall.x-1.4)-w*1.3+(p.x-310.)*.009;
   p.x+=w*fall.z*cloth.x*((p.x-310.)*.095-11.*sin(phase));
   p.y-=w*fall.w*(10.+7.*cos(phase))*smoothstep(34.,134.,abs(p.x-310.));
  }
  if(slot==3){
   float hem=smoothstep(510.,715.,p.y);
   p.x+=hem*(6.*cloth.y-3.*cloth.x);
   p.y+=hem*(5.*cloth.y+3.*(cloth.y-cloth.x)*cos((p.x-280.)/25.));
  }
  if(slot==7)p+=smoothstep(308.,455.,p.y)*vec2(8.*cloth.x+3.*cloth.y,4.*cloth.y);
 }
 vec2 uv=(p-sheet.xy)/sheet.zw;
 vec4 col=textureLod(TEXTURE,uv,sheet.z>510.?2.25:1.25);
 if(fall.x>2.8){
  float age=fall.x-2.96-1.19*texture(erosion,UV-vec2(0.,fall.y/896.)).r;
  col.rgb=mix(col.rgb,vec3(1.),smoothstep(-.12,-.015,age));
  col.a*=1.-smoothstep(-.018,.03,age);
 }
 if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))col=vec4(0.);
 COLOR=col*tint;
}
