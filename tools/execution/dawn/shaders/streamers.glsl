// Striated star pendants. Sample angular distance from each star's leading end,
// fading across a remembered arc. All periodic terms in theta have integer order.
uniform float tempest;
float bend_r(float r,float a,float run){
    float flow=a+.97*log(.044+r)-.79*angle;
    float soft=S(.018,.198,r)*S(1.12,.56,r);
    float b=sin(flow+.6)+.36*sin(2.*flow-1.41)+.13*sin(3.*flow-.25);
    return max(.0001,r+soft*run*(.028+.042*r)*b);
}
vec3 penstrokes(float r,float phi,float spun,float run,float pen,float n,float seed){
    vec3 lines=vec3(0.);
    float x=r*n;
    float aa=clamp(fwidth(r),.00047,.0036);
    float lead=1./max(.047,sin(r));
    for(int j=-1;j<=1;j++){
        float id=floor(x)+float(j);
        vec3 a=h3(seed+id),b=h3(seed*11.7-id);
        float off=fract((phi-spun*(.931+.165*b.x))/TAU-a.y+.5)*TAU-PI;
        float len=(.19+1.24*b.y*b.y)*pen;
        float t=sat(1.+off/len);
        float dr=(x-id-.19-.62*a.x)/n;
        float body=.54+.48*a.z;
        float w=max(.46*aa,(.00038+.00084*pow(b.z,1.5))*(.23+1.02*t));
        float falloff=S(-len,.0,off)*S(aa*lead,-.38*aa*lead,off);
        float profile=bell(dr/w)*falloff;
        float tip=bell(off/(.00188+.001*pow(body,3.))*sin(r))*bell(dr/(w*1.14));
        float haze=bell(dr/(w*3.9))*(.104*falloff+.24*tip);
        float wick=bell(dr/(w*.41))*falloff;
        float chop=.86+.17*cos(off*(9.+b.x*13.));
        vec3 v=mix(vec3(.427,.56,1.),vec3(.947,.875,1.),a.x);
        if(a.z>.942)v=vec3(1.,.659,.289);
        lines+=v*(.541+.94*a.z)*(.53+.81*b.z)*(.15+run*.85)
            *(.792*profile*chop+.54*wick+.865*tip+haze);
    }
    return lines;
}
vec3 river(vec3 col,vec2 bearing,float r,float a,float shutter0,float ink,float pix){
    float run=S(-10.,19.,age);
    float sun=S(29.,84.,age);
    float radius=asin(clamp(length(bearing),.0001,.9999));
    float phi=atan(bearing.y,bearing.x);
    float s=angle*.971+.061*age;
    float flow=phi-angle*.717+1.62*log(.043+radius);
    float turn1=sin(flow+3.22);
    float lit=bell((turn1+.671+.18*cos(3.*flow+.6))/.39);
    float beach=bell((radius-.312+.041*sin(2.*phi+.97*angle))/.22);
    float k=run*sat(tempest);
    float d=bend_r(radius,phi,run);
    float theta=phi+.815*run*log(.044+radius)-.281*sin(flow*2.+.17)*run;
    float sn=.25+.68*sat(.11+.671*beach+.6*lit);
    float halo=S(.001,.12,radius)*S(1.17,.71,radius);
    vec3 streak=penstrokes(d,theta,s,run,shutter0*.88,308.,96.3);
    float height=d+.003*cos(3.*phi+2.82*angle);
    streak+=.831*penstrokes(height,theta-.115-.31*sin(flow),s*1.11,run,shutter0*.451,403.,316.1);
    streak+=.722*penstrokes(d+.005,theta+.75*log(.078+radius),s*.77,run,shutter0*1.43,191.,11.3);
    float sheet=bell((radius-.174+.078*sin(flow-1.93))/.075);
    float broad=(.74*lit+.535*sheet)*beach;
    float weight=.621*beach+.178*(ink-.4)*beach+.284*lit+.426*sheet;
    vec3 sky=col;
    sky*=vec3(.759,.712,.816)+.089*lit;
    sky*=1.-.493*bell(radius/.112);
    sky+=halo*.11*broad*vec3(.57,.673,1.);
    sky+=halo*(.244*sn+.42*weight+.348*broad)*streak;
    sky+=vec3(.078,.062,.123)*sheet*halo;
    return mix(col,sky,k);
}
