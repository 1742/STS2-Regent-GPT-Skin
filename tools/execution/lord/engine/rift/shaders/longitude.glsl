// Corona: directionally sheared layers of night. The original principal sheet
// remains visible through a second higher band, thin streaks and broad painted dust.
uniform float veil, widenNight, wind, temperature;
uniform vec2 epicenter;
uniform float horizon, shock, ringT, forceFrame, occlude;
vec3 heavens(vec2 coord, Gap m, vec2 delta){
    vec2 p=(coord+delta-pole)*ASP;
    vec2 v=projectStars(p,0.);
    float r=length(v);
    float w=atan(v.y,v.x);
    float angle=TAU*clockStars;
    float moon=bell((r-.403)/.377);
    vec2 q=rot(v,.91*log(.137+r)-.226*angle);
    float opening=sat(.5+.5*cos(w-.73+.82*log(.126+r)-.22*angle));
    float tracer=wisps(q*vec2(5.1,3.2)+vec2(-.15*angle,1.11))-.42;
    float frost=wisps(q*vec2(1.37,3.16)+vec2(.22*angle,6.84));
    float high=wisps(q*vec2(13.67,8.73)-vec2(.117*angle,4.6));
    float band1=bell((r-.39-.026*tracer-.066*sin(w-.3))/.205);
    float band2=bell((r-.57-.053*tracer)/.26);
    float heat=bell((.137+r)/.31);
    vec3 fog=vec3(.029,.03,.106)+vec3(.083,.063,.134)*frost;
    vec3 cloud=vec3(.038,.079,.186)*(.486+1.7*frost)*(band1*1.14+band2*.492)
           +vec3(.078,.023,.059)*max(0.,tracer+frost);
    cloud+=vec3(.106,.135,.306)*opening*moon*(.751+tracer+high*.234);
    fog+=cloud*(.51+tracer+.25*high);
    fog*=.75+.32*S(.0,.22,r);
    fog+=vec3(.026,.012,.103)*S(.93,.095,abs(m.s+.093));
    float lens=bell(max(.0,m.dark)/.057)*distortion;
    float sdr=1.+.159*moon+.34*opening;
    float c=.48+.71*S(1.98,.26,r);
    // Six star strata cross the refracting field at different distances.
    // A single plane gives a regular comb. Let individual arcs fall out of step.
    float depthV=model==17?.156:model==18?.421:model==19?.298:model==20?.23:.0;
    vec2 dp=depthV*delta*ASP;
    vec3 paths=orbitField(p+.49*dp,45.,318.,.033,.8,.93,.54)*vec3(.58,.71,1.13);
    paths+=orbitField(p-.297*dp,77.,183.,.051,1.04,1.12,-.22)*vec3(.75,.78,1.15);
    paths+=orbitField(p-.89*dp,13.,133.,.13,1.35,1.13,-1.)*vec3(.983,.918,1.);
    paths+=orbitField(p+.079*dp,124.,301.,.065,.63,1.28,.08)*vec3(.51,.54,.762);
    paths+=orbitField(p-.705*dp,98.,192.,.093,.93,.59,-.84)*vec3(.872,.83,1.);
    paths+=orbitField(p+.33*dp,681.,116.,.061,1.91,1.16,-.29)*vec3(.611,.714,1.);
    paths*=trailGain*max(.22,(.68+tracer+.15*high))*sdr*c;
    // Compress light into the lip. Leave breathing dark sectors between the painted arms.
    float glimmer=(.34+.84*opening+.71*band1)*(.23+.72*S(.01,.8,frost));
    paths*=.54+.44*glimmer;
    fog+=vec3(.086,.138,.271)*lens*(.422+.87*tracer);
    fog=mix(fog,vec3(.014,.011,.066),heat*.86);
    vec3 paint=(fog+paths*(.87+.421*lens))*nightStrength;
    paint*=1.-.25*sq(length((coord-.51)*ASP));
    return paint;
}
