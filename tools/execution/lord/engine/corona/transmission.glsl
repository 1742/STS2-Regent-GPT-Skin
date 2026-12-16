// v330. Integrate scattered light on our side of the opening.
// Plane z=1 is the slit. Source lies behind that plane. At each mist
// depth, intersect the source-to-sample segment with BOTH existing lips.
uniform float filmTick;
float transmitted(vec2 origin, vec2 delta, float amount){
    float light=0., mass=0.;
    for(int i=0;i<16;i++){
        float z=(float(i)+.5)/16.;
        float k=.022+.82*z*z;
        Gap port=sheets(origin+delta*k);
        float penumbra=.004+.039*k;
        float gate=S(penumbra,-penumbra,port.inner)*S(penumbra*.42,-penumbra*.42,port.dark);
        float w=(1.21-.44*z)*S(.0,.06+.046*(1.-amount),k);
        light+=gate*w;
        mass+=w;
    }
    return light/mass;
}
// Cloud gaps have one sharp side, and larger and smaller banks overlap.
float shaft(vec2 p,float tilt,float halfWidth,float grain){
    float u=(p.y-tilt*p.x)/(.026+abs(p.x));
    float h=u/halfWidth;
    return (S(-1.13,-.35,h)*S(1.7,.24,h)*.66+.34*bell(h*.69))*
        (.73+.46*noise(vec2(u*52.+grain,grain)));
}
vec3 sunlightThrough(Gap m,vec3 scene,float openMask){
    float f=filmTick;
    if(f<=211.||f>=268.)return scene;
    float t=S(212.,263.,f);
    float breakaway=S(211.,225.,f);
    float gather=S(224.,249.,f);
    float crest=S(238.,264.,f);
    float decay=1.-S(262.,268.,f);
    vec2 sun=epicenter;
    vec2 q=(uv-sun)*ASP;
    float r=length(q);
    float fog=wisps(q*vec2(4.7,7.1)+vec2(-.31*t,.15*t));
    float g=.58+.68*fog;
    float d=transmitted(sun,uv-sun,t);
    float right=S(-.05,.14,q.x);
    float jet0=shaft(q,-.48-.69*t,.071+.193*t,1.23+.1*t);
    float jet1=shaft(q,-.41-.39*t,.034+.076*t,6.7+.2*t);
    float far=shaft(q,-.182+.034*t,.066+.05*t,3.2+.12*t);
    float low=shaft(q,-.057+.199*t,.066+.091*t,5.7-.13*t);
    float sweep=shaft(q,.113+.278*t,.032+.062*t,8.+.12*t);
    float bank=bell((q.y+.25*q.x)/(.026+abs(q.x)*(.17+.49*t)));
    float advance=S(.21+.91*t,.07+.29*t,r);
    float rim=S(-.055,.008,m.inner);
    float outcrop=exp(-abs(m.inner)*12.);
    // The upper bank clears the distant cloud first. Keep a strip of the
    // first orange surface between it and the shallower lower shafts.
    float upper=(jet0*1.31+jet1*.48)*(.68+.32*advance);
    float middle=far*.75+low*.57+sweep*.32;
    float east=right*(upper+middle*(.25+.86*gather)+.22*bank);
    // The second gap between the spires throws a cooler narrow shaft left,
    // with a long low side-lobe grazing the far lip.
    vec2 west=sun-vec2(.096,.003);
    vec2 p=(uv-west)*ASP;
    float v=transmitted(west,uv-west,t);
    float left=S(.025,-.105,p.x);
    float bridge=shaft(p,.119+.051*t,.035+.042*crest,11.9-.17*t);
    float shadow=shaft(p,.119+.14*t,.041+.009*t,1.32+.09*t);
    float lower=shaft(p,-.35-.23*t,.071+.039*t,3.9+.03*t);
    float spill=left*((.95*bridge+.22*shadow)*(.39+.78*crest)+.25*lower);
    float run=exp(-.46*r)*S(.034,.142,r);
    float a=(east*d+gather*spill*v)*run*g;
    float fogging=right*bank*d*.17+outcrop*(.057+.05*right)*(.62+.38*d);
    float power=(.54*breakaway+.81*gather+.52*crest)*decay;
    float l=power*(a*(.218+.782*rim)+fogging*.57);
    // The opened surface is not a projector screen. Keep a lit margin
    // interrupted by the cloud shadows, then let the volume thin in depth.
    float canopy=right*upper*d*bell((m.inner+.024)/.089);
    float shade=1.-.38*bell((q.y+.011)/.034)*S(.19,.39,q.x);
    l=(l+.21*canopy*power)*shade;
    // Warm fog in front of dark sky. Keep the black tip, the sun and the
    // architecture readable. Water and actress passes follow in scene space.
    l*=1.-.7*(1.-openMask)*S(.004,-.013,m.dark);
    vec3 hue=mix(vec3(1.,.433,.166),vec3(1.,.824,.46),sat(1.42*a));
    float scatter=1.-exp(-l*1.21);
    return scene*(1.-.78*scatter)+hue*scatter*1.20;
}
