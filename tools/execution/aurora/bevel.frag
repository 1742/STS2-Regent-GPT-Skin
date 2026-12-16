#version 330
#include "common.glsl"
#include "../../aurora/photometry.glsl"
#include "../../aurora/gold.glsl"
#include "../../aurora/opal.glsl"

// Thin shards leave the frame. Their bases remain on the far bank. The fan
// compresses when she grips the hilt, no persistent aura on the character.
void shaft(vec2 v,float angle,float extent,float width,float intensity,float z){
    if(intensity<.002 || width<.002)return;
    vec2 a=rot(v,-angle);
    float taper=sat(a.x/extent);
    float limit=width*(.037+.98*taper);
    float fall=span(-1.,extent,a.x)*S(1.018,.96,taper);
    float cover=beam(a.y,limit)*fall;
    float glimmer=bell(a.y/(limit+19.3))*fall;
    float bloom=bell(a.y/(limit+41.))*fall;
    float rim=beam(a.y+limit*.69,1.05)*fall;
    add(vec3(1.,.713,.219),intensity*(.17*glimmer+.108*bloom));
    show(mix(amber,champagne,z),intensity*cover*(.69+.31*z));
    show(milk,beam(a.y+limit*.19,limit*.51)*intensity*fall);
    show(milk,rim*intensity);
}
void fan(){
    if(t<10. || t>36.)return;
    vec2 root=vec2(gate.x-15.,gate.y+9.);
    float a=rate(10.,14.,25.,31.),b=rate(14.,20.,27.,32.),c=rate(18.,24.,28.,33.);
    float shift=S(11.,31.,t);
    float close=S(24.,31.,t);
    vec2 x=p-root;
    shaft(x,-1.87+.72*shift+.63*close,166.+706.*a,14.*a,a,.82);
    shaft(x+vec2(29.,8.),-2.37+.23*shift-.16*close,75.+568.*b,25.*b,b,.97);
    shaft(x-vec2(54.,1.),-1.39+.35*shift+1.14*close,128.+735.*b,53.*b,b,.94);
    shaft(x-vec2(66.,-9.),-1.42+.35*shift+1.07*close,129.+626.*b,2.*b,b,.59);
    shaft(x-vec2(12.,-18.),-.72+.28*shift+.53*close,95.+924.*c,23.*c,c,.87);
    shaft(x+vec2(4.,11.),-2.985-.18*shift,52.+681.*c,54.*c,c,.79);
}
vec3 faceLight(vec3 col,vec3 src){
    // Sharp wedge of light rises up the eyelids. Iris ink stays opaque.
    if(t<10. || t>61.)return col;
    vec2 view=eyes.zw-eyes.xy;
    vec2 face=(eyes.xy+eyes.zw)*.5;
    vec2 a=rot(p-face,-atan(view.y,view.x))/max(3.,length(view));
    float up=rate(13.,26.,34.,48.);
    float peakLight=rate(19.,30.,34.,42.);
    float after=peak(40.,51.,57.);
    float cast=1.46-up*1.52-peakLight*.45-.99*after;
    float side=a.y-.13-.22*a.x;
    float shade=S(-.005,.006,side-cast-.36*max(.0,a.x-.13));
    float cheek=S(1.55,.81,length(a*vec2(1.,.94)));
    float outer=bell(length(a*vec2(.401,.521)));
    float skin=S(-.016,.033,src.r-src.b)*S(.54,.78,src.r)*S(.018,.095,src.r-src.g);
    float iris=S(.029,.142,src.b-src.r)*S(.092,.164,src.b-src.g)*cheek;
    float ink=S(.18,.66,src.r)*(1.-.91*iris);
    float daylight=(.14*up+.084*peakLight+.154*after)*outer;
    float key=daylight*ink;
    vec3 bounce=vec3(.993,.87,.685);
    col=mix(col,max(col,bounce),key*(.42+.57*shade+.55*skin*shade));
    col+=key*mix(vec3(.099,.049,.037),vec3(.183,.141,.028),shade);
    col+=.014*up*outer*ink;
    float lips=S(.69,.30,abs(a.x))*S(.57,.16,abs(a.y-.607));
    vec3 around=.5*(texture(cel,uv-vec2(.61,2.42)/unit).rgb+texture(cel,uv+vec2(.61,2.42)/unit).rgb);
    float trace=sat((around.r-src.r)*2.12+(around.g-src.g)*1.68);
    col-=vec3(.39,.57,.57)*lips*trace;
    col=mix(col,src,.14*skin*cheek+.34*lips*skin);
    return col;
}
vec3 photo(vec2 d){
    vec3 src=base.rgb/max(.002,base.a);
    float first=rate(6.,17.,39.,59.);
    float fall=rate(84.,94.,110.,120.);
    float skin=S(.678,.91,src.r)*S(.029,.102,src.r-src.g)*S(-.037,.015,src.r-src.b);
    float cloth=1.-S(.16,.57,src.r);
    float scale=bell(length(uv-.5)*2.07);
    vec3 glaze=reflected(d);
    vec3 outputColor=glaze+vec3(.083,.069,.066)*first*src*(1.-.58*skin);
    outputColor=faceLight(outputColor,src);
    float low=rate(12.,22.,31.,36.)*S(258.,527.,p.y)*S(729.,452.,p.x);
    float edge=bell((d.y+26.)/108.);
    outputColor+=vec3(.129,.102,.028)*low*edge*S(.27,.81,src.r);
    // Cold direct key with a sliver of light at the edge of the hair.
    float top=1.-texture(cel,uv+vec2(-.85,-2.1)/unit).a;
    float sky=1.-texture(cel,uv+vec2(-2.,-5.7)/unit).a;
    float fog=bell((p.y-344.)/110.)*S(59.,77.,t);
    float returnLight=.5+.21*fog+.25*fall;
    outputColor+=vec3(.047,.077,.151)*(sky*.27+.64*top)*returnLight;
    outputColor+=vec3(.074,.082,.104)*fog*.153;
    outputColor=mix(outputColor,outputColor*vec3(.91,.919,1.046),fall*.61);
    outputColor=mix(outputColor,(outputColor-.16)*1.039+.151,.83-.57*cloth);
    outputColor*=1.-.056*(1.-scale)*(.6+.4*first);
    if(variant>=4){
        if(t<57.)outputColor=cutLight(outputColor,src,d);
        if(t>=44.)outputColor=nightLight(outputColor,src);
    }
    return outputColor;
}
void reflectionPlane(vec2 d){
    if(t<13.||t>35.)return;
    // An angled ivory facet keeps the incipient guard inside the light until
    // the camera comes around. It leaves on the opposite diagonal.
    float lift=rate(22.,25.,31.,33.);
    float roof=548.-67.*S(25.,28.,t)-72.*S(28.,31.,t);
    float outer=761.+S(26.,31.,t)*95.;
    float y=p.y-roof-.247*(p.x-681.)-.818*max(0.,p.x-outer);
    float z=p.y-roof+.22*(p.x-681.);
    float u=min(y,z+64.+171.*S(25.,31.,t));
    show(amber,lift*S(-9.,-7.,u));
    show(milk,lift*S(-1.,1.,u));
}
void fleck(vec2 path,float first,float end,vec2 velocity,float scale,float angle){
    if(t<=first||t>=end)return;
    float q=sat((t-first)/(end-first));
    vec2 root=path+velocity*(1.-sq(1.-q)) + vec2(35.,-59.)*q*q;
    vec2 v=rot(p-root,angle+q*2.18);
    float len=scale*(.5+.53*sin(PI*q));
    float size=abs(v.x)*.54+abs(v.y)*1.87;
    float hit=S(len+aa,len-aa,size);
    float glint=bell((q-.627)*11.);
    float progress=S(.0,.14,q)*S(1.,.48,q);
    float mask=S(148.,231.,p.y)+S(420.,336.,p.x);
    progress*=sat(mask)*(1.-.6*base.a);
    add(vec3(.98,.479,.101),bell(length(v)/max(11.,scale*3.7))*progress*.32);
    show(mix(amber,ivory,S(-.44,.02,v.y)),hit*progress);
    show(champagne,star4(v,scale*2.39,.73,4.3)*glint*progress);
}
void embers(){
    // Keyed fragments of the disappearing edge.
    fleck(vec2(147.,366.),10.,20.,vec2(-120.,-73.),3.5,2.09);
    fleck(vec2(114.,361.),11.,26.,vec2(-77.,-174.),5.,.37);
    fleck(vec2(227.,388.),13.,24.,vec2(74.,-181.),3.6,1.37);
    fleck(vec2(169.,387.),14.,26.,vec2(158.,-196.),6.1,.88);
    fleck(vec2(115.,385.),15.,31.,vec2(53.,-253.),3.6,.57);
    fleck(vec2(151.,458.),16.,31.,vec2(-135.,-231.),8.,2.07);
    fleck(vec2(386.,461.),26.,43.,vec2(-153.,-265.),4.,.81);
    fleck(vec2(267.,443.),28.,45.,vec2(-259.,-162.),6.8,1.01);
    fleck(vec2(449.,474.),30.,43.,vec2(-333.,-273.),4.5,3.);
    fleck(vec2(754.,540.),32.,58.,vec2(175.,-262.),6.22,2.88);
    fleck(vec2(641.,492.),33.,50.,vec2(293.,-78.),4.1,-1.9);
    fleck(vec2(564.,476.),36.,51.,vec2(190.,-177.),2.84,1.62);
    fleck(vec2(335.,498.),37.,54.,vec2(-190.,-52.),5.6,1.27);
    fleck(vec2(389.,485.),37.,57.,vec2(106.,-115.),2.83,.99);
    fleck(vec2(507.,530.),40.,63.,vec2(337.,-29.),5.66,-.21);
    fleck(vec2(536.,555.),42.,57.,vec2(111.,16.),2.7,.44);
}
void main(){
    p=uv*unit;
    aa=clamp(.73*1024./resolution.x,.45,1.);
    base=texture(cel,uv);
    vec2 d=p-gate.xy;
    d.y-=gate.z*d.x;
    filmLight=mode==1?vec3(.039,.039,.078):texture(scene,uv).rgb;
    coverage=0.;
    // Study plate. Lighting on the actor and the travelling reflection only.
    if(mode==2){
        filmLight=mix(filmLight,photo(d),base.a);
        crystal();
        color=vec4(clamp(filmLight,0.,1.),1.);
        return;
    }
    fan();
    spill(d);
    if(mode!=1)filmLight=mix(filmLight,photo(d),base.a);
    if(mode!=1)crystal();
    reflectionPlane(d);
    immersion(d);
    embers();
    color=vec4(clamp(filmLight,0.,1.),1.);
}
