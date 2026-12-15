// First sun. Work on the photograph of the split at its physical scale, not
// on the flattened shot. The mirror calls the same pass at a later instant.
vec3 dawnCone(vec3 c,vec2 q,vec2 solar,float d,float inner,float h,float wall,
              float dy,float ratio,float side,float w,vec3 distant){
    float t=age;
    float x=q.x;
    float wake=S(21.,39.,t);
    if(wake<.001)return c;
    float up=S(39.,65.,t);
    float outflow=S(55.,91.,t);
    float lose=S(65.,95.,t);
    float air=S(58.,76.,t);
    float forward=depthPass>3.5?1.:.0;
    float u=inner;
    float film=S(-w,w,d);
    float edge=S(-w,w,u)*(1.-film);
    float behind=S(w,-w,u);
    float entry=bell((x-.051)/(.12+.108*up));
    float width=max(.00021,h-wall);
    float ny=dy/width;
    float shaft=S(-.154,.114,x);
    // A narrow ledge crosses over the far arch, separating two receding beams.
    float frill=wisps(vec2(x*4.11-.23*time+.137*ny,ny*1.31+.63));
    float brink=.176-.13*up+.11*cos(4.9*x+.61)-.18*x;
    brink+=.49*(frill-.5);
    float release=S(41.+18.*shaft,64.+21.*shaft,t);
    float slide=brink-.84*release-.318*lose;
    float k=ny-slide;
    float density=1.-.54*lose;
    vec3 coal=vec3(.029,.014,.096);
    vec3 malt=vec3(.412,.122,.077);
    vec3 hot=vec3(1.08,.534,.169);
    vec3 gold0=vec3(1.22,.921,.523);
    vec3 milk=vec3(1.32,1.101,.824);
    float trace=wisps(vec2(3.08*x+time*.318,.41*ny+.012*time));
    float source=bell((x-.073)/.072);
    float spring=bell((x-.077)/.29);
    float baffle=S(.054,-.172,k);
    float left=1.-S(-.048,.483,x);
    float cover=sat(.481+.67*left+.37*trace-.68*entry);
    float spot=bell((k-.17)/.363)*spring;
    float rim=bell((k+.09)/.194);
    float notch=S(.63,.19,k)*S(-.75,-.11,k);
    float end=S(.16,.954,x);
    float fall=sat(.588+.3*entry+.45*shaft+.4*up-.84*end*(1.-air));
    float foot=bell((x+.733)/(.316-.061*up));
    float path=.437-.123*ny-.08*sin(x*3.5-t*.036);
    float bright=bell((ny-path)/.27);
    float depth=pow(sat(frill+.14),2.);
    vec3 shade=mix(coal,malt,.493*depth+.48*up);
    shade+=hot*(.193+trace*.25)*sat(end+.317+rim+.23*entry);
    shade+=hot*.19*pow(frill,.72)*S(.28,.9,x);
    shade+=gold0*.14*bell((k+.156)/.041)*depth;
    float window=1.-.61*air;
    vec3 paint=mix(c,shade,baffle*cover*window);
    paint*=.823+.14*up;
    paint+=gold0*.53*spot*depth+hot*.197*rim*(.412+.61*trace);
    paint+=gold0*(.14+.14*trace)*bright*fall;
    paint=mix(coal+paint*.216,paint,fall);
    float glow=bell((ny+.406+.251*x)/.273);
    paint+=gold0*glow*shaft*.394*(1.-.45*up);
    paint*=1.-foot*(.61+.19*forward)*(1.-.26*air);
    c=mix(c,paint,behind*wake*(1.-lose)*.962);
    // Make the receding plane irregular in both scale and value. Keep the near
    // corner almost black until the first rolling shock puts it in silhouette.
    float nearSide=bell((x+.254)/.36);
    float veil=bell((ratio-.2)/.34);
    float hotEdge=bell((ratio-.91)/.087);
    float overlap=edge*wake*(1.-.74*lose);
    float plane=.28+.3*nearSide+.524*veil*left+.198*frill;
    plane*=1.-.28*spot;
    vec3 inside=coal+vec3(.114,.047,.104)*trace+.331*c;
    inside+=hot*.42*hotEdge*entry;
    c=mix(c,inside,sat(overlap*plane));
    float shut=S(-.147,-.664,x);
    float slow=S(.558,.944,x);
    float shutoff=(shut*.759+slow*.433)*(1.-.67*air)*(1.-lose);
    c=mix(c,coal+.107*c,shutoff*wake*(1.-film+.579*film*bell(d/.093)));
    float d0=max(.0,d);
    float a=bell((ny-.039)/1.85);
    float b=bell(d0/.29);
    float ring=bell((x-.102)/(.16+.221*air));
    float skin=bell((ratio-.49)/.41);
    float live=S(34.,68.,age)*S(96.,73.,age);
    float core=S(19.,51.,age)*S(83.,53.,age);
    float g0=.19+ring*.58+.28*shaft;
    float endpress=glow*.15+bright*.21;
    float dist=length(solar);
    if(forward>.5){
        vec3 base=c;
        // The shaft crosses the near face, casting a broad prismatic wash and
        // a narrow ray. Both share a vanishing point well behind the aperture.
        float horizonMask=S(horizon+.021,horizon-.094,uv.y);
        float reach=bell((x-.044)/.611);
        float fan=(.683+.307*shaft+reach*.28);
        float y0=dy/(.016+h*.5+.123*(x+.81));
        float haze=bell((y0-.187)/.586);
        float rail=bell((y0+.315)/.271);
        float beam=bell((y0-.097)/.144);
        float lock=bell((x-.031+.08*air)/.226);
        float penumbra=.43*skin+.31*veil;
        float thick=live*(.31*behind+.51*edge+.48*film)*bell(d/.189);
        c+=vec3(1.,.579,.287)*thick*(.67*reach+.26*shaft);
        float farAir=S(.077,.841,x)*(1.-.33*lose)*live;
        float light=bell((dy-.037-.026*x)/.213);
        float dust=bell((dy+.094*x)/.029);
        float sourceRay=bell((x-.02+.153*dy)/.043)*bell((dy-.012)/.173);
        vec3 shine=mix(vec3(.931,.455,.35),vec3(1.144,.899,.516),.48*air+.52*lock);
        c+=shine*farAir*(.57*light+.21*dust)*horizonMask;
        c+=gold0*sourceRay*.68*core;
        c+=milk*entry*beam*.24*core;
        c+=hot*.263*core*fan*(.72*haze+.69*rail);
        c+=hot*bell((dy+.091-.14*x)/.072)*S(.167,.921,x)*.23*core;
        c+=gold0*beam*.172*live;
        // Quiet specular arcs just above the unlit surface.
        float ink=exp(-.63*max(.0,dy));
        float dusk=film*horizonMask*(.151+.363*(1.-reach));
        c*=vec3(1.)-vec3(.58,.394,.29)*dusk*core;
        if(depthPass>4.5){
            float passing=bell((t-47.3)/8.47);
            float spill=mix(.411,.581,passing);
            spill*=1.-.431*S(49.,72.,t);
            c=mix(base,c,spill);
            float glow0=.38*entry+.61*end;
            float polar=exp(-.94*abs(x-.04))*live;
            float wind=bell((y0+.03)/.85);
            c+=vec3(1.,.648,.309)*glow0*.11*core*wind;
            float albedo=bell((d-.061)/.147);
            float relight=film*albedo*(.75*polar+.21*end);
            c+=vec3(.432,.268,.141)*relight*up*(.48+.34*trace);
            // Separate the buildings and cloud banks from the disc as the
            // upper wedge turns away. Only darken shapes behind the first lip.
            float castle=S(.312,.643,x)*behind*S(46.,86.,age);
            float causeway=S(.067,-.256,x)*behind*S(46.,74.,age);
            float central=bell((solar.y-.13)/.143)*behind*S(58.,79.,age);
            float shade0=sat(.86*causeway+.89*castle+.72*central);
            vec3 architecture=min(c,clamp((distant-.713)*vec3(1.341,1.416,1.048)
                               +vec3(.679,.588,.556),.0,1.));
            float structure=S(.897,.69,lum(distant));
            c=mix(c,architecture,.679*shade0*(.44+.43*structure)*S(.07,.227,dist));
            if(depthPass>5.5){
                float return0=S(39.,67.,t)*S(104.,87.,t);
                // Hot refraction follows the curved limb and the turning sky.
                float link=S(.1,.334,x)*S(1.31,.51,x);
                float radius= (.061+.11*air)*(.127+.91*link);
                float l=bell((d-radius)/.031)*link;
                float groove=bell((d-.015-radius)/.059)*link;
                float cool=film*bell((d-.03)/.143)*return0;
                float taper=.457+.271*cos(x*6.7+1.67*time);
                c+=vec3(.541,.218,.106)*return0*(l*.14+groove*.47)*taper;
                c*=1.-cool*vec3(.38,.34,.11);
                c+=milk*exp(-abs(d)*96.)*live*(.074+.17*depth);
            }
        }
    }
    return max(c,vec3(0.));
}
