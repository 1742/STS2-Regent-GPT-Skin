// Inclined rotating sheet with an optional bent pole. Units in image heights.
uniform vec2 pole;
uniform float clockStars;
uniform float shutter;
uniform float trailGain;
uniform float sheetTilt;
uniform float phaseTilt;
uniform float distanceScale;
uniform float sheetDepth;
uniform float bank;
uniform int sheetKind;

vec2 projectStars(vec2 d,float depth){
    float a=phaseTilt+depth*.058;
    vec2 h=rot(d,-a);
    float incline=sheetTilt+depth*.047;
    float bend=distanceScale*sin(incline);
    float z=1.-h.x*bend;
    // Beyond the vanishing line blend into the light of another, deeper shell.
    z=.36+log(1.+exp(6.2*(z-.36)))/6.2;
    vec2 q=vec2(h.x/cos(incline),h.y)/z;
    if(sheetKind>0){
        // Invert a family of rings on the surface of a tapered funnel.
        vec2 l=vec2(.45,.22)*sheetDepth;
        float ql=dot(q,l);
        float r2=dot(q,q);
        float d0=1.-dot(l,l);
        float r=(sqrt(max(0.,ql*ql+r2*d0))-ql)/max(d0,.05);
        q=q-l*r;
    }
    if(sheetKind>1)q=rot(q,.77*log(.1+length(q)));
    return q;
}

float orbitField(vec2 uvp,float seed,float density,float core,float width,float lengthMod,float depth){
    vec2 v=projectStars(uvp,depth);
    float r=length(v)+.00005;
    float t=atan(v.y,v.x)/TAU;
    // Sample neighboring orbits as sub-pixel lines. Alternate layers use different pitches.
    float nr=log(1.+r*.84)*density;
    float dx=length(vec2(dFdx(nr),dFdy(nr)))+.0001;
    float dr=length(vec2(dFdx(r),dFdy(r)))+.0001;
    float rows=1.+round(2.*S(115.,199.,density));
    float light=0.;
    for(int j=-1;j<=1;++j){
        float band=floor(nr)+float(j);
        vec3 h=h3(seed+band*1.512);
        float delta=nr-(band+.08+h.x*.84);
        float count=rows+floor(3.*h.y+min(4.,band*.024));
        float p=t-(clockStars*(.91+.17*h.z+.021*depth)+h.z+.22*depth);
        float cell=floor(p*count);
        float f=fract(p*count);
        vec3 k=h3((band+seed)*2.564+mod(cell,count));
        float head=.786+k.x*.178;
        float da=f-head;
        // Phase increases clockwise. Source travels forward, streak lies behind.
        float l=min(.773,shutter*lengthMod*(.148+.622*k.y)*(.8+.27*h.z));
        da=f-head;
        float stepq=count/(TAU*r);
        float aa=clamp(dr*stepq*.55,.00001,.14);
        float diameter=(.55+1.4*pow(k.z,5.))*.00085*width;
        float w=diameter*density*.84/(1.+r*.84);
        float e=max(.018,sqrt(w*w+.36*dx*dx));
        float gauss=exp(-sq(delta/e))*min(w/e,1.);
        float past=1.-S(0.,max(aa,l),-da);
        float trail=past*(.51+.49*sqrt(past))*S(aa,-aa,da);
        float bright=pow(k.z,2.6)*.81+.19;
        float sparkle=bell(da/max(aa,diameter*stepq*1.4));
        light+=(trail*(.77+.44*k.y)+sparkle*(1.5-1.07*shutter))*gauss*bright*
            (.51+.96*pow(h.y,2.))*(.22+.78*S(.012,core+.11,r))*S(3.5,1.5,dx);
    }
    return light;
}

vec3 nightDisk(vec2 xy){
    vec2 p=(xy-pole)*ASP;
    vec2 q=projectStars(p,0.);
    float r=length(q);
    float w=atan(q.y,q.x);
    float turn=clockStars*TAU;
    float ridge=bell((r-.482)/.294);
    float window=.5+.5*cos(w-.81+.35*log(r+.05));
    float daybloom=pow(window,1.42)*ridge;
    vec2 swirl=rot(q,-turn*.16+.78*log(.094+r));
    float bandnoise=wisps(swirl*vec2(2.5,4.5)+14.);
    float fd=wisps(swirl*9.+vec2(6.,-3.));
    float vapor=.12+.96*bandnoise+.39*fd;
    vec3 night=vec3(.028,.031,.099)+vec3(.057,.041,.136)*vapor;
    night+=vec3(.043,.055,.173)*vapor*ridge+vec3(.135,.119,.32)*daybloom*vapor;
    night+=vec3(.042,.01,.046)*bandnoise;
    night*=.51+.49*S(.043,.32,r);
    float a=orbitField(p,45.,318.,.033,.8,.93,.54);
    float b=orbitField(p,77.,183.,.051,1.04,.97,-.22);
    float c=orbitField(p,13.,133.,.13,1.44,1.02,-1.);
    float d=orbitField(p,124.,295.,.065,.7,1.34,.08);
    float e=orbitField(p,98.,192.,.093,1.08,.57,-.84);
    float g=orbitField(p,701.,390.,.116,.74,1.24,.93);
    vec3 stars=vec3(.44,.68,1.15)*(a*.97+d*.85)+vec3(.83,.879,1.)*(b+.81*e)+vec3(.965,.905,1.)*c+vec3(.62,.52,.85)*g;
    stars*=trailGain*(.62+.34*ridge+.45*daybloom)*(.59+.6*S(1.99,.28,r));
    return night+stars;
}
