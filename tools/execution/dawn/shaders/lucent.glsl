float etherLine(float x,float ratio,float level,float mass,float edge){
    float d=ratio-level;
    float crack=bell((edge-.2)/.023);
    return bell((d-.18)/.053)*(.1+mass)+crack*bell((d-.21)/.22)+.32*bell(d/.019);
}
// A second, slower aperture on a separate plane behind the lip of the sky.
// s is distance in the cut, n is the camera-facing tangent. Both stay in
// the original star chart coordinates as the camera leaves her shoulder.
float splinters(float u,float id){
    float cell=floor(u);
    float t=fract(u);
    float noise0=hash(vec2(cell,id));
    float noise1=hash(vec2(cell+1.,id));
    return mix(noise0,noise1,t);
}
vec3 lenticular(vec3 src,vec2 screen,vec2 q,vec2 solar,float axis,float d,float inner,
                 float high,float wall,float ratio,float w,float gold,vec3 cloud){
    float side=axis;
    float x=q.x;
    float y=q.y;
    float interior=S(w,-w,inner);
    float material=S(w,-w,d)-interior;
    float t=S(19.,39.,age);
    float u=S(36.,63.,age);
    float v=S(61.,89.,age);
    float after=S(93.,102.,age);
    if(t<.001)return src;
    float width=max(.0011,high-wall);
    float farSide=1.-S(-.0035,.0025,y);
    vec2 sun=rot(solar,slope-turn)/zoom;
    float r=length(solar);
    vec3 midnight=vec3(.023,.013,.086);
    vec3 violet=vec3(.126,.072,.215);
    vec3 garnet=vec3(.443,.127,.172);
    vec3 amber=vec3(1.13,.556,.124);
    vec3 rye=vec3(1.08,.784,.286);
    vec3 linen=vec3(1.23,1.082,.742);
    vec3 col=src;
    float facing=.5+.5*side;
    float e=bell((x-.24)/.443);
    float shine=bell((x-.12)/.243);
    float delay=S(.294,1.18,x)*S(73.,43.,age);
    float slip=(.55+.41*sin(4.94*x+.93*t+.063*age));
    float weather=.47+.53*noise(vec2(5.32*x-.13*time,side));
    float prism=t*(.48+.44*weather+.123*e);
    // A receding strip of deep amethyst at the rim, seen against its amber inner face.
    float a=x-.55*(d+.011*side)*side-.046*side*u;
    float edge=fract(12.6*a+side*.24);
    float mass=splinters(12.6*a+side*.24,191.+side*36.);
    float shells=splinters(4.81*a+.3*side,69.+side*27.);
    float bankside=.29+.163*shells+.079*mass-.07*side;
    float blemish=.32+.14*mass;
    float seam=S(.02,-.026,ratio-bankside)*material;
    float sky=1.-S(w,-w,d);
    vec3 stone=midnight*.79+src*vec3(.143,.113,.176);
    float cold=bell((ratio-bankside+.049)/.013);
    stone+=vec3(.42,.49,1.)*(.19+.27*slip)*cold*mass;
    float broken=bell((ratio-bankside+.018)/.023);
    stone+=rye*broken*.313*(.55+mass);
    col=mix(col,stone,seam*prism*.98);
    float lead=exp(-max(d,.0)*19.);
    float night=sky*(.487*bell((d-.053)/.081)+.14*lead);
    col*=1.-night*u*(1.-.47*after)*vec3(.81,.632,.37);
    float nightShade=S(22.,47.,age)*(.84-.72*v);
    col*=1.-sky*vec3(.344,.254,.141)*nightShade*(.53+.47*exp(-max(d,.0)*1.94));
    float dark=material*S(.03,.2,ratio)*S(.91,.71,ratio);
    col=mix(col,vec3(.062,.022,.104)+garnet*(.46+.53*mass)*gold,prism*dark*.578);
    col+=material*rye*.258*etherLine(x,ratio,bankside,mass,edge)*t*gold;
    if(interior>.0){
        // The slit at the far end of the vault has its own shear and delay. Here
        // the wedge of occlusion still moves as the near side rolls past camera.
        float plane=.041+.027*sin(x*8.7-.041*age+side*1.6)+.031*(1.-weather);
        float perspective=.73+.59*abs(x-.11)+.091*side;
        float jaw=plane*(.68+.32*u)+.023*side-.025*shine+.007*sin(side*2.+x*6.3);
        jaw+=.027*delay+.009*mass;
        jaw*=perspective;
        float gate=S(26.+4.*side+4.*x,62.+14.*side+6.*x,age);
        float lip=min(width*(.815-.54*gate),max(.0005,jaw*(1.-.89*v)))*S(17.,38.,age);
        float across=-inner-lip;
        float trans=S(.0,.857,(-inner)/max(lip,.001));
        float shade=S(-.007,.006,-across);
        float grain=wisps(vec2((x+.17*inner)*7.77-.17*time,inner*37.2+.23*time));
        float bright=S(18.+5.*abs(x),32.+26.*abs(x),age);
        float narrow=bell((sun.y+.039-.094*v)/.067);
        float core=bell((sun.y-.031+.041*x)/.03);
        float glimpse=S(.027,.007,r)*S(62.,77.,age);
        float wallMix=clamp(.29*shells+.41*grain+.52*gate-.245*delay,.0,1.);
        float highlight=.104+.359*weather+.074*sin(x*7.8+time);
        vec3 banks=mix(violet*.51,garnet*(.63+.57*wallMix),trans*.62);
        banks=mix(banks,amber,bright*(.26*wallMix+.365*trans+.25*shine));
        banks+=rye*highlight*pow(trans,4.)*(.62+.52*grain);
        banks+=rye*.63*bell(across/(.0019+w))*bright*(.43+.68*slip);
        banks+=amber*.29*bell((across+.012)/.0023)*bright*grain;
        float upper=S(.023,-.016,q.y-.064);
        vec3 farPaint=cloud;
        // Keep the colour of the distant sun's disk different from its sky.
        float heaven=S(.04,.18,solar.y);
        float west=S(.112,.481,x-.134*solar.y);
        float heavenLit=S(.0,.084,r);
        float redEdge=west*(.8-.64*v)*heavenLit;
        vec3 farPitch=mix(vec3(1.07,.893,.614),vec3(.956,.39,.271),redEdge);
        vec3 relief=(farPaint-.71)*vec3(1.21,1.18,1.061)+vec3(.591,.507,.443);
        vec3 low=mix(farPaint,relief,.81)*farPitch;
        float lit=.12+.051*bell(r/.13)+.085*upper;
        low+=amber*lit*bright;
        low+=linen*.173*narrow*(1.-.669*heaven);
        float coast=.413+.587*S(44.,76.,age);
        vec3 sunSky=mix(low,src,coast*.46+.25*after);
        float dull=bell((x-.817)/.243)*(.41+.47*grain)*(1.-v);
        vec3 under=mix(amber*.461+garnet*.283,rye*(.928+.221*slip),.493*e+.24*grain);
        under+=linen*(.61*shine*bright+.174*core+.13*slip);
        under*=1.-.58*dull;
        vec3 coreCol=mix(under,sunSky,S(42.,71.,age)*(1.-.32*delay));
        vec3 depth=mix(coreCol,banks,shade*(.93-.4*v));
        depth+=linen*glimpse*.68+amber*grain*bell(across/.002)*bright;
        float depthMix=depthPass<1.5?.84:.953;
        float draw=S(22.,41.,age)*(.997-.57*v)*(1.-.67*after);
        col=mix(col,depth,interior*draw*depthMix);
        // A sliver of sky painted on the oblique fracture, disappearing into air.
        float slope0=.2+.13*sin(side*1.6+.042*age);
        float step0=fract((x*.51+side*inner)*11.3+time*.16);
        float silk=bell((step0-.47)/.054)*bell((across+.004)/.039)*.18;
        col+=rye*(.3+.7*slip)*silk*u*(1.-v)*interior;
    }
    if(depthPass>1.5){
        // Wind-scoured cirrus glides on the golden side of the split.
        float l=age*.0067;
        float mist=S(.006,.015,-inner);
        vec2 b=vec2(x+.54*y,13.3*y+.11*sin(12.*x+.3*age));
        float g=wisps(b*vec2(5.,2.7)+vec2(2.31*l,-l*.31));
        float taper=S(.35,.69,g);
        float movement=S(28.,56.,age)*S(91.,63.,age);
        float clouds=mist*movement*(.72+.28*side);
        vec3 smoke=mix(garnet*.642,vec3(.915,.426,.17),taper);
        float cloudEdge=bell((g-.623)/.031)*taper;
        float cover=clouds*S(.47,.64,g)*S(.046,.244,r);
        col=mix(col,smoke,.527*cover);
        col+=linen*.359*cloudEdge*clouds;
        float cross0=bell((g-.513)/.051);
        col+=linen*.12*clouds*cross0;
    }
    return col;
}
