// A second family of stellar paths. The pole is below the slash and the
// outermost tracks crowd towards the bank. Use periodic angular terms throughout.
vec3 estuary(vec3 paint,vec2 xy,float shutter0,float a0){
    float age0=age;
    float stream=S(-11.,16.,age0);
    float rise=S(16.,71.,age0);
    float zenith=S(68.,104.,age0);
    float phase=.92*angle+.036*age0;
    vec2 r0=xy*vec2(1.,1.027);
    float e=asin(clamp(length(r0),.00001,.99998));
    float phi=atan(r0.y,r0.x);
    float angular=phi+.718*log(.031+e)-phase*.339+.48;
    float inward=.019+.025*stream;
    float h=S(.004,.125,e)*S(1.25,.79,e);
    float u=e+inward*h*(sin(angular)+.41*sin(2.*angular+.42));
    float roll=phi+(.721+.249*stream)*log(.054+u)-.083*cos(4.*angular+.611);
    float peak=bell((u-.293+.102*sin(angular+1.12))/.158);
    float wing=bell((u-.438-.092*sin(angular+1.09))/.131);
    float side=bell((u-.546+.093*cos(angular*2.-.6))/.212);
    float beam=.5+.5*cos(angular-.33);
    float limb=.5+.5*cos(angular+1.58);
    float behind=clamp(.23+.63*beam+.28*limb,0.,1.);
    float window=(.62+.38*S(.17,.563,u))*(.28+.82*limb);
    float tide=.14+.75*peak+.23*wing+.115*side;
    float p=shutter0*(1.74+.57*window);
    vec3 far=penstrokes(u,roll,phase*1.29,stream,p,366.,204.86);
    float shift=u+.012*sin(angular*3.+.39);
    vec3 nearby=penstrokes(shift,roll+.12-.08*cos(3.*angular),phase*1.047,stream,.642*p,611.,81.28);
    vec3 surf=penstrokes(u*.974-.019,roll+.37*log(.061+e),phase*1.38,stream,p*1.07,149.,78.);
    float hole=1.-.57*bell(e/.106);
    vec3 blue=vec3(.41,.583,1.);
    vec3 silver=vec3(.94,.962,1.);
    vec3 ink=paint*mix(vec3(.585,.56,.709),vec3(.771,.719,.732),window)*hole;
    vec3 glow=blue*(.081*peak+.023*side+.05*wing)*(.56+window);
    vec3 trails=far*mix(blue,silver,.58+.324*behind)+nearby*vec3(.52,.58,.82)+surf*vec3(.872,.94,1.);
    float power=(.147+.986*tide)*(.394+.622*window);
    ink+=h*(power*trails+glow);
    float night=S(.02,.22,e);
    ink+=vec3(.039,.004,.041)*night*(1.-behind)*.78;
    return mix(paint,ink,stream*(1.-.78*zenith));
}
