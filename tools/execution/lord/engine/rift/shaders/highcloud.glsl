// A city in free fall. The sky behind the rim has its own vanishing point and roll.
// Sunlight from behind the far layers disappears in front of the near silhouettes.
uniform int realm;
uniform sampler2D city, vapor;
uniform float air,latitude,exhaust,season,celestial;
vec3 abyssal(Gap g){
    float v=forceFrame;
    float sl=phaseTilt;
    float slant=atan(slope/ASP.x);
    float lead=S(40.,74.,v);
    float rear=S(56.,85.,v);
    float sign0=sin(sl+.2*v);
    float spin=mix(.057,.364,lead);
    float drift=.29+.17*rear;
    if(realm==1)spin=slant-.201*(1.-lead*.628);
    if(realm==2)spin=slant-.243+.241*rear;
    if(realm==3)spin=.011+.082*lead;
    if(realm==4)spin=.119+.266*rear;
    if(realm>=5)spin=.076+(.381-.019*float(realm-5))*lead-.051*rear;
    if(realm>=9)spin=.157+.286*lead-.124*rear;
    if(realm==10)spin=.083+.292*lead-.191*rear;
    if(realm==11)spin=.077+.359*lead-.033*rear;
    if(realm==12)spin=.121+.292*lead-.158*rear;
    if(realm==13)spin=.17+.218*lead-.177*rear;
    if(realm==14)spin=.095+.329*lead-.096*rear;
    vec2 q=(uv-epicenter)*ASP;
    vec2 ray=rot(q,slant-spin);
    float depth=S(.0,.276,abs(ray.y));
    float t=season;
    // Oblique projection from the lower entrance. Close clouds separate faster
    // than the world horizon; foreground velocities do not scroll the whole sky.
    float cx=.511+.064*lead+.033*rear;
    float cy=realm==1?.481:(realm==2||realm==5||realm==8)?.623:.566;
    vec2 cp=vec2(.46,1.426);
    if(realm==3)cp=vec2(.523,1.34);
    if(realm==4)cp=vec2(.61,1.34);
    if(realm>=5)cp=vec2(.59,1.246);
    if(realm==6)cp=vec2(.654,1.478);
    if(realm==7)cp=vec2(.621,1.314);
    if(realm>=5)cx=.532+.113*lead-.038*rear;
    cp*=.87+.23*lead-.108*rear;
    if(realm>=9){
        cp=vec2(.632+.137*rear,1.041+.26*lead);
        cx=.468+.081*rear;
        cy=.583;
        if(realm==10)cp=vec2(.791+.077*rear,.941+.178*lead);
        if(realm==12){
            cp=vec2(.719+.087*rear,1.064+.026*lead);
            cx=.477+.056*rear;
        }
        if(realm==13){
            cp=vec2(.938-.08*rear,1.104);
            cx=.556-.011*rear;
        }
        if(realm==14){
            cp=vec2(.729+.09*rear,1.267);
            cx=.565-.029*rear;
        }
        if(realm==11){
            cp=vec2(.74+.041*rear,1.113);
            cx=.616+.015*rear;
        }
    }
    float z=1.-.235*ray.y-.072*ray.x;
    vec2 u=cp*ray/z;
    vec2 scroll=vec2(-.029+.076*rear,.056*rear)*depth-.062*t*depth*ray;
    vec2 tc=u+scroll+vec2(cx,cy);
    // The lower sheet approaches the lens a little faster. Protect the far spires.
    float spire=S(.697,.778,tc.x)*S(.886,.807,tc.x)*S(.599,.526,tc.y);
    float motion=(1.-spire)*S(.093,.377,abs(u.y));
    tc+=motion*vec2(.007,.004)*vec2(wisps(vec2(13.4*tc.x-.31*t,tc.y*11.6)),
         wisps(vec2(9.13*tc.x+.61*t,tc.y*15.3+.57*t)));
    // Soft-landing projection inside the matte. Avoid sampling the repeated edge texels
    // under the top-right corner of the aperture as the camera passes underneath.
    vec2 spill=max(vec2(.0),abs(tc-.5)-.263);
    vec2 fixedTC=.5+sign(tc-.5)*(min(abs(tc-.5),vec2(.263))+.233*tanh(spill/.233));
    vec3 tex=texture(furnace,fixedTC).rgb;
    if(realm==6||realm==7){
        vec2 storm=vec2(.537,.622)+u*vec2(.73,.963)+scroll*.55;
        float negative=S(.673,.518,tc.x);
        float tint=realm==6?.65:.95;
        tex=mix(tex,texture(vapor,storm).rgb,tint*negative);
    }
    if(realm==5||realm==8||realm==11||realm==14){
        vec2 tower=ray*vec2(.777,1.655)*(.957+.116*lead-.19*rear)+vec2(.786,.573);
        tower.x-=.244-.116*rear;
        tower.y+=.047-.033*lead+.029*rear;
        if(realm==14)tower+=vec2(.022,.041);
        vec3 top=texture(city,tower).rgb;
        float district=S(.659,.754,tower.x)*S(.914,.858,tower.x);
        float silhouette=S(.215,.079,lum(top))*S(.314,.395,tower.y)*S(.611,.541,tower.y);
        float shroud=S(.189,.024,abs(tower.y-.384))*district;
        if(realm==8)shroud=0.;
        if(realm==14){
            shroud*=.20;
            silhouette=S(.138,.058,lum(top))*S(.327,.417,tower.y)*S(.632,.591,tower.y);
        }
        tex=mix(tex,top,(.92*silhouette+.31*shroud*(1.-silhouette))*district);
    }
    float base=lum(tex);
    vec3 soot=vec3(.016,.006,.026);
    vec3 red=vec3(.294,.016,.022);
    vec3 glow=vec3(1.34,.332,.051);
    vec3 gold=vec3(1.57,.789,.173);
    vec3 white=vec3(1.69,1.35,.75);
    float dist=abs(ray.y);
    float e=exp(-abs(ray.x)/.274);
    float shadow=sat(1.-base*3.21);
    float veil=.7+.446*heatIn;
    vec3 c=mix(soot,tex*vec3(.779,.413,.367),S(.0,.265,base));
    c=mix(c,vec3(tex.r*1.22,tex.g*1.1,tex.b*.418),.838*S(.173,.721,base));
    c+=red*pow(sat(tex.r),2.)*.57;
    c+=vec3(1.,.468,.117)*.11*tex.r*(1.-shadow);
    c*=.724+.307*S(.041,.692,base)+.172*heatIn;
    c*=.817+.183*S(.249,0.,dist);
    vec3 ember=mix(glow,gold,S(.19,.82,base));
    float sun=bell(ray.y/.061)*(.194+.829*e);
    float sword=bell(ray.y/.0029)*(.046+1.30*e);
    float distant=bell(ray.y/.029)*(.027+.544*e);
    float chip=bell((ray.x+.006)/.037)*bell(ray.y/.12);
    if(realm>=9){
       c=mix(c,tex*vec3(1.362,1.23,.831),.439+.181*S(.094,.523,base));
       distant*=.428;
       sun*=.678;
    }
    c+=ember*(sun*(.367+.234*core)+sword*.31+distant*.66+chip*.4)*(.3+.7*base);
    c+=white*(.261+core*.621)*e*(sun+distant)*S(.0,.847,base);
    c+=gold*.291*sun*S(.0,.433,base);
    c+=gold*dotstars(uv*vec2(1.7,1.)+vec2(.022,.198)*t,17.,5.)*base*.99;
    // Two faint intervening banks of cloud, with their own velocities and scale.
    float n=wisps(ray*vec2(4.,24.)+vec2(1.35+.38*t,-.79+.068*t));
    float ash=wisps(ray*vec2(3.78,11.)+vec2(-.243*t,2.318-.106*t));
    float cloud=S(.327,.614,n)*S(.066,.296,dist)*(1.-spire);
    c=mix(c,c*(.348+.41*ash)+red*.21,cloud*.78);
    c+=gold*bell((n-.422)/.033)*sun*.091*dist;
    // Dark silhouette of the suspended kingdom must survive the increase in exposure.
    float rim=1.-thickness*(1.-.57*core)*exp(-abs(g.inner)/(.0027+.013*heatIn));
    float height=S(.12,.32,base);
    if(realm>=5){
        vec2 primary=(uv-epicenter)*ASP;
        primary.x*=.92;
        float drift2=length(primary+vec2(.075,.031));
        float whiteout=.3+.593*S(.0,.39,base);
        c*=mix(vec3(1.,.881,.816),vec3(1.17,1.085,1.),sat(base));
        c+=gold*(.241*bell(drift2/.158)+.067*bell(drift2/.337))*whiteout*lead;
        c+=vec3(.371,.19,.134)*S(.0,.244,base)*S(.09,.63,length(primary))*S(.02,.53,tex.r);
    }
    c=c*gainDusk*rim*(.892+.282*height);
    return c;
}
