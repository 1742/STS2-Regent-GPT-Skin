#version 330
#include "common.glsl"
uniform sampler2D scape,painting,screen;
uniform vec2 left,right,heart,point,local;
uniform float tick,choice;

void main(){
    vec4 paint=texture(painting,uv);
    vec3 scene=texture(screen,uv).rgb;
    vec3 cel=paint.rgb/max(.0003,paint.a);
    float l=lum(cel);
    float skin=S(.025,.106,cel.r-cel.g)*S(.47,.78,l)*S(.033,.075,cel.r-cel.b);
    vec2 q=(uv-left)*ASP;
    vec2 g=(uv-heart)*ASP;
    vec2 a=normalize((point-heart)*ASP);
    vec2 blade=vec2(dot(g,a),dot(g,vec2(-a.y,a.x)));
    vec2 ray=rot(q-local,.413-.034*(tick+6.));
    float phase=S(-12.,-8.,tick)*S(-2.,-5.,tick);
    float radial=bell(ray.x/.47);
    float band=ray.y-.05*ray.x*ray.x+.026*(l-.723)+.012*skin;
    float spread=.059+.03*bell(length(local)/.28);
    float flash=S(spread+.005,spread-.007,abs(band));
    float fill=S(.17,.68,l);
    vec3 reflectance=vec3(.92,.874,1.12);
    vec3 white=vec3(1.113,1.048,.974);
    vec3 hot=mix(reflectance,white,skin)*cel;
    float exposure=radial*(.633*flash+.229*bell(band/.119));
    float lower=S(.129,-.127,blade.x)*bell(blade.y/.344);
    float handle=lower*bell((blade.x+.081)/.241);
    float spark=bell((tick+7.27)/1.47)*handle;
    vec3 r=scene;
    float iris=bell(length(q)/.094);
    float caustic=0.;
    float le=bell((band+spread-.005)/.008);
    float bar=exposure;
    float stripe=le;
    if(choice>100.5){
        vec2 carved=rot(vec2(ray.x,band),-.619);
        float size=length(local)*.267+.193;
        vec2 c=abs(carved/size);
        float d=sqrt(c.x)+sqrt(c.y);
        caustic=S(1.09,.925,d);
        exposure=radial*mix(flash*.21,.984,caustic)+.18*bell(d*.66);
        le=bell((d-1.)/.048)*.71;
        r*=1.-phase*paint.a*vec3(.206,.19,.117)*(1.-exposure);
    }
    if(choice>=102.){
        float fraction=choice==102.?0.:choice==103.?.354:.685;
        exposure=mix(bar,exposure,fraction);
        le=mix(stripe,le,fraction);
        r=mix(scene,r,.395);
    }
    vec3 relight=hot+vec3(.109,.064,.022)*fill;
    r=mix(r,relight,sat(exposure*phase+.59*spark)*paint.a);
    r+=vec3(1.,.865,.57)*(le*.273+.046*bell(band/.065))*phase*fill*radial*paint.a;
    r+=vec3(.846,.881,1.)*bell(length(q-local)/.117)*phase*.083;
    if(choice<101.5)r+=vec3(1.,.907,.604)*star(rot(q+vec2(.003,.002),.346),.042)*bell((tick+6.)/.694);
    else{
        vec2 edge=(right-left)*ASP;
        vec2 ux=normalize(edge),uy=vec2(-ux.y,ux.x);
        vec2 pp=vec2(dot(q,ux),dot(q,uy))/length(edge);
        float eyelids=S(.562,.194,length(pp*vec2(1.,1.73)))+
                      S(.385,.164,length((pp-vec2(1.,0.))*vec2(1.,1.69)));
        float makeup=S(.79,.497,l);
        float protect=sat(eyelids)*(.336+.621*makeup);
        r=mix(scene,r,.806*(1.-protect));
        r+=vec3(1.,.953,.612)*star(rot(q+vec2(.008,.005),.24),.014)*bell((tick+6.)/.825)*.81;
        r+=vec3(.983,.983,1.)*star(rot(q-edge+vec2(.005),.23),.008)*bell((tick+5.)/.72)*.68;
        if(choice>102.5){
            // The lower facet sees the pole through a different plane than the chamfer.
            float blue=S(.065,.136,cel.b-cel.g)*S(.77,.912,cel.b);
            float gate=S(.044,.192,blade.x)*S(.53,.38,abs(blade.y));
            float crystal=paint.a*blue*gate;
            float plane=S(.786,.84,l);
            float top=S(.854,.929,l);
            float seeing=S(-11.,-7.,tick)*S(-1.,-4.,tick);
            vec2 normal=rot((uv-point)*ASP,1.84+.23*tick);
            vec2 coord=vec2(.685,.48)+vec2(.18*plane-.08+.12*top,.027*plane)
                       +normal*vec2(-.74,.96)+vec2(.221,.123)*sin(.75*tick-1.55);
            coord=abs(mod(coord,2.)-1.);
            vec3 shadow=texture(scape,coord).rgb;
            float wheel=.48+1.42*plane;
            float surface=bell((normal.x-.137*(tick+6.))/.141);
            vec3 starboard=shadow*wheel*.863+vec3(.123,.103,.338);
            vec3 m=mix(.79*r,starboard,.471);
            float cone=normal.x+.37*normal.y-.24*(tick+5.);
            m+=vec3(.173,.265,.472)*surface;
            m+=vec3(.536,.691,.933)*(S(-.015,-.012,cone)*S(.027,.019,cone)*.35+.164*bell(cone/.068));
            r=mix(r,m,crystal*seeing*(choice==103.?.663:1.));
        }
    }
    color=vec4(r,1.);
}
