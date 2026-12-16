#version 330
#include "common.glsl"
uniform sampler2D sky;
uniform sampler2D actress;
uniform float horizon, pressure, shock, wind, ringT, heatIn, firstGlow, core, thunder;
uniform vec2 epicenter;
uniform float forceFrame, reflectFigure, foreshore, wakePulse, boil, tide, trough;
uniform int debug;
vec3 gather(vec2 st){
    vec2 p=vec2(st.x,clamp(st.y,.0,horizon-.001));
    return texture(sky,p).rgb;
}
float waves(vec2 P,float t){
    float r=sin(dot(P,vec2(2.4,13.52))+t+1.92*noise(vec2(P.x*1.63,P.y*2.47)+t*.341));
    float a=noise(P*vec2(5.37,6.13)+vec2(-.17,-.31)*t);
    float b=noise(P*vec2(8.7,18.73)+vec2(.24,-.58)*t+a);
    float c=noise(P*vec2(1.37,2.914)+vec2(-.205,-.275)*t);
    return r*.14+.51*a+.205*b+.285*c-.5;
}
void main(){
    vec2 p=uv;
    vec3 above=texture(sky,p).rgb;
    float h=p.y-horizon;
    if(h<-.03){color=vec4(above,1.);return;}
    float t=forceFrame/24.;
    vec2 radial=vec2(p.x-epicenter.x,h);
    float d=max(h,.000001);
    float u=.057+d;
    vec2 surface=vec2((p.x-.5)*1.461,.688)/u;
    float df=1./(u*u*resolution.y);
    float m=S(.573,.05,df);
    float near=S(.0,.145,h);
    float burst=shock+thunder;
    // A moving ring is laid on the plane, then the plane normal is taken. It therefore
    // burns the distant light into the crest and hides it again on the reverse slope.
    vec2 origin=vec2(epicenter.x,horizon+.082);
    vec2 v=vec2((p.x-origin.x)*ASP.x,(h-.082)*4.14);
    v*=.937/(1.+(h-.082)*1.29);
    float radius=length(v);
    float theta=atan(v.y,v.x);
    float corrugation=noise(surface+vec2(.254,-.714)*t);
    float K=radius-ringT+.023*(corrugation-.5)+.004*sin(theta*19.+t*7.);
    float ripple=shock*(bell(K/.061)*sin(K*55.)+.61*bell((K+.125)/.07)*sin(K*54.));
    vec2 v2=(p-vec2(.314,horizon+.056))*vec2(1.67,4.6);
    float radial2=length(v2)-tide;
    float waveFront=bell(radial2/.061)*wakePulse;
    surface+=vec2(.021,-.083)*(ripple+waveFront);
    surface+=vec2(.037,.007)*noise(surface*vec2(1.3,2.176)+t*.31);
    float period=t*1.19+heatIn*.643+core*.572;
    float ww=waves(surface,period);
    float e=mix(.046,.0035,m);
    float dx=(waves(surface+vec2(e,0.),period)-ww)/e;
    float dy=(waves(surface+vec2(0.,e),period)-ww)/e;
    float speedscale=(.063+.125*near+.064*pressure)*(.5+.5*wind);
    float x=mix(.0,dx*.128,m)*speedscale;
    float y=(.191*dy*m+.42*ww+.62*ripple+.21*waveFront)*speedscale;
    float noise1=noise(surface*vec2(12.9,22.6)-vec2(.22,.25)*period);
    vec2 normal=vec2(x,y)*vec2(.52,.87);
    float plane=2.16-.51*near;
    float texY=horizon-d*plane+.027*(.5-corrugation);
    texY-=.064*pressure*bell((d-.09)/.17);
    texY-=.063*burst+boil*.046;
    vec2 align=vec2(p.x,texY)+normal;
    vec3 tinted=gather(align);
    vec3 shifted=(gather(align+.003*vec2(0.,1.))+gather(align-.003*vec2(0.,1.)))*.5;
    vec3 reflected=mix(tinted,shifted,.32);
    float strength=clamp(.49+.173*m+.42*ww,.13,.98);
    vec3 blue=vec3(.31,.44,.79);
    vec3 gold=vec3(1.,.606,.266);
    vec3 white=vec3(1.,.881,.648);
    vec3 pigment=mix(vec3(.81,.843,.949),vec3(.934,.73,.627),S(.0,.47,tinted.r-tinted.b));
    vec3 lake=reflected*strength*pigment+vec3(.014,.015,.051);
    lake*=.69+.45*m;
    float pillar=bell((p.x-epicenter.x+.26*normal.x+.045*ww)/(.037+.36*d+.052*core));
    float broad=exp(-abs(p.x-epicenter.x+.041*ww)*6.);
    float crest=S(-.07,.19,ww)*S(.218,.0,abs(normal.y+.055))*m;
    float shine=S(.102,.342,ww+.119*(noise1-.5))*m;
    float textureDetail=sat(.38+noise1*.42+.5*ww);
    vec3 imp=mix(blue,mix(gold,white,.38*core),sat(.47*heatIn+.52*core));
    lake+=imp*(.042*near+.66*shine)*textureDetail*(.45+.24*pressure);
    float reflectEnergy=.054*firstGlow+.363*heatIn+.519*core;
    lake+=gold*reflectEnergy*(broad*(.128+.285*shine)+pillar*(.33+.92*crest));
    lake+=white*firstGlow*bell((p.x-epicenter.x+.055*normal.x)/(.007+.025*d))*(.204+.911*crest);
    lake+=imp*(.074*abs(ripple)+.063*waveFront);
    float line=(bell((K-.008)/.013)+.43*bell((K+.13)/.013))*shock;
    lake+=white*line*(.73+.44*noise1+1.7*shine);
    lake+=blue*bell((radial2+.013)/.0039)*wakePulse*(.21+noise1*.51)*m;
    if(reflectFigure>.0){
        vec2 st=vec2(p.x,2.*foreshore-p.y)+normal*vec2(.312,.356);
        vec4 a=texture(actress,st);
        vec3 echo=a.rgb*(.168+.58*textureDetail)*mix(vec3(.52,.662,.941),vec3(1.,.643,.428),heatIn);
        lake=mix(lake,lake*(1.-a.a)+echo,reflectFigure*S(.0,.031,h)*(.42+.37*textureDetail));
    }
    float groundMist=exp(-abs(h)*52.);
    vec3 mist=mix(vec3(.057,.042,.12),vec3(.204,.052,.062),heatIn)+.42*gold*broad*core;
    lake=mix(lake,mist,.863*groundMist);
    float border=.0014+.0019*pressure;
    float mixSurface=S(-border,border,h);
    vec3 frame=mix(above,lake,mixSurface);
    frame+=mist*groundMist*.27;
    frame+=imp*bell(h*resolution.y)*(.032+.094*broad*heatIn);
    color=vec4(frame,1.);
}
