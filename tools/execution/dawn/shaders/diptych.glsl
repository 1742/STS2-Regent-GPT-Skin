// Between the two percussive cuts a reflective horizon tilts.
// Above lies the girl's profile. Below is the kingdom the sword opened.
// Her eye, the metal edge and the axis of the armillary fall on one line.
uniform sampler2D cityPlate;
vec3 diptych(vec2 p){
    float t=index-24.;
    float rush=S(5.,8.,t);
    float cradle=S(-1.,4.,t);
    float latch=S(1.5,6.,t);
    bool cobalt=take<9.5;
    bool quiet=take>=11.;
    float turn=.131+.06*cradle+.166*rush;
    vec2 focus=vec2(.0+.019*cradle,.072-.124*cradle+.024*rush);
    vec2 q=p-focus;
    vec2 s=rot(q,turn);
    vec2 v=s-vec2(.0,.194-.053*cradle-.133*rush);
    float line=v.y;
    float r=length(q);
    float edge=.258+.031*cradle-.038*rush;
    float m=step(0.,line);
    vec2 sky=vec2(v.x,-v.y);
    vec3 col=ink;
    float tooth=linework(p,.0091,.367,-.63);
    float screen=dots(p,.012,.367);
    vec3 facePaper=cobalt?mix(iris,pearl,.315+.214*tooth):mix(straw,silk,.76+.18*screen);
    if(quiet)facePaper=mix(pearl,silk,.23+.075*screen);
    vec3 cityInk=cobalt?honey:mix(amber,honey,screen);
    float water=.023*sin(floor(line*75.)*12.3+.41*t);
    float heat=step(.5,fract(54.*line+t*.04));
    float faceSize=.807+.112*cradle+.079*rush;
    vec2 offset=vec2(.612-.086*cradle+.061*rush,.237-.014*cradle+.031*rush);
    if(quiet){
        faceSize=1.17+.076*cradle+.087*rush;
        offset=vec2(.621-.083*cradle+.057*rush,.186-.073*cradle+.041*rush);
        if(take>=13.){
            offset.x+=.066+.023*cradle;
            offset.y-=.038;
        }
    }
    vec2 head=p+offset;
    vec2 portrait=head/(ASP*faceSize)+vec2(.641,.552);
    float ik=texture(moving,portrait).r;
    float fire=texture(moving,portrait+vec2(.004,.005)).r;
    float da=length(p+vec2(.57,.059));
    if(quiet){
        float twilight=tooth*.217+.718;
        float shade=fill(head.y+.34*head.x-.268+.147*cradle-.236*rush);
        facePaper=mix(mix(iris,pearl,.242),facePaper,mix(.81,1.,twilight)*shade);
        if(take>=12.)facePaper=mix(iris,mix(pearl,silk,twilight*.71),.436+.446*shade+.1*screen);
    }
    float tide=stroke(da-.494,.005)+stroke(da-.507,.0017);
    float sky0=S(.087,-.235,v.x);
    col=lay(col,indian,screen*S(-.014,-.49,line));
    col=lay(col,honey,arced(head,.394,.003,t*.032)*sky0);
    if(!quiet)col=lay(col,honey,tide*sky0);
    // Keep a margin between the chin and the disk on every exposure.
    float matte0=1.-m;
    col=lay(col,honey,fire*(1.-ik)*matte0);
    col=lay(col,facePaper,ik*matte0);
    if(take>=13.&&cel>=6.){
        vec2 sight=(portrait*vec2(1024.,576.)-(cel<7.?vec2(688.,314.):vec2(691.,305.)))/576.;
        float pigment=fill(length(rot(sight,-.104)*vec2(1.97,.941))-.038);
        float glare=cusp(sight+vec2(-.003,.007),vec2(.018,.031));
        col=lay(col,honey,pigment*ik*.92);
        col=lay(col,blank,glare*cradle);
    }
    if(cobalt)col=lay(col,silk,ik*matte0*fill(head.y+.156*head.x+.009)*.56);
    vec2 bank=vec2(.691+(v.x-.56-.06*cradle)/1.05,.874-v.y/(.642-.049*cradle));
    if(quiet)bank=vec2(.704+(v.x-.503+.042*cradle)/1.16,.874-v.y/(.466+.121*cradle));
    float gate=S(.08,.21,v.x)*step(.0,bank.y)*m;
    float city=texture(cityPlate,bank).r*gate;
    float outline=texture(cityPlate,bank+vec2(.006,.009)).r*gate;
    vec2 rail=vec2(bank.x-.704,bank.y-.32)*vec2(1.,.59);
    float sphere=arced(rail,.133,.0017,-.58*t)+arced(rail,.149,.0014,.42*t);
    float sparkle=cusp(rail,vec2(.051+.036*cradle,.067));
    col=lay(col,indian,fill(length(rail)-.171)*gate*screen);
    if(!quiet)col=lay(col,iris,(1.-city)*outline);
    if(quiet)cityInk=mix(honey,straw,.28+screen*.19);
    col=lay(col,cityInk,city);
    col=lay(col,silk,(sparkle+sphere)*gate*latch);
    float bridge=arced(s,.513+.078*rush,.0024,-.923+t*.23);
    float orbit=arced(s,.438-.086*rush,.006,.16+t*.42);
    float rim=stroke(r-edge-.026,.0017);
    float grating=radialTicks(q,edge+.026,.069,116.,.043*t);
    if(!quiet)col=lay(col,honey,bridge+.61*orbit);
    col=lay(col,honey,(rim+grating*(quiet?.67:1.))*(take<13.?1.:S(-.42,-.273,q.x)));
    col=lay(col,indian,fill(r-edge+.003));
    col=lay(col,iris,stroke(r-edge+.021,.015)*tooth);
    col=lay(col,honey,stroke(r-edge,.0045));
    col=lay(col,silk,arced(s,edge+.009,.002,t*.5));
    float ripple=stroke(length(v*vec2(1.,5.9))-.431-.069*cradle,.011);
    float ripple2=stroke(length(v*vec2(1.,7.15))-.511-.086*cradle,.013);
    float opening=.008+.021*latch+.066*rush;
    col=lay(col,ink,stroke(line,opening));
    col=lay(col,honey,stroke(abs(line)-opening,.0021));
    if(!quiet)col=lay(col,honey,(ripple+.71*ripple2)*S(.153,.392,abs(v.x)));
    if(quiet){
        float jewel=stroke(length(rail)-.061,.0018);
        col=lay(col,honey,jewel*latch);
        col=lay(col,iris,ripple*S(-.131,-.383,v.x));
        col=lay(col,honey,stroke(abs(line)-.078-.128*latch,.002)*step(s.x,.15)*m);
    }
    col=lay(col,honey,sliver(v,.0,-1.1,1.12,.0,.002+.044*rush));
    float vane=cusp(v,vec2(.087+.57*rush,.07+.086*rush));
    col=lay(col,silk,vane);
    vec2 shadow=vec2(v.x,-v.y);
    shadow.y+=.173+.052*cradle;
    shadow.x+=.113+.067*latch+water;
    vec2 subject=q;
    float size=.466+.018*latch+.038*rush;
    if(quiet){
        if(v.y>.004+.043*rush){
            float away=step(.0,shadow.x);
            vec2 g=rot(vec2(v.x+.003+water*.48,-v.y+.215),.098);
            float side=sign(g.x+.22*g.y);
            g.x-=side*(.104+.204*latch);
            g.y+=side*(.036+.048*latch);
            g=rot(g,-side*(.163+.452*cradle));
            float cover=(.52+.39*heat)*S(.41,.151,v.y)*(1.-rush);
            if(side*(g.x+.22*g.y)>0.)printTarget(g/size,cover,9);
        }else{
            broken(subject,size,.029+.103*rush,.007+.069*rush,.038*rush,10,1.);
        }
        return col;
    }
    if(v.y>.004+.043*rush){
        float cover=(.73+.21*heat)*S(.484,.149,v.y)*(1.-rush);
        broken(rot(shadow,-.17),size,.121+.136*latch,.092+.076*latch,.11*cradle,9,cover);
    }else{
        broken(subject,size,.013+.12*rush,.076*rush,.026*rush,10,1.);
    }
    return col;
}
