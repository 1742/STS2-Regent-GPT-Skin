// Relief cuts. Geometry in screen height, origin at the optical centre.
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
float paperScale=0.;
float px=0.;
float fill(float distance){return S(px*.64,-px*.64,distance);}
float stroke(float d,float w){return fill(abs(d)-w);}
float linework(vec2 p,float pitch,float coverage,float angle){
    float loc=rot(p,-angle).y;
    float a=abs(fract(loc/pitch)-.5);
    return S(coverage*.5+px/pitch*.49,coverage*.5-px/pitch*.49,a);
}
float dots(vec2 p,float pitch,float value){
    vec2 point=fract(rot(p,-.416)/pitch)-.5;
    float r=length(point);
    float edge=sqrt(sat(value)/PI);
    return S(edge+px/pitch*.44,edge-px/pitch*.44,r);
}
float foil(vec2 p,float frame){
    float k=noise(p*vec2(3.61,7.1)+vec2(frame*.031,-frame*.067));
    float code=hash(floor(p*663.)+floor(frame));
    return k*.41+.13*code;
}
float glint(vec2 p,vec2 size,float pinch){
    vec2 r=abs(p)/size;
    return fill((max(r.x,r.y)+(1./pinch-1.)*min(r.x,r.y)-1.)*min(size.x,size.y));
}
float cusp(vec2 p,vec2 size){
    vec2 u=sqrt(abs(p)/size);
    return fill((u.x+u.y-1.)*.53*min(size.x,size.y));
}
float sheet(sampler2D cel,vec2 p,vec2 center,float zoom,float roll){
    vec2 st=rot(p,-roll)/(ASP*zoom)+center;
    return texture(cel,st).r;
}
float curve(vec2 q,float ruler){
    float d=length(q);
    float phi=atan(q.y,q.x);
    float l=fract(phi/TAU+.5);
    return stroke(d-ruler,.0016+.00165*sin(l*PI));
}
float radialTicks(vec2 q,float radius,float len,float count,float phase){
    float dist=length(q)-radius;
    float t=atan(q.y,q.x)/TAU+.5+phase;
    float id=floor(count*t);
    float k=step(.97,fract(id*.183));
    float tick=(.24+.76*step(.91,fract(id*.131))+.66*h1(id))*len;
    float dx=(fract(count*t)-.5)*TAU*radius/count;
    return fill(max(abs(dx)-(.00073+.0016*k),abs(dist-tick*.5)-tick*.5));
}
float printTooth(vec2 p,float t,float width){
    float selector=hash(floor(p*vec2(109.,235.))+floor(t)*.328);
    float wear=hash(floor(p*vec2(1273.,721.))+floor(t*.5));
    return step(.972+.027*selector,wear)*width;
}
vec3 lay(vec3 sheet,vec3 paint,float amount){return mix(sheet,paint,sat(amount));}
vec3 inked(vec3 col,vec2 p){
    float grain=hash(floor(uv*resolution)+vec2(12.,floor(.5*f)));
    float pin=printTooth(p,f,.24);
    return clamp(col*(.993+.013*grain)+vec3(.039,.031,.01)*(grain-.5)+pin*vec3(.38,.31,.2),0.,1.);
}
float dry(vec2 p){
    float coat=noise(p*vec2(52.,157.));
    float scrub=noise(p*vec2(73.,741.));
    return S(.42,.78,.54*coat+.46*scrub);
}
float arced(vec2 p,float rad,float thick,float turn){
    vec2 b=rot(p,-turn);
    float dist=length(b)-rad;
    float phi=atan(b.y,b.x)/TAU+.5;
    float t=thick*pow(sin(phi*PI),1.21)*S(.02,.33,phi);
    return stroke(dist,t);
}
float sliver(vec2 p,float a,float left,float right,float y,float h){
    vec2 xy=rot(p,-a)-vec2(0.,y);
    float x=xy.x;
    float t=sat((x-left)/(right-left));
    float w=h*4.*t*(1.-t);
    return fill(max(abs(xy.y)-w,max(left-x,x-right)));
}
