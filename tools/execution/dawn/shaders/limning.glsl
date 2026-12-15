// Portrait painting at the original 1024 unit gate. Both eyes share the
// same reflected dawn, following the slits rather than the falling fringe.
uniform float enamel;
uniform float watch;
uniform float burnish;

vec3 enamelIris(vec3 base,vec2 offset,vec3 line,float left){
    vec2 d=rot(offset,.331);
    // Cel shadow underneath the upper eyelid, a pale caustic below.
    vec2 dim=mix(vec2(15.5,16.5),vec2(11.5,12.),left);
    vec2 loc=d/dim;
    float dist=length(loc);
    float lavender=S(.054,.135,line.b-line.r)*S(.10,.17,line.b-line.g);
    float iris=S(1.08,.855,dist)*S(.179,.57,line.b)*S(.88,.78,line.g);
    iris*=lavender;
    vec3 ink=mix(base,base*vec3(.736,.648,.96),.73*S(.44,-.68,loc.y));
    vec3 shore=vec3(.937,.662,.315);
    float glint=S(.4,.82,loc.y)*S(.93,.61,dist);
    float speck=bell(length((loc-vec2(-.463,.394))*vec2(1.,1.41))/.124);
    ink+=shore*(glint*.232+speck*.348);
    float ss=abs(loc.y+.113*loc.x-.394+.029*cos(phase))*1.56+abs(loc.x-.347);
    ink+=vec3(.23,.142,.193)*S(.312,.084,ss);
    base=mix(base,ink,watch*iris);
    vec2 dp=d-vec2(-4.21,-4.85)*(1.-.29*left);
    float reflected=S(3.23,2.142,length(dp)*(1.+.105*left));
    float dot0=S(1.42,.616,length(dp+vec2(-5.84,1.04)*(1.-left*.33)));
    float kick=.43+.51*pow(.5+.5*cos(phase-.347),5.);
    float spark=star(dp,7.41)*kick;
    float lit=S(.233,.47,line.b)*S(.012,.173,line.b-line.g);
    base+=watch*lit*(.7*reflected+.66*dot0+.71*spark)*vec3(.97,.85,.67);
    base+=watch*lit*.106*vec3(.99,.68,.33)*bell(length(dp)/6.2);
    return base;
}

vec3 chasing(vec3 c,vec3 f, float alpha,vec2 q){
    vec2 d=vec2(-.9656,.26004);
    float t=dot(d,q);
    float b=dot(vec2(d.y,-d.x),q);
    float progress=(phase/TAU-.41)/.271;
    float age=sat(progress);
    float x=601.-572.*age;
    float envelope=S(-.01,.22,progress)*S(1.055,.915,progress);
    float v=bell((t-x-.56*b)/32.);
    float blade=S(15.,92.,t)*S(590.,515.,t);
    float shine=S(22.,15.,abs(b-2.))*blade*alpha;
    float ice=S(.056,.124,f.b-f.g)*S(.49,.78,f.b);
    float low=bell((b-.6)/8.3);
    float albedo=.188+.77*ice;
    float diff=bell((.13*(t-x)-b)/14.)*.098*bell((t-x)/97.);
    float fire=(.194+.61*low)*albedo*(v+diff);
    float edge=bell((b+.49)/2.3)*(.27+.6*albedo)*bell((t-x)/75.);
    float veil=bell((b+1.)/14.)*bell((t-x)/47.)*(.16+.046*sin(phase));
    c+=vec3(1.,.763,.433)*envelope*((edge+fire)*shine+veil);
    return c;
}
vec3 painted(vec3 c,vec3 f,float a,vec2 w,vec2 q){
    vec2 dp=w*570.86;
    if(watch>.0){
        c=enamelIris(c,dp+vec2(.25,.3),f,0.);
        c=enamelIris(c,dp+vec2(77.,-36.),f,1.);
    }
    if(burnish>.5)c=chasing(c,f,a,q*570.86);
    return c;
}
