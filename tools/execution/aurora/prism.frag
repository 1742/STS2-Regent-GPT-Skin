#version 330
#include "common.glsl"
uniform sampler2D cel;
uniform float beat, style;
uniform vec4 camera,jewel,edges,cleave;
float dsplit(vec2 p,float x,float k){
    float y=edges.x+(x-600.)*edges.y;
    return (p.x-x+(p.y-y)*k)*inversesqrt(1.+k*k);
}
float stripe(float x,float a,float aa){return S(a+aa,a-aa,abs(x));}

void main(){
    vec4 src=texture(cel,uv);
    color=src;
    vec2 p=rot((uv-.5-camera.yz)*vec2(1024,576),-radians(camera.w))/camera.x+vec2(512,288);
    float aa=clamp(720./resolution.x,.42,1.06);
    float top=edges.x+(p.x-600.)*edges.y;
    float bot=edges.z+(p.x-600.)*edges.w;
    vec2 v=p-jewel.xy;
    float up=p.y-top, down=bot-p.y;
    if(beat>58.)top+=.040*max(p.x-620.,0.);
    up=p.y-top;
    float k=jewel.w/37.;
    // Shoulder relief and grip remain from the drawing. Only the planes move.
    if(v.x < -1.48*jewel.w || up < -5. || down < -5. || src.a<.04)return;
    float d1=dsplit(p,cleave.x,cleave.z);
    float d2=dsplit(p,cleave.y,beat==59.?1.02:cleave.z*.90);
    float d=abs(d1)<abs(d2)?d1:d2;
    float side=min(up,down);
    float main=S(-.45*jewel.w,1.6*jewel.w,v.x);
    float inlay=S(.26,.46,src.r)*S(.0,.061,src.b-src.r)*S(-.07,.013,src.g-src.r+.09);
    float crystal=mix(inlay,1.,main)*S(.28,1.8,side);
    float center=jewel.y+v.x*jewel.z;
    float plane=(p.y-center)/max(8.,center-top);
    float sx=(p.x-jewel.x)/(cleave.x-jewel.x);
    float lightTop=1.-S(48.,55.,beat);
    // Two long alternating folded faces and one narrow reflected edge.
    float line=sin(sx*3.2+beat*.05)*.012-.014;
    float section=S(-aa,aa,p.y-center+line*60.);
    float turn=mix(plane,-plane,S(47.,54.,beat));
    vec3 lilac=vec3(.678,.567,.872);
    vec3 lilac2=vec3(.812,.727,.968);
    vec3 pearl=vec3(.954,.923,1.);
    vec3 bright=vec3(.997,.979,1.);
    float fold=S(-.009,.009,turn+sx*.87-.48);
    float fold2=S(-.009,.009,turn-sx*.95+.584);
    vec3 amber=mix(pearl,bright,.23+.46*fold-.22*fold2);
    vec3 dark=mix(lilac,lilac2,.41+.31*fold-.21*fold2);
    float slope=(plane+.49)-.59*abs(1.36*sx-.97);
    float bottom=plane-.28-.49*abs(1.86*sx-1.09);
    amber-=vec3(.048,.074,.024)*S(.01,-.01,slope);
    dark+=vec3(.084,.067,.025)*S(.01,-.01,bottom);
    vec3 front=mix(amber,dark,abs(section-(1.-lightTop)));
    front+=.036*vec3(.39,.74,1.)*S(.016,.002,abs(slope));
    float rim=S(4.9*k,1.1*k,side);
    front=mix(front,bright,.7*rim);
    float edge=abs(p.y-center+line*60.);
    front+=vec3(.056,.09,.12)*stripe(edge,.97*k,aa);
    float glass=S(.1,.94,sx);
    float punch=.35+.65*glass;
    float paint=crystal*S(-1.02*jewel.w,.64*jewel.w,v.x);
    paint*=mix(S(.08,.35,src.g)*S(.0,.049,src.b-src.r),1.,main);
    vec3 drawn=mix(src.rgb,front*src.a,paint*mix(.26,.99,punch)*style);
    // Accent the inner lip of the incised star without changing the ink outline.
    if(abs(v.x)<1.5*jewel.w && abs(v.y)<jewel.w){
        vec2 ofs=vec2(1.,2.55)*k*camera.x/vec2(1024.,576.);
        float window=(1.-S(.16,.46,src.r))*S(1.29,1.,length(v/vec2(jewel.w,jewel.w*.91)));
        float lip=S(.31,.62,texture(cel,uv+ofs).r);
        float lower=1.-S(.27,.49,texture(cel,uv-ofs).r);
        drawn=mix(drawn,vec3(.068,.049,.141)+vec3(.23,.145,.40)*lip,window*style);
        drawn+=vec3(.13,.16,.22)*lower*inlay;
    }
    float distanceFromGap=abs(d)-.5*cleave.w;
    float cast=1.-S(.0,6.6*k,distanceFromGap);
    float inBlade=S(-1.27-aa,-1.27+aa,side)*S(.08,.29,sx);
    float facet=step(0.,d);
    float bend=step(.18,plane);
    vec3 cut=mix(vec3(.453,.344,.695)+bend*.1,bright,facet);
    drawn=mix(drawn,cut*src.a,inBlade*cast*.87*style);
    float ink=stripe(distanceFromGap,.644,aa)*inBlade;
    drawn=mix(drawn,vec3(.14,.10,.23)*src.a,ink*.95);
    vec4 base=vec4(clamp(drawn,0.,src.a),src.a);
    // The gaps look onto either the sky (true alpha) or the deep side of
    // the tunic. The last pass crosses two frames of pale hair behind glass.
    float block=1.-S(544.,612.,p.x);
    if(beat==51.)block=max(block,1.-S(381.,392.,p.y));
    if(beat==54.)block=max(1.-S(643.,669.,p.x),1.-S(387.,405.,p.y));
    vec4 seat=vec4(vec3(.185,.134,.245),1.)*block;
    if(beat>58.)seat=vec4(0.);
    if(beat==57.)seat=vec4(vec3(.158,.125,.237),1.);
    if(beat>58. && p.x<560.)seat=vec4(mix(vec3(.736,.61,.814),vec3(.949,.9,.97),S(136.,127.,p.y)),1.);
    color=mix(base,seat,S(aa,-aa,distanceFromGap)*inBlade);
}
