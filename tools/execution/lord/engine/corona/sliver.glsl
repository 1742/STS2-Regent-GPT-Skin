// Near and far boundaries are measured perpendicular to the cut, in screen heights.
// Project two circular arcs onto a common chord. Finite tangents at both ends.
float segment(float u,float b,float radius){
    float z=2.*u-1.;
    return b*(1.-z*z)*(radius+sqrt(radius*radius-1.))/
        (sqrt(max(0.,radius*radius-z*z))+sqrt(radius*radius-1.));
}
float nearFront(float r){
    float lead=mix(.44,.254,S(190.,229.,r))*(1.-S(244.,270.,r));
    return mix(.046,leftEnd+lead,S(177.,211.,r));
}
vec3 recess(Gap m){
    float t=realShot;
    float d=max(0.,nearFront(t)-m.s);
    float wedge=max(.002,m.lower-m.upper);
    float y=(m.h-.5*(m.lower+m.upper))/wedge;
    float light=exp(-d/.138)*(.39+.61*bell(y/.38));
    float roll=S(201.,248.,t)*S(271.,259.,t);
    return vec3(.37,.167,.056)*light*roll;
}
Gap sheets(vec2 pos){
    float ang=atan(-slope/ASP.x);
    vec2 axis=vec2(cos(ang),sin(ang)),normal=vec2(-axis.y,axis.x);
    vec2 q=(pos-vec2(.5,centerY))*ASP;
    float s=dot(q,axis),v=dot(q,normal);
    float u=sat((s-leftEnd)/(rightEnd-leftEnd));
    float r=realShot;
    float bow=S(180.,206.,r);
    float tall=mix(.83,.76,S(229.,255.,r))*aRadius;
    float top=-mix(aRadius,segment(u,1.05*tall,1.84),bow);
    float bot= mix(aRadius,segment(u,.82*tall,1.54),bow);
    float gate=max((pos.x-reachR)*ASP.x,(reachL-pos.x)*ASP.x);
    float black=max(max(top-v,v-bot),max(gate,max(leftEnd-s,s-rightEnd)));
    // At the first flash light runs rapidly to the right. Most of the remaining
    // depth is the distance from the lower left cusp to the rounded front.
    float start=nearFront(r);
    float end=mix(.049,rightEnd,S(177.,196.,r));
    float thickness=.045*(1.-S(214.,258.,r))+.31*(1.-S(177.,192.,r));
    float dist=max(0.,min(s-start,end-s));
    float rounded=sqrt(dist/(dist+.009+.01*S(210.,245.,r)));
    float gap=mix(rounded,1.,S(255.,270.,r))*(1.-thickness);
    float mid=(top+bot)*.5;
    float inner=max(abs(v-mid)-.5*(bot-top)*gap,max(start-s,s-end));
    return Gap(axis,normal,s,v,bot,top,black,max(inner,black),sin(PI*u));
}
