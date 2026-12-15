#version 330
in vec3 position;
in vec4 info;
in vec2 coord;
in float weight;
in float mirror;
uniform float cut;
out vec4 color;
float sat(float x){return clamp(x,0.,1.);}
float bell(float x){return exp(-x*x);}
void main(){
    float a=info.x;
    float v=info.y;
    float t=info.w;
    float x=abs(position.x)/position.z;
    vec3 N=normalize(cross(dFdx(position),dFdy(position)));
    vec3 V=normalize(vec3(0.,.92,0.)-position);
    vec3 L=normalize(vec3(0.,3.74,9.56)-position);
    float key=abs(dot(N,L));
    float glint=pow(abs(dot(N,normalize(V+L))),19.);
    float fresnel=pow(1.-abs(dot(V,N)),2.);
    float scroll=cos(17.*a+.65*v+sin(8.*a+.74*t))+.45*sin(42.*a+1.14*v-.7*t);
    float pen=sin(58.*a-.82*t+scroll*1.44)+.46*cos(102.*a+scroll+v);
    float stripe=2.*sin(14.*a+scroll+v*1.37-t)-.81*scroll+pen*.373;
    float rim=smoothstep(.862,.94,v+.06*stripe+.024*pen);
    float spume=smoothstep(.62,.82,v+.047*pen)*smoothstep(.72,1.71,stripe);
    float light=.477*key+.32*glint+.51*fresnel+.13*scroll+.13*pen+.26*v;
    float wire=bell((v-.662+.049*stripe)/.017)+.46*bell((v-.184-.079*scroll)/.049);
    float beam=smoothstep(.76,.86,light);
    vec3 ink=vec3(.191,.066,.221);
    vec3 red=vec3(.781,.229,.079);
    vec3 amber=vec3(1.19,.624,.198);
    vec3 ivory=vec3(1.292,1.084,.79);
    vec3 body=mix(ink,red,smoothstep(.22,.491,light));
    body=mix(body,amber,smoothstep(.484,.621,light));
    body=mix(body,ivory,sat(beam+rim+spume+.64*wire));
    float foam=smoothstep(.0,.013,v)*(1.-smoothstep(.037,.099,v));
    body+=ivory*(.51*foam+.71*rim+.37*glint+.58*fresnel);
    float transmission=bell(x/.201);
    body+=amber*transmission*.81;
    float alpha=sat((.589+.27*v+.16*rim+.18*glint)*weight);
    if(cut>=3.){
        float conchoid=.742*scroll+.33*pen+.14*sin(a*187.+v*7.);
        float arc=v+.117*conchoid+.053*sin(14.*a-5.2*v-t*.62);
        float streak=bell((arc-.34+.22*sin(8.*a))/.03);
        float fire=smoothstep(.73,.94,arc);
        float flange=bell((arc-.6)/.011);
        float rimLight=smoothstep(.74,.94,v);
        float pearl=sat(.69*fire+.41*fresnel+.49*glint);
        float reflected=smoothstep(.446,.811,.23*conchoid+.59*key+.24*v);
        vec3 cold=vec3(.081,.041,.201);
        vec3 broad=vec3(.417,.077,.138);
        vec3 liquid=vec3(1.032,.419,.093);
        vec3 shadow=mix(cold,broad,smoothstep(.15,.56,arc+.21*key));
        vec3 halfTone=mix(shadow,liquid,reflected);
        vec3 foamLine=mix(amber,ivory,smoothstep(.61,.81,arc));
        body=mix(halfTone,foamLine,sat(pearl+.67*rimLight+.47*flange+.63*streak+.17*wire));
        body+=ivory*(.21*glint+.14*fire+.058*fresnel+.22*wire+.31*rimLight);
        body+=amber*transmission*.87;
        alpha=sat((.491+.27*v+.22*fire+.091*glint)*weight);
        alpha*=.729+.271*smoothstep(.0,.5,x);
        if(cut>=5.)alpha*=.38+.62*smoothstep(.18,.41,x);
        if(cut>=6.){
            float shade=arc+.11*scroll+.073*pen+.12*wire;
            float shine=glint*.54+fresnel*.37;
            float edge=smoothstep(.79,.96,shade+shine);
            float white=clamp(smoothstep(.933,.972,v)+edge+.68*flange+.21*wire,0.,1.);
            vec3 low=vec3(.138,.044,.19);
            vec3 mid=vec3(.704,.186,.194);
            vec3 cap=mix(low,mid,smoothstep(.28,.41,shade));
            cap=mix(cap,vec3(1.048,.527,.19),smoothstep(.551,.61,shade));
            body=mix(cap,ivory,white)+amber*(.68*transmission+.21*shine+.16*streak);
            body+=.34*ivory*rimLight;
            alpha*=.713+.31*v;
            if(v>.72&&conchoid<-.51&&pen<.33)discard;
        }
        if(v>.42&&arc<.434&&stripe<-1.||v>.73&&arc<.691)discard;
    }
    alpha*=.31+.69*smoothstep(.005,.123,x);
    alpha*=smoothstep(-.001,.28,v)+.17*foam;
    if(mirror>.5){
        alpha*=.57;
        body*=vec3(.81,.64,.64);
    }
    if(alpha<.014||v>.88&&pen>1.09&&stripe<-.31)discard;
    color=vec4(alpha*body,alpha);
}
