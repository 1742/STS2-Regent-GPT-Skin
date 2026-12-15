// Animated profile of one fan of displaced water. The front rim trails the back one.
// A thrown sheet is a family of arcs. Each outer drop departs with the slope of its own arc.
vec4 fan(vec2 samplePos,float clock,float power,float phase){
    float s=samplePos.x<0.?-1.:1.;
    float t=max(0.,clock);
    float x=abs(samplePos.x);
    float time=.048*age;
    float r=phase*9.2+s*1.79;
    float reach=.006+t*(.291+.069*s+.047*sin(r+1.3));
    float u=(x+samplePos.y*(.21+.1*s)+.053*sin(samplePos.y*18.)*pow(t,2.))/reach;
    u=max(0.,u);
    float base=fract(phase);
    float strength=t*(.36+.54*t)*(.88+.19*cos(r));
    float ridge=sin(sat(u)*PI*.571+.1*sin(r));
    ridge=pow(max(0.,ridge),2.64);
    float tip=.047*S(.564,1.,u)*cos(r-.42+u);
    float y0=strength*(ridge*.238-.061*u*u+tip)*power;
    float stretch=1.-sat(u-.009);
    float off=.047*noise(vec2(phase+1.91,u*17.+time*.31));
    float fold=y0*(.562+.237*sin(r+u*.83))+.011*t*stretch;
    fold=mix(fold,y0,S(.518,1.036,u));
    float foam=sat(1.-u);
    float edge=-samplePos.y-y0;
    float glide=-samplePos.y-fold;
    float lamina=S(.002,-.002,edge)*S(-.001,.001,glide);
    float a=S(.006,.051,u)*S(1.037,.965,u);
    float rake=S(.044,.095,u)*S(1.016,.876,u);
    float axis=(u+pow(abs(samplePos.y),.647)*2.11)*7.2;
    float chop=noise(vec2(axis*.56+phase,r-.5*time));
    float filigree=pow(noise(vec2(u*59.+phase,r-.62*time)),3.);
    float amplitude=max(.002,y0-fold);
    float level=sat(-edge/amplitude);
    float shell=bell(edge/(.0017+.0023*chop))*a;
    float spine=bell((glide+.0032)/(.0014+.001*chop));
    float thread=bell((edge+.36*amplitude)/.0013)*rake;
    float feather=S(.37,.63,noise(vec2(6.7*level+r,1.26*u+time*.26)));
    float cut=S(.4+.22*stretch,.54+.22*stretch,chop*feather+filigree);
    float channel=S(.24,.81,level)*S(.9,.7,level);
    float carves=S(.43,.51,noise(vec2(level*5.7-r+time*.91,u*2.78)))*channel;
    float core=a*lamina*(.84-.57*carves-.51*cut);
    float sliver=bell((edge-.012-.056*off)/.0013)*rake*S(.21,.71,chop);
    float scatter=bell((edge-.023-.16*off)/.002)*rake*S(.24,.5,filigree);
    float hot=shell*.81+thread*.39+spine*rake*.56+.47*sliver+.62*scatter;
    float drive=t*power*S(.37,.03,samplePos.y)*S(-.009,.034,-samplePos.y);
    float foot=bell((y0+samplePos.y)/.017)*S(.102,.438,u)*a;
    return vec4(max(0.,core),max(.0,hot),rake*lamina*(.052+.58*cut+.24*channel),.21*foot)*drive;
}
float drops(vec2 p){
    float side=sign(p.x);
    float t=age-79.;
    float power=0.;
    vec2 v=vec2(abs(p.x),p.y);
    for(int j=0;j<19;j++){
        vec3 b=h3(float(j)+side*33.823+52.64);
        float z=.62+1.24*b.z;
        float start=b.x*11.7;
        float f=max(.0,t-start);
        vec2 direction=vec2(.004+.009*b.x,-(.012+.028*b.y));
        vec2 step0=vec2(.018*b.z,.004*b.z);
        float gravity=.00127+.0007*b.z;
        vec2 pos=step0+f*(direction+vec2(0.,.5*f*gravity));
        pos=pos/(.763+.37*z);
        vec2 aim=normalize(direction+vec2(0.,f*gravity));
        vec2 off=v-pos;
        float h=dot(aim,off);
        float w=dot(vec2(-aim.y,aim.x),off);
        float k=.00185*z;
        float d=abs(h)/(.0023+.004*z)+abs(w)/k;
        float dot0=.86*S(1.27,.72,d)+.26*bell(.32*d);
        float arc=bell(w/.00107)*bell(h/.015);
        power+=(dot0+.096*arc)*S(.0,6.,f)*S(27.,13.,f);
    }
    return power;
}
