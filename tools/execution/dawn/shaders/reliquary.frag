#version 330
#include "common.glsl"
// Solid annuli and a black moon. The same object is rendered as a cut-out
// in the press and with a closer, moving camera for the independent feature.
uniform float clock;
uniform float style;
uniform float radius;
uniform float focal;
uniform float pitch;
uniform float azimuth;
uniform float bank;
uniform float mode;
uniform vec2 screen;
uniform float strain;
uniform float signal;
uniform float baseWidth;
uniform float reflection;
uniform float awakening;
uniform sampler2D fresco;

const vec3  china=vec3(.103,.059,.213);
const vec3  lacquer=vec3(.049,.041,.108);
const vec3  russet=vec3(.662,.325,.17);
const vec3  bronze=vec3(.287,.174,.231);
const vec3  gold=vec3(1.05,.713,.352);
const vec3  silver=vec3(.675,.689,1.);
const vec3  white=vec3(1.23,1.136,.927);

mat3 xAxis(float a){
    float s=sin(a),c=cos(a);
    return mat3(1.,0.,0.,0.,c,s,0.,-s,c);
}
mat3 yAxis(float a){
    float s=sin(a),c=cos(a);
    return mat3(c,0.,-s,0.,1.,0.,s,0.,c);
}
mat3 zAxis(float a){
    float s=sin(a),c=cos(a);
    return mat3(c,s,0.,-s,c,0.,0.,0.,1.);
}

float nearest;
vec4 shade;
float px;
vec3 origin,direction;
mat3 globe;
vec3 skykey;
float fill0(float a){return S(.69*px,-.69*px,a);}
float line0(float a,float b){return fill0(abs(a)-b);}
float coin(vec2 xy,float radius0,float count,float span){
    vec2 q=vec2(length(xy)-radius0,atan(xy.y,xy.x)/TAU);
    return line0(q.x,.0019)*S(span+.018,span-.027,abs(fract(q.y*count)-.5));
}
vec3 ore(vec3 n,vec3 p,float coordinate,float specular){
    float beam=dot(n,skykey);
    float hot=sat(.41+.58*beam);
    float d=length(p);
    float reflect0=.031+1.-sat(dot(n,-direction));
    float burn=pow(sat(-dot(normalize(p),n)),2.);
    float ray=sin(coordinate*3.+2.3*clock+.6*n.z)*.5+.5;
    float patch=abs(fract(coordinate*.64+.25*clock+.21)-.41);
    float key=step(.3,ray)*.207+step(.672,ray)*.21;
    float point=S(.91,.999,ray);
    float b=.12+.63*hot+.89*key;
    vec3 medium=mix(bronze,vec3(.98,.63,.232),S(.17,.97,b));
    vec3 bright=mix(medium,white,.22*hot+.17*reflect0+.53*point);
    bright+=vec3(.29,.165,.135)*bell(patch/.016);
    return mix(medium,bright,specular);
}
vec3 pattern(vec3 h,vec3 normal,float x,float w,float seq,float face,float length0){
    float phi=atan(h.y,h.x);
    float cycle=phi/TAU+.5;
    float a=x/w;
    float angle=phi+seq*1.417;
    vec3 metal=ore(normal,h,angle,.93);
    float rim=fill0((1.-abs(a))*w-.0057);
    float groove=line0(abs(a)*w-.639*w,.0014);
    float count=seq==0.?168.:120.;
    float place=cycle*count;
    float stroke0=fract(place)-.5;
    float teeth=mod(floor(place),5.);
    float units=length0*TAU/count;
    float leader=1.-step(.4,teeth);
    float height=leader*.76+.21;
    float tick=fill0((a+1.-height)*w)*line0(stroke0*units,.0013+.0014*leader);
    float scale=.52+.48*max(0.,dot(normal,skykey));
    float cloud=.5+.5*cos(6.*phi+clock*1.447);
    vec3 ink=mix(lacquer,china,.19+.881*cloud);
    vec3 body=mix(ink,vec3(.201,.143,.361),.39*step(.48,cloud));
    float gild=sat(rim+.44*groove+.98*tick);
    if(w<.018)gild=max(gild,.74*step(.042,a)+.053);
    if(face>.5){
        float axis=h.z;
        float facet=step(.0,axis);
        float polish=fill0(abs(axis)-.0034);
        gild=sat(.228+.42*facet+.29*polish);
        body=china*.87;
        if(seq==0.)gild=.711+.282*polish;
    }
    return mix(body*scale,metal,gild);
}

void registerHit(float t,vec3 c){
    if(t<=.0||t>=nearest)return;
    nearest=t;
    shade=vec4(c,1.);
}
void hoop(mat3 tilt,float inner,float thick,float halfZ,float seq){
    mat3 basis=globe*tilt;
    vec3 start=transpose(basis)*origin;
    vec3 ray=transpose(basis)*direction;
    float d=inner+thick;
    float width=thick*.5;
    float center=inner+width;
    for(int i=0;i<2;i++){
        float sign0=i==0?-1.:1.;
        float s=(sign0*halfZ-start.z)/ray.z;
        vec3 p=start+s*ray;
        float delta=length(p.xy)-center;
        if(abs(delta)<width&&s<nearest&&s>0.){
            vec3 N=basis*vec3(.0,.0,sign0);
            registerHit(s,pattern(p,N,delta,width,seq,0.,center));
        }
    }
    // First outer wall and the far inside wall are the two front-facing ones.
    float a=dot(ray.xy,ray.xy);
    float b=dot(ray.xy,start.xy);
    for(int i=0;i<2;i++){
        float side=i==0?1.:-1.;
        float r=center+side*width;
        float c=dot(start.xy,start.xy)-r*r;
        float disc=b*b-a*c;
        if(disc<0.)continue;
        float s=(-b-side*sqrt(disc))/a;
        vec3 p=start+s*ray;
        if(abs(p.z)<halfZ&&s<nearest&&s>0.){
            vec3 N=basis*vec3(normalize(p.xy)*side,0.);
            registerHit(s,pattern(p,N,side*width,width,seq,1.,center));
        }
    }
}

vec2 occlusion(vec3 q,vec3 v,float r){
    float b=dot(q,v);
    float c=dot(q,q)-r*r;
    float d=b*b-c;
    return vec2(-b,sqrt(max(d,0.)))*step(0.,d);
}

vec3 arcanum(vec3 col,vec3 texc,vec2 st){
    vec2 place=st*vec2(1024.,576.);
    vec2 offset=place-vec2(place.x>510.?642.:397.,268.+18.*S(5.,2.,awakening));
    float gate=S(2.,5.,awakening);
    float t=S(2.,17.,awakening);
    float irisshape=length(offset/vec2(37.,38.));
    float iris=S(.098,.178,texc.b-texc.g)*S(1.03,.886,irisshape);
    iris*=S(.267,.527,texc.b);
    vec2 q=rot(offset,-t*.6);
    float r=length(q);
    float a=atan(q.y,q.x);
    float celestial=S(.53,.05,abs(fract(a/TAU*3.1+t*.715)-.6));
    vec2 d=offset-vec2(-12.6+14.1*t,9.8+3.71*t);
    vec2 b=offset-vec2(14.-12.*t,-9.8+6.*t);
    float star0=star(d,18.)+bell(length(d)/4.);
    float star1=star(b,7.74)+bell(length(b)/1.79);
    float gleam=.31*bell((r-26.)/1.34)*celestial+.26*bell((r-23.)/.757)*(1.-celestial);
    float pupil=S(.15,.65,irisshape)*S(1.,.73,irisshape);
    vec3 violet=vec3(.024,.062,.178)*pupil;
    vec3 light=vec3(.974,.784,.542);
    col+=gate*iris*(violet+gleam*light+.154*light*bell((offset.y-21.)/10.6));
    if(style>=4.){
        // One distant sun. It slips behind the forelock instead of drawing on it.
        float ice=S(.047,.184,texc.b-texc.g)*S(1.02,.89,irisshape);
        float splinter=gate*ice*(.24*bell(length(d)/5.62)+.196*star(d,12.));
        float flare=bell((offset.x-10.8-4.*t)/4.42)*bell((offset.y-3.34)/2.25);
        col+=light*(splinter+.264*gate*ice*flare);
        col+=ice*vec3(.158,.075,.013)*gate*bell((offset.y-19.)/6.67);
    }else col+=gate*(.56*star0+.86*star1)*light;
    return col;
}

void eclipse(float rad,mat3 motion){
    vec2 root=occlusion(origin,direction,rad);
    float z=root.x-root.y;
    if(z<=0.||z>=nearest)return;
    vec3 nb=normalize(origin+z*direction);
    vec3 p=transpose(motion)*nb;
    vec2 xy=p.xy*rad;
    // Smooth black enamel. The engraved lines run over the far side of the dome.
    float r=length(xy);
    float cos0=dot(nb,-direction);
    float beam=dot(skykey,nb);
    vec3 tint=mix(lacquer,china,S(-.34,.64,beam));
    vec3 gold0=ore(nb,p,atan(p.y,p.x),.716);
    float thin=.0014;
    float rim=pow(sat(1.-cos0),2.);
    vec3 c=tint*(.79+.327*S(.33,.84,beam));
    c+=vec3(.203,.128,.39)*rim+.032*dotstars(xy,35.,17.);
    c+=vec3(.114,.153,.293)*step(.849,beam)*S(-.45,.6,nb.x);
    float glass=line0(r-.967*rad,.0041)+.78*line0(r-.848*rad,.0011);
    float track=coin(xy,rad*.796,16.,.349)+coin(xy,rad*.855,61.,.116);
    float shape=fill0(r-rad*.627);
    float angle=atan(xy.y,xy.x);
    float line=length(xy)*abs(fract(angle/TAU*8.+.5)-.5)*TAU/8.;
    float hinge=S(.21*rad,.31*rad,r)*line0(line,.00231);
    c=mix(c,gold0,sat(glass+track+.429*hinge));
    c=mix(c,china,shape*.29);
    vec2 cut=sqrt(abs(xy)/vec2(.513,.903)/rad);
    float d=(cut.x+cut.y-1.)*rad;
    float shutter=S(.0,.28,1.-strain);
    float shine=pow(sat(.5+.5*cos(3.*angle+.36*clock)),1.25);
    float inner=fill0(d+.0049);
    vec3 bezel=mix(russet,gold,.24+.76*shine);
    c=mix(c,bezel,line0(d,.013));
    c=mix(c,bezel,.64*line0(d-.031,.002));
    float k=signal*.71+.25;
    vec3 well=mix(vec3(.905,.45,.181),white,(.5+.5*cos(d*48.))*.39+.421*k);
    c=mix(c,well,inner);
    c+=vec3(.863,.47,.263)*k*bell(r/(rad*.241));
    c+=gold*.51*exp(-max(.0,d)*51.)*k;
    c+=vec3(.09,.051,.21)*exp(-max(.0,d)*7.);
    c+=white*star(xy,.089)*(.6+.45*k);
    if(reflection>.0){
        // A convex mirror with a much shorter optical path near the rim.
        vec2 at=rot(nb.xy,-bank*.35)*(.896+.274*(1.-cos0))/ASP+.5;
        if(style>=3.){
            float bend=.632+.132*(1.-cos0);
            at=rot(nb.xy,-.049+.132*clock+.225)*bend/ASP+vec2(.507,.468);
            if(style>=4.)at=rot(nb.xy,-.074-.051*clock)*(.705+.135*(1.-cos0))/ASP+vec2(.507,.449);
        }
        vec4 paint=texture(fresco,at);
        float k0=max(abs(at.x-.5),abs(at.y-.5));
        float blend=S(.51,.406,k0)*paint.a;
        if(style>=3.)blend=S(.671,.406,length(nb.xy))*paint.a;
        if(style>=4.)blend=S(.665,.523,length(nb.xy))*paint.a;
        float vignette=S(.09,.74,length(nb.xy));
        vec3 tint0=vec3(.574,.546,.803)+vec3(.355,.366,.287)*(1.-vignette);
        vec3 enamel=mix(tint*.84,tint0*paint.rgb,blend*.929);
        if(style>=3.){
            enamel=arcanum(enamel,paint.rgb,at);
            float horizon=length(nb.xy);
            float stripe=.045+.067*clock;
            float oil=bell((horizon-.686+stripe)/.117);
            enamel+=vec3(.134,.097,.211)*oil;
            enamel+=vec3(.739,.566,.467)*.683*line0((horizon-.915)*rad,.00179);
            enamel+=.163*gold0*coin(nb.xy,.877,98.,.112);
            if(style>=4.){
                float rim0=dot(nb.xy,vec2(-.417,.996));
                float y1=rim0+.085+.035*clock;
                float soft=S(.083,.385,horizon);
                enamel+=soft*vec3(.133,.112,.197)*bell(y1/.0356);
                enamel+=vec3(.715,.527,.378)*bell((horizon-.709)/.00285)*(.53+.39*cos(15.*atan(nb.y,nb.x)-clock));
                enamel+=vec3(.523,.364,.266)*coin(nb.xy,.739,121.,.34)*.64;
            }
        }
        enamel+=vec3(.117,.156,.352)*rim;
        float ribbon=dot(nb.xy,vec2(.29,.948))-.085-.193*clock;
        enamel+=vec3(.145,.162,.183)*(.58*bell(ribbon/.112)+.274*bell((ribbon+.158)/.009));
        enamel+=vec3(.338,.416,.571)*dotstars(nb.xy+.035*clock,15.,8.)*(.2+.57*vignette);
        c=mix(c,enamel,reflection);
    }
    registerHit(z,c);
}

void satellite(mat3 track,float place,float radial,float radius0,float shape){
    vec3 center=globe*track*vec3(radial*cos(place),radial*sin(place),0.);
    vec2 root=occlusion(origin-center,direction,radius0);
    float z=root.x-root.y;
    if(z<=0.||z>=nearest)return;
    vec3 n=normalize(origin+z*direction-center);
    float az=atan(n.y,n.x);
    float light=dot(n,skykey);
    float f=1.-sat(dot(n,-direction));
    vec3 c=ore(n,n,shape,.47);
    if(shape<.5){
        c=mix(china,vec3(.466,.302,.763),S(.047,.87,light));
        c=mix(c,gold,S(.228,.37,f));
    }
    c+=gold*.45*bell((f-.14)/.103);
    c+=white*.73*pow(max(light,0.),12.);
    registerHit(z,c);
}

void main(){
    vec2 p=(uv-screen)*ASP;
    origin=vec3(0.,0.,-focal);
    direction=normalize(vec3(p/radius,focal));
    globe=zAxis(bank)*xAxis(pitch)*yAxis(azimuth);
    skykey=normalize(vec3(-.48,-.781,-.653));
    nearest=500.;
    shade=vec4(0.);
    px=baseWidth/(radius*resolution.y);
    float t=clock;
    vec2 d=occlusion(origin,direction,1.338);
    if(d.x>0.){
        mat3 a=zAxis(-.071)*yAxis(.463+.131*sin(.746*t))*xAxis(.216)*zAxis(t*.363);
        mat3 b=zAxis(.406)*xAxis(-1.162+.218*cos(.714*t))*zAxis(-.514*t);
        mat3 c=zAxis(.659)*yAxis(-.94+.221*cos(t*.67))*zAxis(.466*t);
        mat3 e=zAxis(-.564+.19*sin(.68*t))*yAxis(-1.22)*zAxis(-t*.691);
        mat3 f=zAxis(-.272+.084*sin(t))*xAxis(.73)*zAxis(.776*t);
        mat3 g=zAxis(.361)*yAxis(1.329-.061*cos(t))*zAxis(t*.197);
        mat3 h=zAxis(.359)*xAxis(.237+.512*sin(t*.71))*zAxis(t*.543);
        if(reflection>.0){
            // The raked inner rings incline as she disappears.
            g=zAxis(.361)*yAxis(1.329-.061*cos(t)-.945*reflection)*zAxis(t*.197);
            e=zAxis(-.564+.19*sin(.68*t))*yAxis(-1.22+.317*reflection)*zAxis(-t*.691);
            b=zAxis(.406)*xAxis(-1.162+.218*cos(.714*t)+.439*reflection)*zAxis(-.514*t);
        }
        eclipse(.371,globe*zAxis(-.15+.143*cos(.89*t)));
        hoop(a,.903,.068,.016,0.);
        hoop(b,.786,.044,.009,1.);
        hoop(b,.852,.007,.007,2.);
        hoop(c,.702,.037,.012,3.);
        hoop(e,.617,.047,.009,4.);
        hoop(f,.527,.034,.018,5.);
        hoop(g,.465,.021,.009,6.);
        hoop(h,.413,.026,.021,7.);
        for(int i=0;i<4;i++){
            satellite(a,TAU*.25*float(i),.937,.058,.13);
        }
        satellite(b,1.74,.828,.063,1.);
        satellite(c,3.21,.724,.045,1.);
        satellite(f,1.397,.532,.058,.37);
        satellite(e,5.27,.645,.042,1.);
    }
    color=shade;
}
