#version 330
uniform float time,horizon,amount;
uniform vec2 size;
uniform int look;
out vec2 local;
out vec3 light;
out float energy,minor,major;
out float focus;
out float front;
out float tear;
const vec2 A=vec2(16./9.,1.);
const float F=1.282;
const float H=14.741;
float rnd(float p){
    vec3 a=fract(vec3(p)*vec3(.1377,.103,.0973));
    a+=dot(a,a.zxy+23.41);
    return fract((a.y+a.z)*a.x);
}
vec3 place(float u,float s,float h){
    float z=H+sin(u)*s;
    float x=.084*A.x*H/F+cos(u)*s;
    return vec3(.5+F*x/(A.x*z),horizon+(1.-h)*F/z,z);
}
void main(){
    int ix=gl_VertexID;
    int j=gl_InstanceID;
    float index=float(j);
    float flock=floor(index/7.);
    float parent=rnd(flock+327.14);
    float seed=rnd(12.07*index+884.23);
    float side=step(.5,rnd(flock+927.61));
    float rise=rnd(index*6.336);
    float lag=rnd(flock+98.96)*6.73;
    float breadth=rnd(index*41.787+124.43);
    float air=rnd(index+284.99);
    float b=rnd(127.904+index);
    float u=mix(3.14159265,.0,side)+1.153*(parent-.5)+.131*(seed-.5);
    float v=1.-step(.143,rnd(flock+734.));
    if(v>.5)u-=.573;
    float speed=.467+.391*rnd(flock+747.)+.135*seed;
    float rate=.241+.384*rnd(832.614+flock)+.116*rise;
    float gravity=.042+.012*b;
    float start=275.97+lag+.915*air;
    float t=time-start;
    float power=1.-smoothstep(.0,8.,lag);
    float initial=lag*.563;
    float r=initial+max(.0,t)*speed;
    float y=max(0.,t*(rate-.5*gravity*t));
    float spin=(air-.5)*.01;
    vec3 p=place(u+t*spin,r,y);
    vec3 prev=place(u+(t-1.)*spin,r-speed,max(.0,y-rate+gravity*(t-.5)));
    vec2 d=(p.xy-prev.xy)*A;
    float velocity=length(d);
    vec2 dir=d/max(1.e-5,velocity);
    vec2 N=vec2(-dir.y,dir.x);
    float near=clamp(13.23/max(1.,p.z),.66,1.86);
    float pupil=pow(b,4.3);
    float pixel=1./size.y;
    float wide=look==1?.89:1.32;
    minor=max(pixel*.7,(.00064+.00135*pupil)*near*wide);
    major=minor*(1.79+.74*air)+velocity*.137*(.491+.47*air);
    focus=1.-smoothstep(1.23,1.7,near);
    minor+=.0013*(1.-focus);
    energy=amount*smoothstep(.1,2.1,t)*smoothstep(.0,1.47,y)*(1.-smoothstep(9.,21.,t));
    energy*=.571+.523*pupil+.23*power;
    float active=look==1?.564:.941;
    energy*=step(rnd(43.74+index),active);
    light=mix(vec3(.784,.223,.051),vec3(1.41,1.17,.751),.381+.613*seed);
    front=step(.0,t)*smoothstep(16.4,11.,p.z);
    tear=step(.816,seed);
    vec2 point=vec2((ix%2==1?1.:-1.),(ix>1?1.:-1.));
    vec2 corner=(point.x*dir*major+point.y*minor*N)*1.76;
    local=1.76*point;
    gl_Position=vec4((p.xy+corner/A)*2.-1.,.0,1.);
    if(energy<.01||p.z<.91||p.z>28.)gl_Position=vec4(3.,3.,0.,1.);
}
