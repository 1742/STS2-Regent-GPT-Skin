// The cut travels through the reflection before it reaches its subject.
// Local 12-17 are six discrete contact drawings. One sharp horizontal line
// carries through all the scales. A bright tip rises from below, a dark tip
// falls from above. Local coordinates are in picture heights.
vec3 undertone(vec2 p){
    float t=index-12.;
    float ease=S(-1.,3.,t);
    float whack=S(3.,5.,t);
    float rate=.082-.038*ease;
    if(take>=8.)rate=.014-.058*ease;
    vec2 c=vec2(.069-.054*ease,rate-.113*whack);
    vec2 k=p-c;
    float mark=.156+.026*ease+.017*whack;
    float height=mark+.017*whack;
    vec2 a=k-vec2(0.,height);
    vec2 q=vec2(a.x,abs(a.y));
    float page=step(0.,a.y);
    float fleck=step(.5,fract(a.y*47.+t*.083));
    float wave=sin(floor(a.y*55.)*26.32+t*.9)*(.006+.014*ease+.057*whack);
    if(take>=8.)wave*=.41;
    q.x+=wave*page;
    float off=.06*(1.-ease)+.007*ease;
    float tread=sat(q.y/.59);
    float radius=.19+.038*ease+.033*whack;
    float d=length(q-vec2(0.,height));
    vec3 col=lay(ink,indian,dots(p,.0092,.438)*S(.21,.55,q.y)*.71);
    vec3 bright=mix(silk,honey,page);
    float tip=.669-.369*S(-1.,3.,t)-.303*S(2.,5.,t);
    float width=.043+.082*sq(ease);
    float cut=q.y-tip;
    float core=step(-.003,cut)*fill(abs(q.x)-min(.156,cut*(.175+.05*whack)));
    float peel=stroke(cut-.192+.62*q.x,.0105);
    float pave=stroke(abs(q.x)-.174*cut,.0023)*S(-.1,.282,cut)*S(.227,.073,abs(q.x));
    float vertical=stroke(q.x,.00145)*S(.5,.72,tread);
    col=lay(col,honey,pave+vertical);
    col=lay(col,bright,core*(1.-peel));
    vec2 wheel=k;
    if(page>.5)wheel=q-vec2(0.,height);
    float r=length(wheel);
    float ring=arced(wheel,radius+.016,.007,-1.83+.82*t);
    float arc=arced(wheel,radius+.029,.002,.31-.184*t);
    float clockface=radialTicks(wheel,radius+.031,.041,104.,.007*t);
    col=lay(col,honey,(ring+arc+.57*clockface)*(1.-page));
    col=lay(col,mix(indian,ink,page),fill(r-radius));
    col=lay(col,mix(honey,amber,page),stroke(r-radius,.003+.003*whack)*(1.-.42*page));
    float contact=S(.85,3.4,t);
    vec2 s=vec2(a.x,abs(a.y)+.024-.038*contact);
    for(int j=0;j<5;j++){
        float i=float(j);
        vec2 arc0=vec2(s.x,s.y*(6.8+i*1.3));
        float w=.013-.0014*i;
        float r0=.17+.106*i+.093*contact;
        float l=stroke(length(arc0)-r0,w);
        col=lay(col,mix(iris,honey,step(2.,i)),l*contact*S(.13,.38,abs(arc0.x)));
    }
    col=lay(col,honey,stroke(a.y,.0016)*S(.6,.05,abs(a.x)));
    col=lay(col,silk,sliver(a,0.,-1.,.98,0.,.0021));
    col=lay(col,honey,stroke(abs(a.y)-.004-.021*whack,.0016)*whack);
    float contactStar=cusp(a,vec2(.179,.067)*(.023+.99*whack));
    col=lay(col,silk,contactStar);
    if(take>=8.){
        vec2 knot=vec2(a.x,-a.y);
        float sink=S(1.,4.,t);
        // The new light climbs up to the lake. Only the image below parts.
        vec2 apex=vec2(knot.x,knot.y+.347*(1.-sink));
        float facet=abs(apex.x)+.21*apex.y;
        float line0=stroke(k.x,.0027)*S(.29,.08,a.y);
        float slit0=stroke(k.x,.0051+.022*sink)*S(.127,.005,a.y)*sink;
        col=lay(col,honey,line0+slit0);
        col=lay(col,mix(honey,silk,sink),fill(facet)*page);
        col=lay(col,silk,cusp(apex,vec2(.106,.196)*(.37+.98*sink)));
        col=lay(col,honey,sliver(a,-.008,-1.,1.,.0,.012)*whack);
        col=lay(col,silk,cusp(a,vec2(.396,.063))*whack);
        col=lay(col,silk,arced(vec2(a.x,3.2*a.y),.27+.13*whack,.014,.085)*whack);
    }
    // A line of reflected gold is the first thing that slips to the side.
    float object=.376+.071*ease+.024*whack;
    if(page<.5){
        printTarget(k/object,1.,10);
    }else{
        vec2 g=q-vec2(0.,height);
        g.y-=.018;
        float torn=S(2.,5.,t);
        if(take>=8.){
            g.y+=.023;
            float side=sign(g.x+.22*g.y);
            g.x-=side*.151*torn;
            g.y-=side*.021*torn;
            g=rot(g,-.274*side*torn);
            if(side*(g.x+.22*g.y)>0.)printTarget(g/object,(.716+.238*fleck)*S(.427,.092,q.y),9);
        }else broken(g,object,.127*torn,.181*torn,.057*torn,9,
                    (.61+.31*fleck)*S(.335,.008,q.y)*(1.-.57*torn));
    }
    return col;
}

// Turn the splash drawing inside-out over three exposures.
vec3 crossingWave(vec2 p){
    float t=index-18.;
    float curl=S(-1.,2.,t);
    float launch=S(2.,4.,t);
    float blink=step(3.,t);
    vec2 center=vec2(.012,-.059+.095*curl+.019*launch);
    vec2 q=p-center;
    float r=length(q);
    float measure=.208+.045*curl+.033*launch+.033*step(3.,t)*step(t,3.);
    float rad=r-measure;
    float width=.413+.089*curl+.043*launch;
    float turn=(t<3.?0.:.042*(t-3.)*1.19);
    vec2 tide=rot(q,turn);
    tide.y-=.164*(1.-curl)+.047;
    float zoom=1.224+.566*curl+.392*launch;
    vec2 u=tide;
    u.y*=1.12-.28*curl;
    float art=sheet(B,u,vec2(.5,.678),zoom,0.);
    float plate=sheet(B,u+vec2(.009-.013*t,.011),vec2(.5,.678),zoom,.0);
    vec3 ground=ink,foam=honey,negative=ink,day=silk,accent=honey;
    int color0=2;
    float dist=abs(tide.y)-.006;
    float print0=stroke(dist,.003);
    vec2 zero=q;
    if(t==3.){
        ground=blank;
        foam=ink;
        day=blank;
        accent=ink;
        color0=7;
        width=.672;
    }else if(t==4.){
        ground=ink;
        foam=honey;
        day=indian;
        accent=blank;
        color0=3;
        width=.583;
    }else if(t==5.){
        ground=iris;
        foam=ink;
        day=silk;
        accent=honey;
        color0=7;
        width=.53;
    }
    float burst=splinters(zero,measure-.043,.11*curl,252.);
    float foil0=dots(u,.0117,.533);
    float fill0=fill(rad);
    float scratch=radialTicks(rot(q,.096*curl),measure+.025,.195+.38*launch,123.,.021);
    vec3 col=ground;
    col=lay(col,blink<.5?iris:ground,plate*(1.-art));
    col=lay(col,foam,art);
    if(t<3.)col=lay(col,blank,plate*art*S(.748,.02,length(u))*S(.1,-.25,u.y));
    col=lay(col,accent,burst+scratch*S(.23,1.88,t)*(.33+.57*blink));
    col=lay(col,day,fill0);
    if(t<3.||t==4.)col=lay(col,ground,stroke(rad+.004,.014));
    col=lay(col,accent,stroke(rad,.0033+.0032*blink));
    col=lay(col,foam,stroke(rad-.012,.0018));
    float vert=stroke(q.x,.003+.014*blink)*S(.031,.245,abs(q.y));
    col=lay(col,accent,vert+arced(q,measure+.027,.004,.2*t-2.6));
    if(t==5.)col=lay(col,silk,sliver(q,-.16,-1.13,1.16,.0,.032));
    if(take>=8.){
        if(t==0.||t==1.||t==2.){
            vec2 recoil=q;
            recoil.y-=(t==0.?-.046:t==1.?.034:.0);
            col=lay(col,indian,stroke(recoil.x,.104*(1.-.264*t))*fill0);
            col=lay(col,straw,stroke(recoil.x,.063*(1.-.261*t))*fill0);
            col=lay(col,blank,stroke(r-measure-.084-.062*t,.0038));
            col=lay(col,honey,stroke(r-measure-.112-.071*t,.007)*step(t,1.));
        }
        if(t==3.)col=lay(col,ink,glint(q,vec2(.23,.87),.091));
        if(t==4.)col=lay(col,silk,glint(q,vec2(.24,.967),.15));
        vec2 bounce=rot(q,.036*cos(1.62*t));
        printTarget(bounce/width,1.,color0);
    }else printTarget(q/width,1.,color0);
    return col;
}
