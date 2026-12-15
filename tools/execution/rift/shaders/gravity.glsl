// Evolving non-parallel rims, upper lip in perspective above the lower one.
// The black aperture is an occluder with a finite thickness.
// The secondary light does not share its clock, center or bending force.
#include "../../rift/shaders/abyss.glsl"
uniform float reachL, reachR, distortion, heatIn, core, pulse, exposure, unseal, widening;
uniform int model;
#include "../../rift/shaders/eddy.glsl"

Gap sheets(vec2 pos){
    float ang=atan(-slope/ASP.x);
    vec2 axis=vec2(cos(ang),sin(ang)), normal=vec2(-axis.y,axis.x);
    vec2 q=(pos-vec2(.5,centerY))*ASP;
    float s=dot(q,axis),v=dot(q,normal);
    float au=sat((s-leftEnd)/(rightEnd-leftEnd));
    float t=sat((s-distantLeft)/max(.0001,distantRight-distantLeft));
    // Oblique fold in a plane with one visible vanishing point.
    float pressure=sin(PI*au);
    float body=sqrt(max(.0,4.*au*(1.-au)));
    float crest=pow(body,.81)*(.36+.84*S(-.03,.615,au));
    float A=aRadius*mix(1.,crest,peel);
    float cx=au-.51;
    float mid=(.036*cx-.177*cx*cx)*pressure*peel-.037*bell((s-.057)/.429)*peel*core;
    float rise=mix(.97,1.13,peel);
    float top=mid-A*(rise-.223*cx+.036*cos(au*12.23-1.51));
    float bot=mid+A*(.747+.224*cx+.125*sin(au*6.3-.89));
    float fringe=wisps(vec2(s*10.84+.83*core,v*15.53- .74*lip))-.44;
    float crack=(.0024+.0083*core)*peel*body;
    top+=fringe*crack;
    bot+=fringe*crack*.77;
    float d1=max(v-bot,top-v);
    float endA=max(leftEnd-s,s-rightEnd);
    float gate=max((pos.x-reachR)*ASP.x,(reachL-pos.x)*ASP.x);
    float black=max(d1,max(gate,endA));
    // The other horizon first lights the back wall of the gorge.
    float bow=sqrt(max(0.,4.*t*(1.-t)));
    float drift=shiftB+.022*peel*(t-.35)+.013*core*bell((t-.31)/.419);
    float advancing=pow(bow,.74)*(.61+.47*S(.0,.71,t))*bRadius;
    float bt=drift-advancing*(1.16-.249*cos(5.83*t+.3))+.43*mid;
    float bb=drift+advancing*(.611+.263*cos(7.21*t-1.44))+.16*mid;
    bt+=bRadius*(.08*sin(s*7.43+core*1.12)+.058*fringe);
    bb+=bRadius*(.076*cos(s*9.21+.6)+.069*fringe);
    float endB=max(distantLeft-s,s-distantRight);
    float bd=max(bt-v,v-bb);
    float window=max(bd,endB);
    // Use geometric constraints rather than interpolating colors. The hole continues
    // growing in the long direction even after the outside mouth is at rest.
    float bridge=S(.18+.22*(.5-au),.93,nick);
    window=mix(window,black-.017,bridge);
    return Gap(axis,normal,s,v,bot,top,black,max(window,black),pressure);
}

vec2 curvature(Gap g){
    float d=max(.0,g.dark);
    float side=2.*S(-.001,.001,g.h-(g.upper+g.lower)*.5)-1.;
    float near=bell((g.s+.312)/.35);
    float axis=bell((g.s-.009)/.31);
    float far=bell((g.s-.503-.062*lip)/.246);
    float force=(.32+.91*g.ramp)*distortion*(.25+.75*S(.0,.55,lip));
    float dist=.088+.127*lip;
    float u=d/dist;
    float tail=exp(-u*1.24);
    float T=.0,N=.0;
    float cusp=.17+.09*far+.093*lip;
    float slope=bell((u-cusp)/(.18+.075*lip));
    if(model==0)return vec2(.0);
    if(model<3){
        // One family is refraction towards the void; the other rolls back on itself.
        float hook=model==1?1.:-1.;
        N=-side*(.166*tail*hook-.041*slope)*(.78+.24*far-.38*axis);
        T=(.099*side+.042)*(.51*near+far*1.44+.124)*(.88*tail-.42*slope);
    }else if(model==3){
        N=-side*.121*tail*(.81+.29*near);
        T=(side>0.?far+.125*axis:-near*.684)*.226*(.81*exp(-u*2.21)-.46*slope);
    }else if(model==4){
        // Non-uniform shear drags only a portion of the rotating sheet.
        N=-side*(.132*tail*(1.-.61*far)+.04*slope*far);
        T=.226*(far-.48*near+.138*axis)*(.62*exp(-u*1.61)-.53*slope);
    }else if(model==5){
        // Outside the middle lip, fold the wall normal through the tangent.
        N=side*(-.183*tail+.141*far*slope+.067*near*slope);
        T=.128*(far-.58*near+.29*axis)*(1.11*exp(-u*1.78)-.633*slope);
    }else if(model==6){
        float facet=side>0.?(.413*near+far*1.23):.22*near+.541*axis;
        N=-side*(.153*tail-.064*facet*slope);
        T=side*.239*facet*(.72*exp(-u*1.93)-.452*slope);
    }else{
        // Wide tangential eddy, opposing strokes on either side.
        float facet=side>0.?(.53*near+far*1.23-.132*axis):.225*near+.521*axis;
        float x=g.s-(side>0.?.488:-.086);
        N=-side*(.132*tail*max(.25,1.-.38*facet)+.176*x*facet*bell(u/.31));
        T=side*.225*facet*(.83*exp(-u*2.15)-.436*slope);
    }
    if(model>=8){
        float nearSide=S(.0,.12,g.h-.5*(g.upper+g.lower));
        float upper=step(side,-.5);
        float approach=S(175.,256.,slashTime);
        float slide=g.s-.13*approach;
        float traction=bell((slide-.273)/.407);
        float pocket=bell((slide+.251)/.319);
        float point=bell((slide+.113)/.513);
        float swirl=bell((u-.442+.17*traction)/.265);
        float tight=exp(-u*3.16);
        float broad=exp(-u*1.81);
        float rim=exp(-u*5.84);
        if(model==8){
            N=-side*((.12+.054*point)*broad+.058*rim-.048*swirl);
            T=mix(.316*traction*(1.047*tight-.36*swirl),-.161*pocket*(.92*broad-.47*swirl),upper);
        }
        if(model==9){
            // Opposite parity at the two lips. Displace rays along a continuum
            // of tangents rather than vertically displacing the finished image.
            float sideShift=mix(.071,-.11,upper);
            float k=slide+sideShift;
            float tip=clamp(.45-.53*slide,.22,.71);
            float shift=.073*bell(k/.573)*S(.59,.12,abs(k));
            vec2 v=vec2(k*.56,side*(d+.09));
            float x=dot(v,v)+.041;
            float spin=.387*atan(.046/x);
            vec2 t=rot(v,.41*side*spin);
            vec2 resultant=t*(.054/x)*exp(-d*5.14);
            T=-resultant.x*1.41+(.16*traction-.188*pocket)*broad;
            N=-resultant.y*1.417+side*(.045+.038*traction)*swirl;
            T+=mix(.136*traction,-.112*point,upper)*(tight-.728*swirl);
        }
        if(model==10){
            float focus=mix(.259,-.279,upper);
            float parallel=slide-focus;
            float flux=bell(parallel/.441);
            float tailShape=.499*exp(-u*.864)+.692*tight;
            float fall=bell((u-.331-.221*abs(parallel))/.192);
            N=-side*(.183*tailShape*(1.-.62*flux)+(.026+.061*point)*tight-.082*flux*fall);
            T=-.342*parallel*flux*(.87*tailShape-.61*fall);
            T+=side*.152*flux*(.923*broad-.83*fall);
        }
        if(model>=11){
            // Lower edge: arrest, hook, run backwards along the wall, then return.
            // Upper edge: broad funnel. Near and far banks never move together.
            float down=bell((slide-.27)/.417);
            float up=bell((slide+.176)/.471);
            float lift=bell((u-.237-.112*pocket)/(.137+.126*point));
            float bend=bell((u-.318-.193*down)/(.247+.073*down));
            N=-side*mix((.196-.107*down)*broad-.084*down*lift,.141*broad-.074*up*bend,upper);
            T=mix(.246*down*(.948*tight-.372*lift)-.061*point*broad,
               -.161*up*(1.016*broad-.49*bend)+.139*(slide+.15)*point*tight,upper);
            if(model==12){
                T=mix(T,.051*point*tail+.096*up*lift-.224*up*broad,upper);
                N+=upper*(.131-.36*abs(slide+.171))*up*exp(-u*1.927);
            }
        }
    }
    if(model>=13){
        vec2 aberration=deflect(g,u,side,model);
        if(model>=17){
            float k=S(.02,.23,aRadius);
            float crossOver=step(.0,side);
            float d0=.68-.317*k;
            if(model==18)d0=.57+.214*crossOver;
            float share=mix(.567,d0,crossOver);
            vec2 et=deflect(g,u,side,14);
            vec2 alternate=mix(aberration,et,model==19?.511:.213);
            if(model==20){
                share=mix(.48,.414-.259*S(.096,.18,aRadius),crossOver);
            }
            aberration=mix(vec2(T,N),alternate,share);
        }
        T=aberration.x;
        N=aberration.y;
    }
    float split=1.-S(-.12,.0,g.s-rightEnd);
    float tips=S(.0,.14,g.s-leftEnd)*split;
    float catchup=S(.0,.18,reachR-.50-g.s/ASP.x)*S(.0,.13,.5+g.s/ASP.x-reachL);
    return (g.axis*T*curl+g.normal*N)*force*tips*mix(catchup,1.,peel)/ASP;
}

vec3 helios(Gap g){
    // Separate plate space. Preserve a conflicting horizon rather than turning
    // every element together with the foreground slice.
    vec2 look=vec2(g.s-(peakX-.5)*ASP.x,g.h);
    vec2 pt=rot(look,-(.094+.153*core));
    float d=sector==0?.621:.484;
    pt.y-=.004+.038*heatIn-.022*core;
    pt.x*=.474;pt.y*=1.189;
    vec2 pos=pt+vec2(.572,d);
    float parallax=S(.008,.392,abs(pt.y));
    pos.x+=(-.067*pt.x+.021)*parallax*lip+.019*core;
    vec3 a=texture(furnace,pos).rgb;
    float raw=lum(a);
    float light=bell(pt.y/.05)*(.27+.63*bell(pt.x/.112));
    vec3 hot=vec3(1.,.694,.299)*light*(.214+.445*raw);
    vec3 silk=a*vec3(1.17,1.047,.847);
    silk.g+=a.r*a.r*a.g*.17;
    return (silk+hot)*gainDusk;
}
