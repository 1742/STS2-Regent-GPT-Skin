// The two mouths of the rift have different stations, guides and arrivals.
// Positions are measured in screen heights, looking down at the long axis.
uniform float slashTime, aRadius, bRadius, reach, riftLift, slope, centerY, leftEnd, rightEnd;
uniform float distantLeft, distantRight, shiftB, nick, peel, peakX;
uniform float weight, curl, nightStrength, lip, gainDusk;
uniform int bend, sector;
uniform sampler2D furnace;

struct Gap {
    vec2 axis;
    vec2 normal;
    float s;
    float h;
    float lower;
    float upper;
    float dark;
    float inner;
    float ramp;
};

vec2 accessTop(float station,float height,float normalized){
    float tall=sat(normalized);
    float ellipse=sqrt(max(0.,4.*tall*(1.-tall)));
    // An oblique vanishing point: a spear of negative space at the left.
    float perspective=mix(.36,1.26,S(-.062,.72,tall));
    float shape=mix(1.,perspective*ellipse,peel);
    float a=shape*height;
    return vec2(a*(1.17-.34*tall),a*(.55+.53*tall));
}
Gap gap(vec2 pos){
    float ang=atan(-slope/ASP.x);
    vec2 axis=vec2(cos(ang),sin(ang));
    vec2 normal=vec2(-axis.y,axis.x);
    vec2 q=(pos-vec2(.5,centerY))*ASP;
    float s=dot(q,axis),v=dot(q,normal);
    float au=(s-leftEnd)/(rightEnd-leftEnd);
    vec2 gauge=accessTop(s,aRadius,au);
    float x=sat(au);
    float body=x*(1.-x)*4.;
    float spine=riftLift*body*(.39-x)*.52;
    float top=spine-gauge.x;
    float bot=spine+gauge.y;
    float d1=max(v-bot,top-v);
    float endA=max(leftEnd-s,s-rightEnd);
    float gate=(pos.x-reach)*ASP.x;
    float A=max(d1,max(gate,endA));
    float bu=(s-distantLeft)/max(.001,distantRight-distantLeft);
    float y=sat(bu);
    float bow=sqrt(max(0.,4.*y*(1.-y)));
    float ht=bow*bRadius;
    float down=shiftB*(.83-.27*cos(3.23*y))+.014*peel*body*(.5-y);
    float bt=down-ht*(1.15-.132*sin(4.9*y));
    float bb=down+ht*(.68+.51*sin(3.34*y-.28));
    float bd=max(bt-v,v-bb);
    float B=max(bd,max(distantLeft-s,s-distantRight));
    B=mix(B,A-.015,nick);
    return Gap(axis,normal,s,v,bot,top,A,max(B,A),body);
}

vec2 lensField(Gap g){
    float d=max(0.,g.dark);
    float side=2.*S(-.001,.001,g.h-(g.upper+g.lower)*.5)-1.;
    float strength=weight*(.46+.54*g.ramp);
    float radius=.06+lip*.121;
    float u=d/radius;
    float v=exp(-u*1.61);
    float normal=0.,tangent=0.;
    if(bend==1){
        normal=-side*.171*v;
        tangent=.061*side*v;
    }else if(bend==2){
        normal=side*.142*v;
        tangent=-(.082+.052*side)*v;
    }else if(bend==3){
        normal=-side*(.081*exp(-u*1.85)-.028*bell((u-.51)/.39));
        tangent=(.147*side+.05)*(.82*exp(-u*3.1)-.44*bell((u-.455)/.275));
    }else if(bend==4){
        float trough=bell((g.s-.535)/.237);
        float throat=bell((g.s+.119)/.315);
        normal=side*(-.099*v+.043*bell((u-.42)/.26))*mix(.71,1.2,throat);
        tangent=.246*(.4+.7*trough+.76*throat)*(.69*exp(-u*3.84)-.26*bell((u-.416)/.25))*(side>0.?1.:-.61);
    }
    return (g.axis*tangent*curl+g.normal*normal)*strength/ASP;
}
vec3 dusk(Gap g){
    vec2 look=vec2(g.s-(peakX-.5)*ASP.x,g.h);
    vec2 pt=rot(look,-.123);
    float d=sector==0?.621:.484;
    pt.y-=.01+.036*peel;
    pt.x*=.464;pt.y*=.974;
    vec2 q=pt+vec2(.568,d);
    q.x-=sign(pt.x)*.057*S(.017,.39,abs(pt.y))*lip;
    vec3 world=texture(furnace,q).rgb;
    float raw=lum(world);
    float light=bell(pt.y/.048)*(.383+.5*bell(pt.x/.116));
    return world*vec3(1.031,1.047,1.026)*gainDusk+vec3(1.,.67,.19)*light*(.19+.57*raw);
}
