float feather(float dist,float pix){return S(.59*pix,-.59*pix,dist);}
// Signed distance to the four long facets around the empty star.
float voidStar(vec2 p,vec2 spikes,vec2 waist){
    vec2 q=abs(p);
    vec2 r=q/spikes;
    vec2 core=waist/spikes;
    vec2 tip=r.x*core.y>r.y*core.x?vec2(spikes.x,0.):vec2(0.,spikes.y);
    vec2 unit=normalize(tip-waist);
    float d=dot(q-waist,vec2(-unit.y,unit.x));
    return d*(tip.x>0.?1.:-1.);
}
vec3 gilded(vec2 q,float g,float pix,vec3 base){
    float b=voidStar(q,vec2(32.,77.),vec2(11.,10.));
    float c=voidStar(q,vec2(23.,63.),vec2(7.,6.3));
    float v=step(0.,q.y)*step(q.x,0.)+step(q.y,0.)*step(0.,q.x);
    float hor=S(-pix,pix,abs(q.x)-abs(q.y));
    float facets=abs(hor-v);
    vec3 sun=vec3(1.09,.917,.52);
    vec3 gold=mix(vec3(.80,.49,.177),sun,facets*.71+.19)+.15*hor;
    vec3 amethyst=mix(vec3(.18,.11,.34),vec3(.428,.26,.671),facets);
    float filigree=bell((abs(q.y)-abs(q.x)*.91)/(.42+pix*.35))*S(10.,6.,length(q));
    vec3 crest=mix(gold,amethyst,feather(c,pix));
    crest=mix(crest,sun,filigree*.78);
    crest+=vec3(1.,.8,.42)*(g+.055)*exp(-abs(b+1.4)*.23);
    return mix(base,crest,feather(b,pix));
}
// In the close lens the small rear bezels need the same resolution as the main crest.
float tri(vec2 p,vec2 a,vec2 b,vec2 c){
    vec2 e=b-a,f=c-b,g=a-c;
    vec2 v=vec2(-e.y,e.x);
    float k=sign(dot(v,g));
    return k>0.?max(max(dot(p-a,normalize(v)),dot(p-b,normalize(vec2(-f.y,f.x)))),dot(p-c,normalize(vec2(-g.y,g.x)))):
      max(max(-dot(p-a,normalize(v)),-dot(p-b,normalize(vec2(-f.y,f.x)))),-dot(p-c,normalize(vec2(-g.y,g.x))));
}
float widthAt(float u){
    float r=21.-.0151*(u-272.);
    float top=21.+15.*sq(sat((282.-u)/64.));
    r=mix(r,top,S(279.,258.,u));
    r=mix(r,mix(9.,36.,sq(sat((u-163.)/55.))),S(219.,217.,u));
    return min(r,max(0.,(997.-u)*.161));
}
