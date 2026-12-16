vec3 irisPrint(vec2 p){
    float t=f;
    float zoom=1.24+.09*t;
    vec2 center=vec2(.147-.029*t,.103-.028*t);
    vec2 r=p-center;
    float pupil=sheet(D,r,vec2(.517,.625),zoom,-.053+.023*t);
    vec2 c=r+vec2(.003,.019);
    vec2 eyePos=rot(r,.053-.023*t)/zoom/ASP+vec2(.517,.625);
    float w=length((eyePos-vec2(.517,.522))/vec2(.168,.302));
    float pot=S(1.,.965,w)*S(.497,.552,eyePos.y)*S(.797,.771,eyePos.y);
    float table=linework(p,.009,.45,-.88);
    float tint=dots(p,.0108,.47);
    float b=S(.13,-.05,c.y);
    vec3 irisPlate=mix(honey,amber,.38+.26*tint);
    irisPlate=mix(irisPlate,indian,sat(b-.11)*.69);
    vec3 paper=lay(silk,irisPlate,pot);
    paper=lay(paper,straw,(1.-pot)*tint*S(-.03,-.267,c.y+c.x*.34));
    vec3 col=mix(ink,paper,pupil);
    float z=sheet(D,r+vec2(.005,.002),vec2(.517,.625),zoom,-.053+.023*t);
    col=lay(col,iris,max(0.,pupil-z));
    vec2 a=rot(c,-.079);
    col=lay(col,ink,cusp(a,vec2(.104,.44)*max(.002,1.-.31*t)));
    col=lay(col,honey,cusp(a,vec2(.056,.086)*max(.003,1.-.175*t)));
    col=lay(col,blank,sliver(a,-.115,-.476,.29,-.009,.0025));
    col=lay(col,ink,stroke(c.y+.16+.28*c.x,.0021)*S(-.31,-.53,c.x));
    if(t>=2.){
        float slash=p.y-.61*p.x+.761-.177*t;
        col=lay(col,indian,fill(slash));
        col=lay(col,honey,stroke(slash-.024,.005));
        col=lay(col,ink,stroke(slash-.049,.0017));
        col=lay(col,silk,sliver(p,.559,-.4,.85,.057-.04*t,.0021));
    }
    return col;
}
vec3 passage(vec2 p){
    float t=f-4.;
    bool side=t>=4.;
    float turn=side?.0:-.072+.027*t;
    float k=side?t-4.:t;
    float z=side?1.269+.019*k:1.125+.056*t;
    vec2 pivot=side?vec2(.083,-.054+.046*k):vec2(-.145,-.119-.027*t);
    vec2 rel=p-pivot;
    vec2 aim=side?vec2(.594,.508):vec2(.371,.367);
    float yaw=side?.017-.006*k:turn;
    float band=p.x-.368*p.y;
    float tick=(side?-.023:.074)-.028*t;
    float plane=side?stroke(band-.461,.154):stroke(p.y-.048+.47*p.x,.066);
    float roll=side?-.144:.25;
    float da=side?length(p+vec2(-.074,.276)):length(p+vec2(.141,.161));
    float screen=plane*step(.8,k);
    float offset=side?.008:.017;
    vec2 shift=vec2(-.03,.043)*screen;
    float body=side?sheet(G,rel+shift,aim,z,yaw):sheet(F,rel+shift,aim,z,yaw);
    float extra=side?sheet(G,rel+shift+vec2(offset,.002),aim,z,yaw):sheet(F,rel+shift+vec2(offset,.009),aim,z,yaw);
    float hs=dots(p,.0087,.398);
    float m=noise(rot(p,roll)*vec2(27.,6.));
    float orb=fill(da-(side?.35:.392));
    vec3 sheet0=mix(ink,indian,.46*hs);
    vec3 col=sheet0;
    float border=stroke(da-.411,.00162)+stroke(da-.437,.00091);
    float haz=side?0.:S(-.09,-.67,p.x);
    col=lay(col,iris,.47*orb*(1.-hs)*S(.05,.76,p.x));
    col=lay(col,honey,border*(side?S(-.161,.11,p.x):S(.01,.68,p.x)));
    float punch=extra*(1.-body);
    col=lay(col,honey,punch);
    vec3 wood=lay(silk,honey,screen);
    wood=lay(wood,iris,(.32+.39*hs)*S(.168,.4,p.y)*S(.093,-.237,p.x));
    wood=lay(wood,straw,hs*haz*.67);
    col=mix(col,wood,body);
    if(!side){
        vec2 crystal=(vec2(.5438,.79)-aim)*ASP*z;
        vec2 q=rel-rot(crystal,turn);
        col=lay(col,honey,glint(rot(q,-.31),vec2(.241,.368)*(.58+.127*k),.079));
        col=lay(col,ink,cusp(q,vec2(.049,.087)));
        vec2 view=rot(p-vec2(.24,.132),-.349);
        float slash=sliver(view,0.,-.82,1.4,-.033,.0062);
        col=lay(col,honey,slash);
        col=lay(col,silk,sliver(view,0.,.03,1.2,-.065,.00187));
        col=lay(col,amber,sliver(view,0.,.09,1.2,-.085,.00121));
    }else{
        float x=rel.x;
        float column=S(5.,11.,f)*S(-.045,.042,rel.y);
        col=lay(col,amber,column*stroke(x,.017));
        col=lay(col,silk,column*stroke(x,.0053));
        float streak=S(.091,.512,p.x)*S(.876,.66,p.x);
        float fly=dots(p,.012,.67);
        col=lay(col,honey,streak*fly*.57*orb);
        col=lay(col,silk,streak*sliver(p,1.571,-1.,1.,-.57+.04*k,.0021));
        if(t>=7.){
            float a=.077+.036*sin(p.x*37.)+.058*step(.24,fract(p.x*13.64));
            col=lay(col,ink,fill(p.y+.21+a));
            col=lay(col,honey,stroke(x,.01)*S(.021,-.12,rel.y));
        }
    }
    return col;
}
vec3 touch(vec2 p){
    float t=f-12.;
    if(take>1.)t=(index-12.)*.6;
    float zoom=1.16+.08*t;
    vec2 center=vec2(.077-.021*t,.089+.038*t);
    vec2 q=p-center;
    float t0=1.-sat(t*.5);
    vec2 m=vec2(q.x,q.y+(q.y>0.?-1.:1.)*t0*.341);
    float paper=sheet(L,m,vec2(.5,.609),zoom,.0);
    if(t<2.){
        float cutT=abs(q.y)-.341*t0;
        float outside=abs(q.x)-.112*cutT;
        float gap=stroke(cutT-.199-.72*q.x,.018);
        paper=fill(max(outside,-cutT))*(1.-gap);
    }
    float glare=cusp(q,vec2(.081,.287)*(.014+S(1.,3.,t)));
    float a=abs(q.x)+.015;
    float ripple=stroke(abs(q.y)-.103*a,.0016)*S(1.,2.,t);
    vec3 color=ink;
    color=lay(color,indian,dots(q,.012,.37)*S(.15,.45,q.y));
    vec3 fillColor=mix(silk,honey,S(-.021,.061,q.y));
    color=lay(color,fillColor,paper);
    color=lay(color,honey,glare+.68*ripple);
    if(t>1.){
        color=lay(color,silk,stroke(q.x,.003)*S(.16,.0,abs(q.y)));
        color=lay(color,honey,stroke(q.y,.0023)*S(.91,.23,abs(q.x)));
        color=lay(color,straw,cusp(q,vec2(.248,.113)*S(1.5,3.,t)));
    }
    if(take>1.){
        float fillIn=S(-.61,1.7,t);
        float scale=.16+.099*fillIn;
        float y=.066+.037*S(.0,2.4,t);
        vec2 focus=p-vec2(.077-.021*t,y);
        float r=length(focus);
        color=lay(color,indian,fill(r-.121));
        color=lay(color,straw,stroke(r-.133-.017*fillIn,.0018));
        color=lay(color,honey,arced(focus,.149+.043*fillIn,.0041,2.1*t)*fillIn);
        color=lay(color,iris,arced(focus,.196+.035*fillIn,.0031,1.2*t-2.));
        color=lay(color,honey,stroke(abs(focus.x)-.012*t,.0013));
        color=lay(color,silk,stroke(abs(focus.y)-.003,.002));
        printTarget(focus/scale,1.,10);
    }
    return color;
}
