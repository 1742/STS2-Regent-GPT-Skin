// The gate casts through a living layer of air. Project the lanes from the sun,
// and keep the sky's black bevel legible past the first blush of reflected light.
vec3 solstice(vec3 paint,vec2 q,vec2 solar,float d,float inner,float side,
              float high,float wall,float fraction,float w,float gold,float scope){
    float start=S(20.,52.,age);
    float gild=S(39.,75.,age);
    float power=S(58.,92.,age);
    float closing=S(88.,103.,age);
    float b=S(-.001,.012,d);
    float border=S(w,-w,d)*S(-w,w,inner);
    float space=high/max(.002,wall);
    float amber=gold*S(1.,1.61,space);
    vec3 night=vec3(.042,.023,.124);
    vec3 flame=vec3(1.13,.629,.287);
    vec3 daybreak=vec3(1.32,1.1,.638);
    vec3 sky=paint;
    float x=q.x;
    float water=S(.774,.653,uv.y);
    float r=length(solar);
    float inv=1./max(.007,r);
    vec2 n=solar*inv;
    float gate=.69+.224*cos(x*7.+side);
    float wave=noise(vec2(9.*x+1.7*side,6.81*side+.047*age));
    // The plane turning towards the viewer and its deep blue underside.
    float shade=border*start*S(.86,.2,fraction);
    sky=mix(sky,night+paint*vec3(.173,.201,.37),shade*(.54+.236*wave));
    sky*=1.-.16*amber*b*bell(d/.09);
    sky+=vec3(.6,.655,1.)*amber*bell((d-.00123)/(.00045+.45*w))*(.22+.76*wave);
    float lens=wall*(.33+.21*gate+.07*wave)+d;
    float hot=bell(lens/(.00031+.681*w));
    float finger=bell((lens+.0076*start)/(.00033+.48*w));
    sky+=border*amber*(flame*(.236*hot+.155*finger)+daybreak*.13*bell(inner/.014));
    // At the near lip the turning stars catch the fire before the whole sky does.
    float tails=bell(d/.053)*b;
    float arc=S(.155,.763,lum(paint)-.3*start);
    sky+=tails*arc*vec3(.43,.23,.018)*(.63+.55*wave)*amber;
    // A soft penumbra. The three brightest rays stay just above the dark water.
    vec2 g=rot(n,.063*gild+.077*power);
    float cone=noise(g*vec2(11.,8.)+vec2(-.24,.41)*time);
    float narrow=noise(g*vec2(36.,52.)+vec2(.381,.51)*time);
    float edge=noise(g*vec2(79.,81.)-vec2(.331,.29)*time);
    float dazzle=.12*pow(cone,2.)+.35*pow(narrow,4.)+.142*pow(edge,4.);
    float direction=g.y*(g.x<0.?-1.:1.);
    float card=.065-.186*power;
    float lane=pow(max(.0,1.-abs(direction-card+.23)*7.3),.48);
    float run=bell((direction-card+.072)/.072)+.36*lane;
    float piano=.2*bell((direction+.218)/.018)+.29*bell((direction-.34*side)/.516);
    float soft=.74*bell((direction+.051)/.27)+.81*run+.38*piano;
    float medium=(1.-.23*gild)*power+.59*gild;
    float span=S(.043,.322,r)*S(1.13,.553,r);
    float beam=medium*(soft*(.39+1.16*dazzle)+.67*dazzle+.284*piano);
    float air=span*water*scope*(.71+.24*gate)*(.81+.26*gild);
    float duskV=1.-.83*S(-.016,-.037,d);
    sky*=1.-vec3(.09,.14,.176)*(S(.06,.247,r)*b*beam*air);
    sky+=flame*beam*air*duskV*(1.-.72*closing);
    sky+=daybreak*.26*medium*bell(solar.y/.013)*S(.69,.157,r)*b;
    sky+=flame*(.06+.19*dazzle)*gild*bell(d/.097)*water;
    return sky;
}
