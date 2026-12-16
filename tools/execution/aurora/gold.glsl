uniform vec4 eyes, cleave, jewel, edges;
uniform float beat;
const vec3 amber=vec3(1.,.674,.182);
const vec3 champagne=vec3(1.,.923,.634);
const vec3 ruby=vec3(1.,.39,.092);
const vec3 milk=vec3(1.,.999,.979);

float peak(float a,float b,float c){
    return max(0.,S(a,b,t)-S(b,c,t));
}
float star4(vec2 q,float s,float aspect,float taper){
    vec2 v=abs(q/vec2(aspect,1.));
    return S(s+aa,s-aa,max(v.x,v.y)+taper*min(v.x,v.y));
}
void aurora(vec2 q,float size,float angle,float strength){
    if(size<=.02||strength<.01)return;
    vec2 a=rot(q,angle);
    float d=length(a);
    float ray=wedge(a,3.6*size,1.17,0.)+wedge(a.yx,1.55*size,.75,0.);
    add(vec3(1.,.62,.154),(.29*bell(d/(size*1.55))+.89*bell(d/(size*.62)))*strength);
    show(flax,strength*ray*.89);
    show(amber,star4(a,size*1.21,.68,4.9)*strength);
    show(milk,star4(a,size,.74,3.51)*strength);
}
// Eye-space is locked to the gaze as the head banks. Bounce beneath the
// lower lid is separate from the travelling glint and from the iris pigment.
vec3 lamps(vec3 paint,vec3 raw){
    if((t<13.||t>61.)||t==57.||t==58.)return paint;
    vec2 v=eyes.zw-eyes.xy;
    float f=length(v);
    vec2 mid=.5*(eyes.xy+eyes.zw);
    vec2 a=rot(p-mid,-atan(v.y,v.x))/f;
    float core=bell(a.x/1.10)*bell(a.y/1.42);
    if(core<.005)return paint;
    float skin=S(.01,.085,raw.r-raw.g)*S(.7,.95,raw.r)*S(-.044,.02,raw.r-raw.b);
    float lash=1.-S(.15,.391,raw.g);
    float action=rate(12.,26.,36.,54.);
    float kick=peak(23.,31.,42.);
    float focus=.68*action+.29*kick+.32*peak(41.,53.,57.);
    float bank=.47*rate(11.,16.,31.,37.)-.16*rate(37.,46.,52.,56.);
    float depth=a.y-a.x*bank;
    float wave=S(16.,30.,t)-S(33.,45.,t);
    float horizon=.816-.96*wave-.22*peak(42.,52.,57.);
    float cheek=S(.006,-.006,horizon-depth+.34*max(a.x+.14,0.));
    float reflection=focus*(.126+.435*cheek+.21*bell((depth-horizon)*5.));
    // Cel shadows keep the unlit side visibly violet.
    vec3 cool=vec3(.39,.339,.618);
    vec3 warm=vec3(.991,.814,.562);
    vec3 bounce=mix(cool,warm,reflection);
    vec3 res=paint*(1.-.089*focus*core);
    res=mix(res,max(res,champagne),core*reflection*.51*skin);
    res+=(bounce-vec3(.27,.32,.51))*core*focus*(.086+.10*cheek);
    float flash=peak(16.,24.,32.)+.88*peak(29.,34.,44.)+.84*peak(43.,53.,58.);
    vec2 iris=a-vec2(a.x<0.?-.50:.50,0.);
    if(length(iris)<.26){
        float inside=S(.159,.129,length(iris*vec2(1.,1.12)))*S(.047,.129,raw.b-raw.g)*S(.08,.29,raw.g);
        float slide=rate(23.,34.,44.,51.)*.042+S(44.,56.,t)*.17-.092;
        float y=iris.y-.058+iris.x*iris.x*1.53+iris.x*.06;
        float arc=S(.02,.006,abs(y))*.45;
        float eye=bell(length((iris-vec2(slide,.031))*vec2(21.,34.)));
        float hit=star4((iris-vec2(slide,.032))*f,3.68,1.34,2.71);
        float streak=bell(y*20.)*.17;
        res=mix(res,vec3(1.,.785,.336),inside*flash*sat(arc+streak+eye));
        res=mix(res,milk,hit*flash*inside);
        res=mix(res,raw,.27*lash);
    }
    return res;
}
vec3 reflected(vec2 d){
    vec3 baseColor=base.rgb/max(.001,base.a);
    vec3 paint=screenSource();
    float lit=rate(5.,21.,48.,64.);
    float hand=rate(9.,22.,32.,39.)*S(712.,320.,p.x)*S(164.,318.,p.y);
    float skin=S(.02,.075,baseColor.r-baseColor.g)*S(.43,.91,baseColor.r)*S(-.071,.029,baseColor.r-baseColor.b);
    float spread=sat(1.21-abs(d.x)/max(1.,d.x>0.?rays.y:rays.x));
    float hot=rays.w*sat(.49*bell(length(d*vec2(.73,1.))/320.)+
             .44*spread*bell(d.y/(166.+gate.w)));
    vec2 aim=normalize(gate.xy-p+.0001);
    vec4 edge0=texture(cel,uv+(aim*vec2(1.34,2.63))/unit);
    vec4 edge1=texture(cel,uv+(aim*vec2(5.,9.))/unit);
    vec4 edge2=texture(cel,uv+(aim*vec2(9.,16.))/unit);
    float line=max(1.-edge0.a,S(.12,.38,baseColor.r-edge0.r));
    float rim=max(1.-edge1.a,S(.18,.46,baseColor.r-edge1.r));
    float slope=(1.-edge2.a)*.43+S(.056,.3,baseColor.r-edge2.r)*.25;
    float gold=sat(.67*hot+hand*.28);
    // Keep the red-violet half tone on her knuckles and in the cuff.
    paint*=1.-lit*.093;
    paint=mix(paint,paint*vec3(1.10,.92,.875),skin*hand);
    paint+=hot*vec3(.245,.121,-.035)*(.9-.28*skin);
    paint=mix(paint,max(paint,vec3(1.,.746,.335)),(.71*rim+.45*slope)*gold);
    paint=mix(paint,max(paint,vec3(1.,.965,.741)),(.87*line+.23*rim)*sat(hot*1.78+.15*hand));
    paint+=vec3(.091,.051,.024)*bell(d.y/144.)*spread*hot;
    return lamps(paint,baseColor);
}
// The luminous plane. The underside is deliberately broad. The aperture
// passes first behind the hand and then in front of the first two joints.
void spill(vec2 d){
    if(t<=5.||t>52.)return;
    float progress=rate(8.,15.,34.,47.);
    float u=d.x/(d.x>0.?max(1.,rays.y):max(1.,rays.x));
    float f=abs(u);
    float h=gate.w*(1.+.69*rate(12.,23.,31.,35.));
    float a=h*(1.-f);
    float spread=length(d*vec2(.52,1.));
    float rise=rate(9.,22.,31.,41.);
    float ripple=bell((d.y-12.)/(41.+h))*bell(f*1.26);
    float m=bell(spread/(50.+h*1.52));
    add(vec3(1.,.5,.17),(.69*m+.237*ripple)*progress);
    add(vec3(.985,.264,.038),.31*bell(spread/(177.+h))*rise);
    float z=d.y+.173*h*u;
    if(f<1.06){
        float taper=S(1.03,.97,f);
        float bank=S(-a-3.-aa,-a-3.+aa,z)*S(1.33*a+aa,1.33*a-aa,z);
        show(amber,bank*progress*taper);
        show(flax,span(-a*.85,a*1.19,z)*taper*progress);
        show(ivory,span(-a*.73,a*.99,z)*taper*progress);
        show(champagne,beam(z+a*1.115,.95)*taper*progress);
        show(milk,beam(z,1.05)*rate(7.,11.,38.,50.)*taper);
    }
    // Two secondary edges bound the far bank, with their own vanishing points.
    float angle=.33*rate(12.,29.,31.,42.);
    float len=max(5.,rays.y*.78);
    vec2 foil=d+vec2(37.,h*.68);
    float r1=wedge(foil,len,h*.16,len*angle*.46);
    float r2=wedge(foil+vec2(150.,h*.28),len*.61,1.4,.18*h);
    show(amber,r1*rise*.84);
    show(champagne,r2*rise);
    aurora(d,rays.z,-.21-gate.z*.43,rate(5.,8.,13.,22.));
}
void immersion(vec2 d){
    if(t<10.||t>=40.)return;
    float gain=variant>=4?rate(10.,14.8,34.,38.):rate(12.,18.,34.,38.);
    float x=d.x/max(1.,d.x>0.?rays.y:rays.x);
    float front=S(-.97,-.72,x)*S(.852,.439,x);
    float h=gate.w*(1.+.69*rate(12.,23.,31.,35.))*(1.-abs(x));
    if(variant>=4)h*=1.+.44*peak(11.,15.,19.);
    float depth=d.y+.15*h+gate.w*.048*sin(t*.51+x*4.);
    float sub=rate(14.,21.,30.,32.);
    float halfplane=S(-.57,.57,depth)*S(h*1.94,h*1.41,depth);
    float bed=span(-h*.07,h*1.21,depth);
    float appear=S(-1.,-.85,x)*S(.822,.66,x);
    float open=variant>=4?rate(11.,14.8,30.,34.):rate(12.,19.,30.,34.);
    float lift=S(30.,34.,t);
    float free=S(-1.+lift*1.03,-.861+lift*1.04,x);
    float crown=free*appear*gain;
    float l=bell(depth/(14.+gate.w*.62))*front;
    // Amber planes over the fingertips; the drawing does not dissolve below.
    show(amber,crown*max(halfplane,bed)*open);
    show(champagne,crown*span(-h*.037,h*.98,depth)*open);
    show(milk,crown*span(.03*h,.80*h,depth)*open);
    show(ivory,beam(depth+2.55,1.27)*crown);
    add(vec3(1.,.48,.137),l*(.145+.176*sub)*gain);
    // Interrupted finer lip crossing in front; a thin dark gold reverse.
    vec2 panel=d-vec2(0.,h*.48);
    float rake=.026*d.x;
    float b1=beam(panel.y+rake,.82)*crown;
    float b2=wedge(panel-vec2(-87.,.181*h),389.,h*.062,31.)*gain;
    show(amber,.92*max(b1,b2)*rate(11.,19.,30.,33.));
    show(ivory,wedge(panel-vec2(30.,.242*h),494.,1.26,34.)*gain);
    // The projected white plane comes up across the lens and exits right.
    float push=rate(25.,31.,31.,36.);
    float center=67.+(t-29.)*117.;
    float mh=push*(147.+14.*sin(t*.62));
    vec2 q=vec2(p.x-center,p.y-(516.-68.*push)-.093*(p.x-210.));
    if(push>.001){
        float z=q.y+.072*q.x;
        float f=1.-abs(q.x/745.);
        float span1=beam(z+.24*mh,mh*.72*f);
        float span2=beam(z+.095*mh,mh*.713*f);
        show(amber,span1*push*.72);
        show(champagne,span2*push);
        show(ivory,beam(z-.08*mh,mh*.707*f)*min(push*1.4,1.));
        float wing=wedge(q+vec2(106.,mh*.61),566.,mh*.151,-93.);
        show(champagne,wing*push);
        show(ivory,wedge(q+vec2(127.,mh*.661),551.,mh*.063,-93.)*push);
        show(amber,wedge(q+vec2(-116.,mh*.161),602.,mh*.046,96.)*push*.67);
        add(vec3(1.,.726,.286),.48*push*bell(z/(mh*1.12))*S(.0,.85,f));
    }
}
void crystal(){
    if(t<32.||t>60.)return;
    vec2 q=rot(p-vec2(512.,288.)-camera.yz*unit,-radians(camera.w))/camera.x+vec2(512.,288.);
    vec2 v=q-jewel.xy;
    float top=q.y-(edges.x+edges.y*(q.x-600.));
    float low=edges.z+edges.w*(q.x-600.)-q.y;
    float edge=min(top,low);
    float center=v.y-jewel.z*v.x;
    float blade=S(-.64,1.,edge)*S(-82.,-17.,v.x);
    float frontier=-68.+(t-32.)*36.+S(38.,50.,t)*275.;
    float rim=v.x+.78*center-frontier;
    float s=S(-42.,17.,rim);
    if(blade>0.&&t<=50.){
        float fire=rate(31.,33.,43.,51.);
        show(amber,S(-55.,-49.,rim)*fire*blade);
        show(champagne,S(-41.,-39.,rim)*fire*blade);
        show(milk,S(-24.,-21.,rim)*fire*blade);
        add(vec3(1.,.62,.13),.51*fire*bell(rim/83.)*blade);
        show(vec3(1.,.986,.87),beam(rim+73.,1.52)*fire*blade);
    }
    float reveal=peak(34.,38.,42.);
    float shine=peak(47.,52.,57.);
    aurora(v,23.+reveal*47.,.206,reveal);
    if(t<57.){
        float line=beam(top,1.61)*S(-17.,19.,v.x)*S(-231.,-21.,-v.x+156.);
        float cross=(t-44.)*108.;
        float pos=825.-cross;
        float width=bell((v.x-pos)/191.);
        show(ivory,beam(top,2.11)*S(-20.,31.,v.x)*width*rate(41.,44.,52.,56.));
        add(vec3(.95,.678,.213),width*bell(top/19.)*.66*rate(40.,45.,51.,55.)*S(-77.,-5.,v.x));
        show(champagne,blade*width*beam(center,1.48)*rate(40.,43.,50.,55.));
        add(vec3(1.,.649,.15),bell((v.x-pos)/75.)*blade*bell(center/101.)*.76*rate(42.,46.,52.,55.));
    }
}
