// Ink repairs in the close-up as she reaches for the first drop.
uniform vec4 handLook,handLip,eyeCue;
uniform vec2 eyeDrift;
uniform float breathMark,weight,eyeCalm;
vec4 poise(vec4 cel,vec2 st,vec3 skin){
    vec2 neg=st*vec2(1024.,576.);
    float aa=clamp(length(fwidth(neg))*.61,.27,1.46);
    vec2 lip=rot(neg-handLip.xy,-handLip.w);
    float k=eyeCue.z;
    float parted=eyeCue.w;
    if(abs(lip.x)<17.&&abs(lip.y)<9.){
        float u=lip.x/handLip.z;
        float cap=sat(1.-u*u);
        float curve=.62*u*u-.38*u*u*u-.375;
        float pressure=(.652-.139*u-.075*k)*sqrt(cap);
        float light=(.086+.146*parted)*sqrt(cap);
        float cover=S(2.088,1.22,abs(u))*S(4.25,2.32,abs(lip.y));
        vec3 face=mix(cel.rgb,skin,cover);
        float throat=(1.47-.27*u)*parted*cap;
        float path=lip.y-curve+parted*.53;
        float pen=abs(path-.5*throat);
        float stroke=S(pressure+aa,pressure-aa,pen-.5*throat)*S(.0,.29,cap);
        vec3 ink=mix(vec3(.285,.087,.235),vec3(.639,.165,.3),.35+.236*parted);
        vec3 hue=mix(ink,vec3(.98,.493,.55),S(.28*throat,throat+.52,path)*.78*parted);
        float belly=S(1.1+aa,0.,abs(lip.y-2.18))*light*(.79+.21*parted);
        face=mix(face,vec3(1.,.991,.944),belly);
        cel.rgb=mix(face,hue,stroke*min(.978,weight+.122));
    }
    for(int i=0;i<2;i++){
        vec2 center=i==0?handLook.xy:handLook.zw;
        vec2 xy=rot(neg-center,-eyeCue.x);
        float irisScale=(1.-.218*k)*(i==1?.91:1.);
        vec2 q=xy/irisScale;
        if(abs(q.y)>16.||abs(q.x)>19.)continue;
        // A second pupil in the far eye, where the lower edge of the lash crosses the iris.
        float glaze=eyeCue.y*(i==0?.62:1.);
        float dye=S(.021,.086,cel.b-cel.g)*S(.267,.489,cel.b);
        vec2 p=q/vec2(i==0?14.:11.63,12.1);
        float bound=S(1.11,.76,length(p))*S(-.97,-.52,p.y);
        float fill=dye*bound*glaze;
        vec3 iris=mix(vec3(.578,.511,.718),vec3(.787,.752,.947),S(-.24,-.11,p.y+.097*p.x));
        if(breathMark>=96.){
            float pad=S(1.08,.79,abs(p.x))*S(1.09,.77,abs(p.y));
            float wing=S(.32,.51,cel.b)*S(.12,.19,cel.b-cel.g+.125);
            float cornea=max(S(.98,.63,length(p)),.87*pad*wing);
            cornea*=S(-1.,-.61,p.y)*S(.229,.465,cel.b);
            fill=max(fill,cornea);
            fill=max(fill,pad*.885*S(-.71,-.39,p.y)*S(.25,.53,cel.b));
            vec3 day=mix(vec3(.591,.491,.711),vec3(.783,.728,.927),S(-.299,-.227,p.y-.025*p.x));
            iris=mix(iris,day,.956);
            glaze=.979;
            if(breathMark>=98.){
                float colorKey=S(.021,.083,cel.b-cel.r);
                float lid=S(-.962,-.346,p.y)*S(1.21,.623,abs(p.x));
                float pupil=S(.324,.125,abs(p.x))*S(.61,.406,cel.b);
                float film=S(.64,.32,abs(p.x))*(1.-.212*k);
                float mixdown=max(.51*colorKey,pupil);
                if(i==1&&k>.44)mixdown=max(.89*colorKey,pupil);
                fill=pad*mixdown*S(.189,.258,cel.b);
                if(breathMark==98.)fill*=.27+.729*k;
                else{
                    float extra=film*S(.96,.616,abs(p.y))*colorKey*.67;
                    fill=max(fill,extra);
                    fill=max(fill,lid*S(.26,.126,abs(p.x))*S(.814,.58,abs(p.y)));
                }
                fill*=S(.129,.22,cel.b)*max(colorKey,S(.243,.161,abs(p.x))*S(.833,.63,abs(p.y)));
                iris=mix(iris,vec3(.698,.633,.798),.165);
            }
            xy-=eyeDrift*(i==0?1.:.78);
        }
        cel.rgb=mix(cel.rgb,iris,fill);
        float height=(6.12+eyeCalm*1.61)*(i==0?1.:.943);
        float width=(1.57-.171*eyeCalm)*(1.-k*.12);
        float s=height*irisScale;
        if(breathMark>=98.)s*=.932;
        float w=width*max(0.,1.-pow(abs(xy.y)/s,1.74))*irisScale;
        float pen=S(w+aa,w-aa,abs(xy.x))*S(s+aa,s-aa,abs(xy.y));
        float inside=max(dye,.59*bound*S(.07,.21,cel.b));
        if(breathMark>=96.)inside=max(inside,S(.16,.434,cel.b)*S(-.91,-.541,p.y));
        if(i==1&&k>.5)inside=max(inside,.88*bound);
        if(breathMark>=98.)inside*=max(S(.027,.076,cel.b-cel.r),S(.34,.16,abs(p.x))*S(.814,.506,abs(p.y)));
        cel.rgb=mix(cel.rgb,min(cel.rgb,vec3(.176,.103,.255)),inside*pen*glaze);
        if(breathMark>93.){
            vec2 wet=p-vec2(.386,.058-.056*eyeCalm);
            float spark=length(wet*vec2(1.,1.04));
            vec3 tint=vec3(.985,.951,1.);
            cel.rgb=mix(cel.rgb,tint,S(.156,.045,spark)*dye*.642);
            cel.rgb+=vec3(.021,.013,.038)*sat(1.-abs(p.y-.563)*4.)*dye*bound;
            if(breathMark>=96.){
                float glint=S(.176,.083,spark)*inside;
                cel.rgb=mix(cel.rgb,tint,glint*(breathMark==96.?.783:.433));
            }
        }
    }
    return cel;
}
