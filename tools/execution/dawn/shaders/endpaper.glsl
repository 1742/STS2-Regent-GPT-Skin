vec3 toLines(vec3 c,vec4 fg,vec2 st,float t){
    vec2 dx=vec2(1.,0.)/resolution;
    vec2 dy=vec2(0.,1.)/resolution;
    float base=lum(c);
    vec3 shape=vec3(.952,.56,.21);
    float contour=.0;
    float ring=.0;
    for(int i=0;i<8;i++){
        float a=TAU*float(i)/8.;
        vec2 xy=st+(cos(a)*dx+sin(a)*dy)*(1.71*resolution.y/1080.);
        vec4 q=texture(actress,xy);
        float d=lum(q.rgb)-lum(fg.rgb);
        contour=max(contour,max(abs(q.a-fg.a),abs(d)));
        ring=max(ring,abs(lum(texture(scene,xy).rgb)-base));
    }
    vec3 iris=vec3(.42,.20,.249);
    vec3 rose=vec3(.763,.361,.196);
    vec3 shade=mix(rose,iris,S(.76,.33,base));
    vec3 paper=vec3(1.22,1.041,.888);
    float shadow=fg.a*S(.45,.37,base)*.116;
    float line=S(.062,.287,contour)*S(1.,.71,t);
    float light=S(.016,.128,ring)*(1.-fg.a);
    vec3 sky=mix(paper,shape,.367*light);
    return mix(sky,shade,sat(shadow+.746*line));
}
vec3 outro(vec3 c,vec2 st,float f,vec4 fg){
    if(f<22.)return c;
    vec2 sun=translation+(vec2(.1768,.625)-.5)*zoom;
    vec2 p=(st-sun)*ASP;
    vec2 lens=vec2(p.x+.19*p.y,.906*p.y);
    float ink=wisps(st*vec2(67.,41.)+vec2(2.,.13*f));
    float d=length(lens)+.023*(ink-.5);
    float bleed=S(22.,36.,f);
    vec3 white=vec3(1.325,1.146,.973);
    vec3 glow=vec3(.932,.572,.162);
    float wave=2.54*pow(bleed,1.93)-d;
    float flash=S(-.56,.06,wave);
    float age=S(27.,36.,f);
    float haze=bell((wave+.181)/.487)*bleed;
    vec3 warm=c+vec3(.169,.061,.013)*haze;
    if(variant<7.5){
        float light=flash*S(23.,33.,f);
        float t=S(30.,36.,f);
        warm+=glow*.63*haze;
        return mix(warm,white,sat(light*.84+.2*t));
    }
    vec3 seal=toLines(c,fg,st,age);
    if(variant>8.5){
        vec2 b=(st-mark)*ASP;
        float starfield=(sqrt(abs(b.x)*.67)+sqrt(abs(b.y)))*.736;
        float alpha=1.54*S(25.,34.,f)-starfield;
        float broad=S(-.19,.19,alpha);
        vec3 hot=vec3(1.16,.678,.324);
        float flake=bell(alpha/.044)*.26;
        vec3 image=mix(warm,seal,broad)+hot*flake;
        return mix(image,white,S(31.,36.,f));
    }
    vec3 image=mix(warm,seal,flash);
    return mix(image,white,S(31.,36.,f));
}

// Single-light relief. Warp the pigment, leaving the silhouette stable.
// Actor, far clouds and architectural lines have different line weights.
vec3 afterimage(vec3 c,vec2 st,float f,vec4 fg){
    if(f<22.)return c;
    vec2 b=(st-mark)*ASP;
    float t=S(23.,33.,f);
    float starfield=(sqrt(abs(b.x)*.67)+sqrt(abs(b.y)))*.736;
    float aperture=1.68*t-starfield;
    float alpha=S(-.137,.161,aperture);
    float farDepth=0.;
    float local=0.;
    float ink=0.;
    float face=lum(fg.rgb);
    float under=lum(texture(scene,st).rgb);
    float width=1.26*resolution.y/1080.;
    for(int i=0;i<12;i++){
        float a=TAU*(float(i)+.21)/12.;
        vec2 q=st+vec2(cos(a),sin(a))*width/resolution;
        vec4 cel=texture(actress,q);
        ink+=abs(fg.a-cel.a);
        local+=abs(face-lum(cel.rgb));
        farDepth+=abs(under-lum(texture(scene,q).rgb));
    }
    float border=S(.36,5.7,ink);
    float strokes=S(.26,3.31,local);
    float horizon=S(.081,.476,farDepth)*(1.-fg.a);
    float u=S(27.5,35.,f);
    float rough=.087*(noise(gl_FragCoord.xy*.553)-.5);
    vec3 stock=vec3(1.015,.917,.791)+.39*rough;
    vec3 brass=vec3(.778,.374,.048);
    vec3 deep=vec3(.211,.093,.20);
    vec3 straw=vec3(1.046,.838,.457);
    float bar=st.x+.123*st.y+.046*sin(6.1*st.y);
    float gr=bell((bar-.27-1.113*u)/.131);
    float spec=bell((bar-.347-1.13*u)/.021);
    vec3 gold=mix(brass,straw,.44*gr+spec*.41)+rough;
    float dark=S(.57,.26,face)*fg.a;
    float middle=S(.834,.49,face)*fg.a;
    float artist=sat(.77*border+.69*strokes);
    vec3 air=mix(stock,gold,horizon*.29);
    vec3 emblem=mix(air,deep,.173*dark+.31*artist);
    emblem=mix(emblem,gold,artist);
    if(variant>10.5){
        vec3 purple=vec3(.24,.142,.273);
        vec3 lettering=mix(deep,purple,.77*gr);
        float patch=S(.656,.49,face)*fg.a;
        float crosshatch=S(.598,.679,cos(dot(st*resolution,vec2(.976,.737))))*.29;
        emblem=mix(air,brass,middle*.1);
        emblem=mix(emblem,lettering,sat(.79*patch+.18*dark+.52*artist+middle*crosshatch));
        emblem=mix(emblem,gold,.79*border+.74*strokes*dark);
        emblem=mix(emblem,straw,.34*spec*middle);
    }
    if(variant>11.5){
        // Invert the dark cards. A very fine gold band is the only
        // part of the old rim light allowed through the woodcut.
        float patch=S(.76,.574,face)*fg.a;
        vec3 inlay=mix(vec3(.441,.202,.18),gold,.38*gr+.41);
        emblem=mix(air,inlay,sat(.74*patch+.45*artist+.3*dark));
        emblem=mix(emblem,stock,.76*strokes*dark);
    }
    vec3 light=mix(c,emblem,alpha);
    light+=vec3(.48,.241,.057)*bell(aperture/.074)*S(23.,27.,f);
    return mix(light,vec3(1.13,1.043,.913),S(31.,36.,f));
}
