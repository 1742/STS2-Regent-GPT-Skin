in vec2 uv;
out vec4 color;
uniform vec2 resolution;
const float PI=3.141592654;
const float TAU=6.283185307;
const vec2 ASP=vec2(16./9.,1.);
float sat(float x){return clamp(x,0.,1.);}
float S(float a,float b,float x){float w=sat((x-a)/(b-a));return w*w*(3.-2.*w);}
float sq(float x){return x*x;}
float bell(float x){return exp(-x*x);}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c)*p;}
float h1(float v){vec3 p=fract(v*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
vec3 h3(float v){vec3 p=fract(v*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.xxy+p.yzz)*p.zyx);}
float hash(vec2 v){vec3 p=fract(vec3(v.xyx)*vec3(.1031,.11369,.13787)); p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float wisps(vec2 p){
    float a=0.;float g=.53;
    for(int i=0;i<5;++i){a+=g*noise(p);g*=.51;p=rot(p,1.143)*2.12+vec2(4.21,21.87);}
    return a;
}
float star(vec2 p,float size){
    vec2 a=abs(p)/max(.00001,size);
    float d=sqrt(a.x)+sqrt(a.y);
    return S(1.04,.95,d)+.45*exp(-d*1.62)+.24*exp(-length(a)*5.);
}
float dotstars(vec2 p,float scale,float seed){
    p*=scale;
    vec2 i=floor(p);
    vec2 c=vec2(hash(i+seed),hash(i+seed+22.7))*.8+.1;
    float r=hash(i+seed-3.2);
    float w=(.00052+.0016*pow(r,16.))*scale;
    float d=length(fract(p)-c);
    return (.25+pow(r,4.))*(.9*bell(d/w)+.13*bell(.21*d/w))*S(.47,.99,r);
}
vec3 over(vec3 a,vec3 b){return 1.-(1.-a)*(1.-b);}
float lum(vec3 a){return dot(a,vec3(.2126,.7152,.0722));}
vec3 softclip(vec3 a){
    return min(a,vec3(.84))+vec3(.16)*(1.-exp(-max(vec3(0.),a-.84)/.16));
}
