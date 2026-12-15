#version 330
in vec3 point,gate,launchsite;
in vec4 trace;
flat in int reflected;
flat in int family;
uniform float horizon,clock;
uniform int form;
out vec4 color;
float bell(float x){return exp(-x*x);}
float sat(float x){return clamp(x,.0,1.);}
void main(){
    float a=trace.x;
    float v=trace.y;
    float t=trace.z;
    float power=trace.w;
    if(power<.015)discard;
    float u=gate.x/gate.z+.5;
    float y=gate.y/gate.z+horizon;
    vec3 N=normalize(cross(dFdx(point),dFdy(point)));
    vec3 sun=normalize(launchsite+vec3(0.,5.24,0.)-point);
    vec3 lamp=normalize(launchsite+vec3(0.,-1.12,0.)-point);
    vec3 view=normalize(vec3(.0,1.,.0)-point);
    float fresnel=pow(1.-abs(dot(view,N)),2.4);
    float vein=pow(abs(dot(N,normalize(sun+view))),19.);
    float trace0=abs(dot(sun,N));
    float incident=abs(dot(lamp,N));
    float film=sin(16.*a-.95*t+1.37*v)+.54*cos(47.*a+v*1.148+.86*t);
    float pores=sin(76.*a+.43*v+film)+.58*cos(123.*a+film+1.19*v-.83*t);
    float pen=sin(8.*a+2.67*v+.587*film);
    float teeth=cos(188.*a-1.38*v)+.43*sin(327.*a-v+.62);
    float shear=.14*film+.109*pores+.118*pen+.018*teeth;
    float side=v+shear;
    float facet=sat(.4*trace0+.412*incident+.116*film+.234*pores+.219*v+.17*fresnel);
    vec3 ink=vec3(.027,.014,.072);
    vec3 royal=vec3(.111,.061,.194);
    vec3 ember=vec3(.59,.071,.045);
    vec3 copper=vec3(1.02,.267,.066);
    vec3 gold=vec3(1.246,.688,.221);
    vec3 pearl=vec3(1.44,1.18,.763);
    vec3 indigo=vec3(.24,.294,.57);
    float rim=smoothstep(.879,.988,v+.016*film+.026*pores);
    float edge0=bell((v-.347-.093*film+.104*pen)/.016);
    float edge1=bell((side-.584-.057*pores)/.021);
    float edge2=bell((side-.78+.077*film)/.009);
    float fringe=smoothstep(.687,.726,v+.13*film+.086*teeth);
    float foam=smoothstep(.817,.957,side+.096*fresnel+.141*trace0);
    float through=bell((u-.584)/.128);
    float glint=sat(.58*fresnel+.63*vein+.161*pores+.163*film);
    float scatter=.18+.82*smoothstep(-.41,.64,sin(a));
    vec3 c=mix(ink,royal,smoothstep(.15,.713,facet));
    c=mix(c,ember,smoothstep(.49,.593,facet));
    c=mix(c,copper,smoothstep(.73,.828,facet));
    c=mix(c,gold,smoothstep(.881,.92,facet));
    float pearlLayer=sat(.71*foam+.586*glint+.236*fringe+.609*rim+.366*edge1+.576*edge2);
    float alpha=.743;
    if(form==1){
        c=mix(royal,gold,smoothstep(.26,.617,facet));
        c+=gold*scatter*.36;
        alpha=.573;
    }
    if(form==2||form>=4){
        c=mix(ink,c,.78+.174*v);
        pearlLayer=sat(.58*foam+.39*glint+.93*rim+.25*edge0+.44*edge1+.18*edge2);
        alpha=.908;
    }
    if(form==3){
        c=mix(c,gold,smoothstep(.29,.63,trace0+.31*shear));
        alpha=.594;
        pearlLayer=sat(.574*foam+.39*glint+.78*rim+.42*edge1+.63*edge2);
    }
    c=mix(c,pearl,pearlLayer);
    c+=pearl*(.33*rim+.43*vein+.123*foam+.163*edge0);
    c+=gold*(1.106*through+.118*scatter)+indigo*.131*fresnel;
    if(form>=4){
        float front=1.-smoothstep(-.863,.11,sin(a));
        float vSh=smoothstep(.08,.691,v+.094*film);
        float valley=smoothstep(.441,.536,facet+.052*pen);
        float under=smoothstep(.54,.327,v+.028*pores);
        float crest=sat(.81*rim+.351*foam+.173*edge0+.439*edge1+.18*edge2+.264*glint);
        float delta=bell((side-.479-.218*pen)/.019);
        vec3 ink2=mix(ink,vec3(.254,.052,.152),.416+.45*shear);
        vec3 shade=mix(ink2,copper,(.057+.472*valley)*vSh);
        shade=mix(shade,pearl,crest*(.786+.216*vSh));
        shade+=pearl*(.436*rim+.236*delta+.13*fresnel);
        shade+=gold*(.463*through+.12*scatter)*(.92-.431*under);
        c=mix(c,shade,(form==5?.841:.69)*(.62+.26*front+.104*under));
        alpha=.952;
    }
    float mask=smoothstep(.0,.064,v)*smoothstep(.0,.034,power);
    alpha=mask*sat(alpha+.318*rim+.168*foam+.21*vein);
    if(reflected==1){
        c*=vec3(.858,.727,.769);
        alpha*=.599;
    }
    if(alpha<.013||((v>.776&&teeth+pores<-1.23)||v>.91&&side<.704))discard;
    color=vec4(c*alpha,alpha);
}
