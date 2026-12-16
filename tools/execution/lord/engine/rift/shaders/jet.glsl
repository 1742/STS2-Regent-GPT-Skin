// Light spilling through a volume of ash behind the near bank.
// Frontscatter broadens late. Keep a silent dark wall between orange and blue in the first half.
uniform float lift,depthLight,emberTime;
uniform int beamTest;
vec3 jet(Gap m,vec3 deep,vec3 screen,float maskB){
    if(beamTest==0)return screen;
    float x=m.s-(peakX-.5)*ASP.x;
    float y=m.h;
    float t=emberTime;
    float a=atan(slope/ASP.x);
    vec2 pt=(uv-epicenter)*ASP;
    vec2 radial=pt/max(.002,length(pt));
    float angle=atan(pt.y,pt.x);
    vec2 along=vec2(x,y);
    float D=m.inner;
    float bv=bell(max(.0,D)/(.029+.117*lift));
    float edge=bell(max(.0,D)/.032);
    float sx=bell(x/.68)*.72+.28;
    float far=bell((x-.177)/.616);
    float top=S(-.17,.17,-y);
    float amber=lift;
    float dr=length(along);
    float behind=wisps(vec2(.39*t+1.97*x,y*19.54+.21*t));
    float volume=wisps(vec2(x*3.74-t*1.34,y*12.73+t*.517));
    float lumin=lum(deep);
    vec3 warm=vec3(1.29,.621,.157);
    vec3 bloom=vec3(1.37,1.034,.48);
    vec3 white=vec3(1.37,1.172,.793);
    float slit=bell((y-.059*behind-.017)/(.013+.077*lift));
    float corona=exp(-max(.0,D)*16.2);
    float front=exp(-abs(y)*3.67)*(.31+.69*volume);
    float pushed=.5+.5*volume;
    vec3 screenfog=vec3(.0);
    float dark=1.-S(.01,.49,lumin);
    float cloud=bell((y+.012*sin(x*2.01))/.147);
    // Radiant streaks run up the long axis from a source beyond the right edge.
    vec2 light=vec2((x-1.376)*.64,y-.104);
    vec2 dir=normalize(light);
    float n=wisps(vec2(dir.y*15.41-.212*t,dir.x*21.13+.113*t));
    float ray=wisps(vec2(dir.y*74.41+.206*t,dir.x*61.13+.113*t));
    float fine=wisps(vec2(dir.y*310.41-.227*t,dir.x*271.13+.171*t));
    float shaft=pow(max(.0,.62*n+.419*ray+.285*fine),4.14);
    float sun=bell((light.y+.061)/.083)*bell((x-.456)/.667);
    vec3 mist=warm*lift*(.08+.217*behind+.116*volume)*sx;
    vec3 glow=lift*(mix(warm,bloom,S(.17,.762,lumin))*(.211+.694*shaft)*cloud)*sx;
    screenfog+=lift*(bloom*sun*.138+mist*.49)*corona;
    float seam=exp(-abs(m.inner)*19.);
    float chip=dotstars(vec2(x*1.01-t*.741,y*2.04+t*.029),27.,519.);
    float jet0=S(.0,.3,lumin)*lift*.519;
    float albedo=S(.027,.317,lumin);
    float scatter=exp(-length(pt)*2.1)*lift;
    vec3 fresnel=white*lum(deep)*(.286+.651*lift);
    if(beamTest==1){
        screenfog+=bv*glow*(.306+.961*lumin);
        screenfog+=bloom*(.531*lift*slit*sun+.067*amber*amber+.357*shaft*scatter)*bv;
        screenfog+=fresnel*amber*.147*seam*edge;
    }else if(beamTest==2){
        screenfog+=lift*mix(warm,white,shaft)*bv*(.149+.781*shaft+.311*sun+.104*front);
        screenfog+=mist*bv*.94;
        screenfog+=bloom*(.449*lift*slit*sun+.731*shaft*scatter)*bv;
        screenfog+=mix(bloom,warm,behind)*front*.168*lift*lift;
    }else{
        float panel=S(.07,.6,lumin);
        float dust=bell((y-.036)/.224);
        screenfog+=maskB*lift*(white*.192*sun+mix(warm,bloom,panel)*(.234+.497*shaft)*(.632+.62*volume));
        screenfog+=bv*glow*(.131+.542*lumin);
        screenfog+=bloom*(.297*lift*slit*sun+.085*amber*amber+.219*shaft*scatter)*bv;
        screenfog+=bloom*lift*S(.1,.9,abs(x))*(.14+.425*shaft)*dust*bv;
        screenfog+=lift*warm*seam*.048;
    }
    screenfog+=white*maskB*chip*lift*(.413+albedo);
    return screen+screenfog*depthLight;
}
