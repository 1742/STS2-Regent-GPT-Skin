// Three planes in the nape and shoulder. Use visibility towards the slit to find
// the lifted side of the locks, including the hollow between two silver ribbons.
vec3 combLight(vec3 col, vec3 ink, vec2 pos, float l, vec2 toSun, float word, float blade0){
    float approach=S(52.,54.,f)*S(94.,79.,f);
    float fall=S(54.,69.,f);
    float crown=pos.x+.089-.088*S(53.,69.,f);
    float cool=bell((pos.y+.242)/.29);
    float neck=bell(crown/.146)*cool;
    float hair=S(.637,.824,l)*S(-.047,-.17,pos.y);
    float linen=S(.632,.865,l)*(1.-hair);
    float facing=S(-.163,.106,crown);
    float peak=bell((f-63.)/6.8);
    float opacity=1.;
    float lower=0.;
    float fins=0.;
    float shade=0.;
    for(int i=0;i<10;i++){
        float j=(float(i)+.5)*.1;
        float d=.002+.119*j*j;
        vec2 dir=rot(toSun,mix(-.379,.51,fract(j*6.67)));
        vec4 hit=texture(figure,uv+size*dir*d/ASP);
        vec4 upper=texture(figure,uv+size*vec2(-.24,-1.)*d/ASP);
        float thickness=hit.a*S(l-.169,l+.047,lum(hit.rgb));
        opacity-=.10*hit.a;
        lower+=.1*(1.-upper.a);
        shade+=.1*(1.-thickness)*hit.a;
        fins+=.1*S(.119,.232,l-lum(upper.rgb))*upper.a*(1.-j);
    }
    float fan=S(.0,.54,opacity);
    float edges=S(.152,.74,lower);
    float paths=S(.168,.62,shade);
    float hook=S(.187,.433,fins);
    float plane=S(.67,.872,l);
    float strand=S(.008,.058,ink.b-ink.g);
    float light=S(-.48,.147,crown)*(.185+.431*fan)+.162*edges;
    vec3 blue=vec3(.428,.445,.997);
    vec3 soft=vec3(1.103,.589,.245);
    vec3 gold=vec3(1.,.768,.443);
    vec3 frost=vec3(.185,.17,.403);
    vec3 newcolor=col*mix(vec3(.912,.9,1.089),vec3(.954,.969,1.049),plane);
    newcolor+=cool*frost*.068;
    newcolor+=blue*hair*(.112*(1.-facing)+.108*strand);
    newcolor+=gold*hair*(.244*light+.31*fan+.13*neck+.11*paths+.04*hook);
    newcolor+=soft*linen*(.114*light+.124*paths+.15*fan);
    if(word>105.5){
        // Light travels back from the crystal in the same direction as the blowing hair.
        float trace=S(51.,73.,f);
        float x=crown+.448*trace-.138;
        float y=pos.y+.227;
        float mark=x+.32*y+.79*y*y-.102*(l-.736)+.022*(fan-.7*edges);
        float arrow=S(.016,-.018,abs(mark)-.059);
        float two=bell((mark+.081)/.0067)*S(-.23,-.058,y);
        float highlight=(arrow+.124*two)*S(.643,.787,l);
        float tremble=.194*bell(mark/.092)+.47*highlight+.09*bell((mark-.083)/.015);
        vec3 echo=gold*(.66+.48*paths)*tremble;
        newcolor+=echo*hair*peak;
        newcolor+=gold*.218*edges*hair*S(-.29,-.067,crown);
        newcolor+=vec3(.281,.261,.647)*linen*bell((pos.x+.314)/.252)*.219;
        newcolor+=gold*linen*(.193*paths+.207*fan);
    }
    if(word>=107.){
        // Protect the dark bands of the horns and the knot on the shawl.
        float curtain=S(-.354,-.264,pos.y);
        float wedge=S(-.031,-.17,pos.y-.036*crown);
        float seam=S(.31,.62,abs(crown));
        float sector=S(.31,.185,abs(crown));
        float away=S(.48,.19,l);
        float back=bell((pos.y+.248)/.129);
        float whiter=bell((pos.y+.215)/.096)*sector;
        float pulse=word==107.?.43:word==109.?.905:.676;
        float screen=pulse*(.395+.605*curtain)*(.38+.62*wedge)*(1.-.61*away);
        screen*=1.-.38*fan;
        float time0=(.647+.353*S(53.,64.,f))*S(96.,78.,f);
        newcolor=mix(col,newcolor,time0*screen);
        float amount=(.173+.095*back)*time0*plane*wedge;
        vec3 dusk=col*vec3(.794,.858,1.185)+vec3(.033,.041,.123);
        newcolor=mix(newcolor,dusk,amount*(1.-.75*facing));
        float upper=S(.638,.807,l);
        float spring=S(-.43,-.31,pos.y);
        newcolor+=peak*whiter*gold*spring*(.021+.032*upper);
        if(word>107.5)newcolor+=linen*S(.78,.97,l)*time0*vec3(.027,.028,.051);
        approach=1.;
    }
    return mix(col,newcolor,approach*(1.-blade0));
}
