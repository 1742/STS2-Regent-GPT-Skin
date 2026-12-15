#version 330
#include "common.glsl"
uniform sampler2D layer;
uniform sampler2D shoe;
uniform sampler2D dawn;
uniform vec2 toe,origin,gem,trail;
uniform float f,edition;
const vec3 frost=vec3(.63,.814,1.23);
const vec3 ice=vec3(.924,.928,1.283);
const vec3 shadow=vec3(.109,.065,.355);
float AA;
vec3 bubble(vec3 base,vec2 center,vec2 radii,float angle,float k,float size,float foreshorten){
    vec2 pp=rot((uv-center)*ASP,angle);
    if(length(pp)>7.*max(radii.y,radii.x))return base;
    vec2 p=pp/radii;
    p.x*=max(.64,1.-p.y*foreshorten);
    float r=length(p);
    float d=(r-1.)*radii.x;
    vec2 v=rot(p,.041*(f-20.));
    vec3 world=texture(dawn,vec2(.612,.516)+rot(p*vec2(.24,-.314),.26)*(1.-.375*r*r)).rgb;
    vec3 tint=texture(layer,center-.035*rot(p,angle)/ASP).rgb;
    // Upper cap turns gold first, as in the water she is going to catch.
    vec3 fill=mix(shadow,mix(tint,frost,.43),S(-.5,.86,v.x-v.y));
    fill=mix(fill,world,S(.09,-.28,v.y+.3*v.x)*size*.84);
    fill=mix(fill,vec3(.236,.316,.82),S(.63,.93,r)*.88);
    float line=abs(r-.778)*radii.x;
    float glint=length((v+vec2(.451,.47))*vec2(.91,1.21));
    fill+=ice*(S(.7*AA,-.56*AA,d)*S(.747,1.,r)*(.67+.29*p.y)+
           S(.26,.16,glint)+.75*S(.14,.035,length(v-vec2(.32,.484))));
    float rim=S(.0027+AA,.00025,abs(d))*(.55+.41*p.y);
    vec3 outCol=mix(base,fill,k*S(AA,-AA,d));
    outCol+=ice*k*(rim+.146*bell(length(pp)/(radii.y*2.11)));
    outCol+=ice*k*(S(AA*1.51,.0,line)*S(-.17,-.46,p.x-.6*p.y))*.793;
    return outCol;
}
// A thin pull, the lower end adheres to a curved patch of water.
vec3 ligament(vec3 base,vec2 top,vec2 contact,float halfWidth,float strength,float twist){
    if(strength<.001)return base;
    vec2 x=(uv-contact)*ASP;
    vec2 h=(top-contact)*ASP;
    float t=sat(x.y/min(h.y,-.0003));
    float u=t*(2.-t);
    float s=x.x-mix(0.,h.x,u)-twist*t*(1.-t);
    float w=halfWidth*(.8+23.*pow(1.-t,8.)+2.2*pow(t,6.));
    float radius=abs(s)/w;
    float mask=S(AA,-AA,abs(s)-w)*S(AA,-AA,x.y+.0022*radius*radius)*S(h.y-AA,h.y+AA,x.y);
    float rim=S(AA+.001,.0,abs(abs(s)-w))+.36*S(AA+.001,.0,abs(s-.32*w));
    vec3 c=mix(shadow,frost,S(-.5,1.,s/w))+.64*ice*rim;
    return mix(base,c,strength*mask);
}
void main(){
    AA=.804/resolution.y;
    vec3 col=texture(layer,uv).rgb;
    float mask=texture(shoe,uv).a;
    float t=clamp((f-15.)/5.,0.,1.);
    vec2 run=mix(toe+vec2(.0,.009),origin,vec2(t*t*(2.-t),t*t*t));
    if(edition>=87.&&f>=16.){
        t=clamp((f-16.)/4.,0.,1.);
        run=mix(vec2(.508,.628),origin,vec2(t,t*t));
        if(edition>=90.){
            t=clamp((f-15.6)/3.4,0.,1.);
            run=mix(vec2(.505,.628),origin,vec2(t,t*t));
        }
    }
    vec2 g=(uv-origin)*ASP;
    vec2 foot=(uv-toe)*ASP;
    float tap=S(10.,13.,f)*S(19.,14.,f);
    float shine=.921*S(12.,14.,f)*S(17.,14.,f);
    vec2 base=mix(origin,toe,vec2(.42,.0));
    vec3 front=col;
    if(f>=13.&&f<17.){
        front=ligament(front,toe,base,.0021-.00065*(f-13.)*.6,shine,.018);
        front+=frost*(.52*bell(foot.y/.0018)*bell(foot.x/.027)+.27*bell(length(foot)/.026))*tap;
    }
    if(f>=14.&&f<=20.){
        float dt=S(14.,17.,f);
        vec2 wh=vec2(.0061+.0034*dt,.0081+.0022*sin(dt*PI)+.0048*dt);
        front=bubble(front,run,wh,-.61*t,S(13.,16.,f)*S(21.,19.,f),0.,.24);
    }
    col=mix(front,col,mask);
    float thrust=S(18.,20.,f)*S(29.,21.,f);
    if(edition>=87.)thrust*=S(19.,20.,f)*.62;
    float jet=S(19.,23.,f)*S(26.,22.,f);
    if(edition>=90.){
        jet=S(19.,21.,f)*S(24.,21.,f);
        thrust=S(18.,19.,f)*S(26.,20.,f)*.72;
    }
    if(f>=19.){
        float age=f-(edition>=90.?19.:20.);
        float u=age/14.;
        vec2 st=(uv-gem)*ASP;
        vec2 speed=(gem-trail)*ASP;
        float motion=atan(speed.y,speed.x);
        float lift=S(20.,27.,f);
        if(f<=29.){
            // The reflected arc breaks apart before her face fills the pond.
            float ring=length(vec2(g.x,g.y*4.1));
            col+=ice*thrust*(.78*bell((ring-.021-.023*age)/.0057)+.32*bell(ring/.147));
            vec2 top=mix(origin,gem,1.-S(22.,26.,f));
            col=ligament(col,top,origin,.0037,jet,.011);
            for(int i=0;i<6;++i){
                float a=float(i),dt=max(.0,(age-.29*mod(a,3.))/8.);
                float v=a*2.4+.26;
                vec2 q=vec2(.093*cos(v)*dt,-dt*(1.-dt)*(.236+.154*h1(a))+.041*dt*sin(v));
                vec2 d=(g-q)*vec2(1.,.71+.15*dt);
                float high=S(.0,.24,dt)*S(.951,.59,dt);
                col+=ice*(.79*S(.0062,.0024,length(d))+.23*bell(length(d)/.0094))*high;
            }
        }
        float grow=S(19.,23.,f)*(edition==84.?S(33.,26.,f):1.);
        float wide=.0095+.0104*lift+(edition==86.?.025:edition==88.?.0081:.0057)*u*u;
        if(edition>=90.){
            grow=S(19.,21.,f);
            wide=.0112+.0129*lift;
            if(edition==92.)wide+=.038*bell((f-29.5)/2.93);
        }
        float bump=.26*jet-.224*sin(age*1.01)*S(27.,21.,f);
        vec2 shape=vec2(wide,wide*(1.+bump));
        float skim=length(speed);
        float l=sat(-dot(st,speed)/max(dot(speed,speed),.00001));
        float dist=length(st+l*speed);
        float flash=.4*jet+.84*thrust+.24*lift;
        col+=ice*grow*(.45+flash)*bell(dist/(.0046+.0036*lift))*(1.-l);
        if(edition>=90.&&edition!=92.){
            float pressure=bell((f-26.9)/3.25);
            for(int i=0;i<2;i++){
                float k=float(i);
                vec2 wake=st+l*speed;
                float w=.018+(.026+.007*k)*l;
                float v=length(wake*vec2(1.,2.92));
                float roll=(.5+.5*sin(17.*l+f));
                float trace=S(.005,.001,abs(v-w))*S(.13,.52,l)*S(1.,.48,l);
                col+=frost*trace*pressure*(.53+.19*k)*roll;
            }
            float shine=length(st*vec2(1.,3.62));
            col+=ice*pressure*(.53*bell((shine-.046)/.0049)+.21*bell(shine/.103));
        }
        col=bubble(col,gem,shape,-.82*bump,grow,.74*lift,.147*jet);
        if(edition>=90.){
            vec2 mark=st+wide*vec2(.41,.53);
            float flash=bell((f-31.)/1.62);
            col+=vec3(1.,.842,.57)*flash*(.441*star(mark,.029)+.18*bell(mark.y/.00085)*bell(mark.x/.128));
        }
        float star0=edition>=87.?.11:.41;
        col+=ice*flash*(star0*star(g-.043*vec2(.0,-jet),.058)*thrust+
                     .64*bell(g.y/.00172)*bell(g.x/.187)*thrust);
        col+=frost*grow*(.22*bell(length(st)/.087)+.236*star(st,.042)*jet);
        vec2 ref=(uv-vec2(origin.x+.62*(gem.x-origin.x),2.*origin.y-gem.y))*ASP;
        col+=frost*.52*grow*bell(length(ref*vec2(1.,.61))/.023)*S(26.,21.,f);
    }
    color=vec4(col,1.);
}
