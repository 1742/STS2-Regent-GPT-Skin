// A fixed set of eight nearer stars. The first one has the same apricot core
// as the drop. A front travels outwards and pulls the arcs into the cut.
uniform float accel;
vec2 tug(vec2 q,float d,float side,float y){
    float x=q.x;
    float radius=abs(y);
    float arrival=(.88-x)*1.22;
    float t=age-arrival;
    float wave=bell((radius-.021*t)/.068);
    float hold=S(0.,4.,t)*S(25.,11.,age);
    float tug=radius*exp(-radius*8.5)*1.1;
    float wake=bell((x-.28-.021*t)/.657);
    if(accel>2.5){
        float pinch=tug*S(12.,21.,age)*.26;
        float u=1.-exp(-radius*41.);
        float pull=u*exp(-radius*10.);
        float cut=S(.74,4.7,t)*S(23.,11.,age);
        float arc=bell((x-.134)/.514);
        float spin=sin(x*4.52+.284*t+2.81*side);
        float tilt=.053+.063*arc;
        vec2 closing=vec2((-.044+.017*spin)*pull, tilt*pull+pinch);
        float response=accel<3.5?.0:accel<4.5?.687:1.364;
        vec2 reply=vec2(.021,.006*side)*wave*S(.0,3.,t)*S(16.,5.,age);
        return response*(closing*cut*side+reply);
    }
    vec2 bend=vec2(-side*wave*.058,side*(.18*tug+.034*wave-.035*exp(-7.*radius)));
    return hold*wake*bend;
}
vec3 mobiles(vec3 col,vec2 plane,float d,float grain,float side,float y){
    float lead=S(-34.,-12.,age)*S(29.,11.,age);
    float take=S(0.,3.,age)*S(19.,9.,age);
    vec2 origin=(pole-.5)*ASP;
    vec3 axis=normalize(vec3(origin,1.25));
    vec3 side0=normalize(cross(vec3(0.,1.,0.),axis));
    vec3 up=cross(axis,side0);
    vec3 view=normalize(vec3(plane,1.25));
    vec2 z=vec2(dot(view,side0),dot(view,up));
    float r=asin(clamp(length(z),.00001,.9999));
    float phi=atan(z.y,z.x);
    float sharp=clamp(length(vec2(dFdx(r),dFdy(r))),.00051,.0025);
    float clock0=angle+.129+age*.006;
    vec3 stars=vec3(0.);
    for(int i=0;i<8;i++){
        float j=float(i);
        vec3 v=h3(38.73+j);
        float head=clock0*(2.2+.61*v.y)+2.39996*j+.22;
        float off=fract((phi-head)/TAU+.5)*TAU-PI;
        float rad=.177+j*.051+.015*sin(j*2.);
        float dist=r-rad-.044*cos(phi+1.47*j-.52*clock0)*rad;
        float w=sharp+.001*(1.+v.z);
        float front=sin(rad)*off;
        float lobe=(.24+.97*v.x)*shutter;
        float back=S(-lobe,-.024,off)*S(sharp/sin(rad),-.0006,off);
        float ribbon=bell(dist/(w*.68))+.128*bell(dist/(w*3.75));
        ribbon+=.46*bell((dist-.007)/(.44*w))+.188*bell((dist-.012)/(.34*w));
        float ball=length(vec2(front,dist));
        float trail=.515*ribbon*back;
        float glow=.361*bell(ball/.017)+1.4*bell(ball/.0033);
        if(abs(off)<.16)glow+=star(rot(vec2(front,dist),phi*1.21+.44),.018);
        vec3 c=i==0 || i==6?vec3(1.,.708,.318):mix(vec3(.523,.683,1.),vec3(.97,.837,1.),v.z);
        stars+=(.75+.34*v.z)*c*(trail+glow);
    }
    vec3 lit=col;
    if(accel>2.5){
        float edge=exp(-max(.0,d)*21.);
        float grip=S(1.,4.,age)*S(21.,10.,age);
        float bank=bell((d-.011)/.008)*grip;
        stars*=S(.54,-3.45,age)*1.33;
        if(accel>3.5){
            float amount=accel>4.5?1.:.618;
            float bend=S(1.,5.,age)*S(22.,7.,age);
            lit*=1.-.27*amount*bend*(1.-edge);
            lit+=amount*grip*vec3(.228,.215,.388)*edge;
            float cooling=bell((d-.021*age)/.051);
            lit+=amount*grip*(.105*cooling+.319*bank)*vec3(.201,.304,.663);
        }
    }else if(accel>1.5){
        // Let reflections die along each bank before cooling the rest of the hemisphere.
        float crush=S(.5,5.,age)*S(22.,9.,age);
        float black=exp(-8.*max(d,0.));
        float edge=bell((d-.017-.015*age)/.045)*take;
        lit*=1.-crush*(.54*black+.31);
        lit+=vec3(.106,.072,.276)*edge;
        lit+=vec3(.318,.273,.627)*crush*bell(d/.004);
        stars*=1.-crush*.78;
    }
    return lit+stars*lead*.73;
}
