// Alternate cel illumination. Distant light shifts from the lower right
// of the frame to the upper left as the camera crosses the shoulders.
vec3 cutLight(vec3 exposed,vec3 pigment,vec2 d){
    vec3 outp=exposed;
    float w=rate(9.,22.,33.,44.);
    float glare=peak(20.,31.,44.);
    float skin=S(-.036,.002,pigment.r-pigment.b)*S(.033,.084,pigment.r-pigment.g)*S(.52,.81,pigment.r);
    float pale=S(.579,.86,pigment.b)*S(.432,.747,pigment.r);
    float ink=1.-S(.112,.371,pigment.r);
    float x=d.x/max(1.,rays.y),u=sat(1.-abs(x-.29));
    float surface=bell((d.y+36.)/(115.+gate.w));
    vec2 dir=normalize(gate.xy-p+vec2(.716,.21));
    vec4 near0=texture(cel,uv+dir*vec2(2.,3.7)/unit);
    vec4 near1=texture(cel,uv+dir*vec2(7.9,15.2)/unit);
    vec4 near2=texture(cel,uv+dir*vec2(16.3,28.1)/unit);
    float rim=sat((1.-near0.a)+S(.12,.34,pigment.r-near0.r));
    float turn=sat((1.-near1.a)+S(.156,.41,pigment.r-near1.r));
    float bend=sat((1.-near2.a)+S(.193,.48,pigment.r-near2.r));
    float lift=S(167.,305.,p.y)*S(856.,620.,p.x);
    float halfTone=S(-15.,-9.,d.y+.56*gate.w+44.-.038*d.x);
    float effect=w*lift*surface*u;
    float crease=effect*(.69*rim+.44*turn+.21*bend)*(.92-.56*ink);
    outp=mix(outp,max(outp,vec3(.996,.811,.42)),crease*.64);
    outp=mix(outp,max(outp,vec3(1.,.963,.711)),sat(.90*effect*rim));
    outp+=vec3(.194,.103,.006)*halfTone*effect*(1.-.8*skin)*(.57+.35*pale);
    // Keep color around the transparent knuckles.
    outp+=vec3(.044,-.032,-.035)*skin*effect*(1.-.69*halfTone);
    // Reflected amber on the edge of the sleeve, even on dark cloth.
    outp+=vec3(.381,.221,.066)*effect*sat(.85*rim+.41*turn+.12*bend)*(1.-pale);
    if(t>=11.&&t<57.){
        vec2 axis=eyes.zw-eyes.xy;
        vec2 a=rot(p-.5*(eyes.xy+eyes.zw),-atan(axis.y,axis.x))/max(3.,length(axis));
        float head=S(1.48,.924,length(a*vec2(.977,.9)));
        float light=rate(12.,29.,36.,47.);
        float light2=peak(44.,51.,57.);
        float plane=a.y-.26*a.x-.39*max(0.,a.x-.07);
        float lit=S(-.008,.006,plane-(1.19-1.461*light-.91*light2));
        // One side of her cheek takes the gold. Keep the line on her lip
        // and the upper lashes dark even at peak light, even at 720p.
        float face=head*(.66+.34*skin);
        float lip=S(.425,.145,abs(a.x))*S(.44,.17,abs(a.y-.669));
        vec3 limit=mix(vec3(.996,.852,.852),vec3(.991,.916,.811),lit);
        float tone=face*(.34*light+.40*glare+.26*lip)*(.83+.17*lit);
        outp=mix(outp,min(outp,limit*(.56+.44*pigment.r)),tone);
        float cold=(1.-lit)*light*head;
        outp-=vec3(.088,.093,.062)*cold*skin;
        outp+=vec3(.023,.013,-.021)*light*face;
        outp=mix(outp,pigment*vec3(.999,.954,.947),.12*lip*glare);
        // The shadow from her bangs is blue on the unlit side.
        outp+=vec3(-.061,-.045,.019)*head*rate(14.,23.,32.,40.)*(1.-skin)*(1.-ink)*(1.-lit);
    }
    return outp;
}
vec3 nightLight(vec3 paint,vec3 pigment){
    float overhead=rate(61.,75.,82.,92.);
    float anticipation=rate(84.,94.,98.,105.);
    float recovery=S(106.,120.,t);
    float bend=S(60.,83.,t);
    float release=peak(98.,106.,115.);
    float pale=S(.47,.91,pigment.b)*S(.51,.881,pigment.r);
    float bare=S(-.016,.026,pigment.r-pigment.b)*S(.04,.07,pigment.r-pigment.g);
    float shadow=S(.298,.638,pigment.r)*(1.-pale);
    vec2 dir=normalize(vec2(-.55-.78*bend+1.97*release,-1.+.65*bend));
    float l=1.-texture(cel,uv+dir*vec2(1.9,2.6)/unit).a;
    float b=1.-texture(cel,uv+dir*vec2(5.2,7.1)/unit).a;
    float h=1.-texture(cel,uv+dir*vec2(14.,18.)/unit).a;
    float rim=.71*l+.25*b+.067*h;
    float turn=overhead*S(461.,38.,p.y+.172*(p.x-485.));
    float support=S(44.,68.,t);
    paint+=vec3(.038,.046,.14)*(.61*support+turn+.46*recovery)*rim;
    paint=mix(paint,paint*vec3(.845,.826,.958),support*(.23+.46*shadow+.13*anticipation));
    paint+=vec3(.068,.092,.124)*turn*(.25+.78*pale);
    float dark=support*(.057+.157*anticipation+.027*recovery);
    float ore=S(.14,.49,pigment.r-pigment.b)+S(.077,.22,pigment.r-pigment.g)*pale;
    paint+=vec3(.059,.046,.021)*sat(ore)*rate(86.,93.,106.,113.);
    paint*=1.-dark*(1.-.65*pale)*(.53+uv.y*.48);
    // A cold stroke on the facets as they first pass above her head.
    float p0=p.y+.43*p.x;
    float mirror=bell((p0-(390.+19.*(t-59.)))/52.)*rate(56.,60.,63.,67.);
    paint+=mirror*vec3(.086,.12,.22)*pale*(1.-bare)*S(602.,357.,p.x);
    // A single silver edge in the moving contour. Never over the black slit.
    float position=sat((t-96.)/13.);
    float reflect=bell((p.x-(-70.+1060.*position))/175.)*bell((p.y-200.)/96.);
    float sweep=reflect*(.14+.86*release)*rate(94.,99.,108.,114.);
    paint+=vec3(.132,.181,.242)*sweep*(.83*rim+.56*pale+.11);
    return paint;
}
