// The star is the last bright point from the water. A moving, inverted
// patch of the cloud city sits inside the lower iris only.
uniform sampler2D farWorld;
uniform float oracle;
vec3 doubled(vec2 p,float r,float phase,vec3 src,vec3 vault,vec3 iris){
    vec2 v=rot(p-.042*vec2(0.,1.),.041);
    vec2 earth=vec2(.618,.442)+(v-vec2(.034,.51))*vec2(.373,-.488)*(1.-.319*sq(r));
    vec3 gold=texture(farWorld,clamp(earth,.001,.999)).rgb;
    float y=v.y+.255*v.x+.182*sq(r)-.638+.222*phase;
    float lc=S(.055,.28,y)*S(.998,.77,r);
    float tide=bell((y-.067)/.013)+.48*bell((y+.016)/.025);
    float shell=S(1.,.78,r)*S(-.35,.113,p.y);
    // Reflected three-quarter revolution in the deep violet band.
    vec2 sight=rot(v,2.175*phase-.48);
    vec2 pole=sight-vec2(-.053,.168);
    float a=atan(pole.y,pole.x);
    float rho=length(pole);
    vec3 spoke=vec3(0.);
    for(int k=-1;k<=1;k++){
        float j=floor(rho*56.)+float(k);
        vec3 q=h3(j+29.);
        float w=(rho*56.-j-q.x)/56.;
        float u=fract((a-2.81*phase*(.765+.33*q.y))/TAU-q.y+.5)*TAU-PI;
        float t=S(-q.z*1.661-.11,.0,u)*S(.013,-.033,u);
        float tip=bell((rho*u)/.009);
        float f=bell(w/.00296)*(.67*t+.86*tip)+.14*t*bell(w/.016);
        spoke+=mix(vec3(.403,.428,1.),vec3(1.,.908,.823),q.x)*f*(.26+q.y*.74);
    }
    vec3 newIris=iris*vec3(.751,.763,.926);
    newIris+=spoke*.87*S(.117,.316,rho);
    newIris+=vec3(.05,.081,.126)*shell;
    newIris=mix(newIris,gold*vec3(.952,.87,1.082),lc*.617);
    newIris+=vec3(1.,.768,.48)*(.149*tide+.23*bell(y/.219))*shell;
    newIris*=.754+.246*S(.974,.781,r);
    newIris+=vec3(.56,.592,.855)*bell((r-.95)/.016)*shell*.228;
    return mix(iris,newIris,oracle);
}
