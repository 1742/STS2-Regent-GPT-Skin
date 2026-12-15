// At the near face the turned star chart is still cold.
// Each lamina peels with the local curvature, with its own line of sight to the dawn.
float vein(float distance,float width,float px){
    return 1.-S(width-px,width+px,abs(distance));
}
float breakage(float x,float k){
    float id=x*7.53+.74*k;
    float t=fract(id);
    float a=fract(id*1.937-.977);
    return .36*abs(t-.5)+.091*abs(a-.5)+.097*noise(vec2(4.57*id,k));
}
vec3 cliffs(vec3 current,vec3 sky,float x,float k,float f,float px,float heat0,float warp,float wd){
    float drift=warp*.171*(.53+x*.11)+.081*k*sin(3.3*x+.053*age);
    float a=x-(f-.57)*(.067+.044*x)*k;
    float b=breakage(a+drift*.23,k);
    float v=sat(f+.08*(b-.161));
    float shell=.284+.153*cos(x*4.84-.12+.53*k)-.185*b;
    float hollow=.472+.081*sin(8.77*x+.961*k)+.066*b;
    float lip=.771+.063*sin(7.1*x-.81*k)+.027*sin(32.*x+1.4);
    float dark=S(shell+px,shell-px,v);
    float shelf=S(hollow+px,hollow-px,v);
    float shadow=S(lip+px,lip-px,v);
    float scale=1./max(wd,.001);
    float s=(a+drift*.017)*12.74+.085*k;
    float v0=floor(s);
    float copper=hash(vec2(v0,1.37+k));
    float t=fract(s);
    float h=hash(vec2(floor(3.216*s),5.7*k));
    float side=step(t,.74*v+.023);
    float line=.08+.21*copper+.115*side+.07*h+.14*v;
    vec3 g=vec3(1.12,.645,.204);
    vec3 sun=vec3(1.21,.983,.592);
    vec3 ice=vec3(.34,.397,.781);
    vec3 night=vec3(.019,.013,.072);
    vec3 layers=night*vec3(1.,.9,1.035)+sky*(.11+.102*copper);
    float n=(x-1.3*k)*22.17;
    float on=pow(noise(vec2(n,.83*k)),1.28);
    float mask=S(.13,.82,on);
    float arc=sin(3.4*x-.071*age)*.042;
    float vr=fract(15.16*a+arc+.134*k);
    float bright=vein(vr-.61,.019,.015)*S(.0,.3,h);
    layers+=ice*(.033+bright*.31)*(.35+.62*dark);
    vec3 gilt=g*line*(.77+.53*on);
    gilt+=g*vein(t-.5,.009,.017)*v*(.13+.45*on);
    vec3 notch=mix(gilt,night+.29*gilt,shadow);
    notch=mix(notch,mix(vec3(.033,.022,.079)+gilt*.64,vec3(.984,.59,.15),.18*v),shelf);
    notch=mix(notch,layers,dark);
    float filament=vein(v-shell,.008,px*.94)+.73*vein(v-hollow,.019,px);
    notch+=g*filament*(.28+.48*on+.723*mask);
    notch+=g*bell((v-lip)/.019)*(.5+.62*mask);
    notch+=g*pow(on,2.)*.32*bell((v-hollow-.022)/.106);
    notch+=sun*pow(v,3.4)*(.359+.294*h+.268*copper);
    // Refracted, broken streaks travel diagonally into the thickness.
    float chord=(a+.02*cos(x*11.))*43.11;
    float spark=fract(chord);
    float moving=h1(floor(chord)+k*.77);
    float glint=bell((spark-.31)/.074)*S(.74,.99,moving);
    if(tempest>=3.){
        float sparks=pow(noise(vec2(8.1*a+1.83*k,.244*time)),2.);
        notch+=sun*glint*(.161+.19*v)*(.29+.71*shadow)*(.37+.58*sparks);
        notch=mix(notch,current,.31+.19*(1.-on));
        notch*=vec3(.914,.837,1.025)+.11*v;
    }else notch+=sun*glint*(.31+.38*v)*(.19+.81*shadow);
    return mix(current,notch,sat(heat0*warp*(1.43-.49*v)));
}
