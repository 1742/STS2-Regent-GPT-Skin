float splinters(vec2 p,float distance0,float phase,float speed){
    vec2 z=rot(p,-.1+phase);
    float t=atan(z.y,z.x)/TAU+.5;
    float n=71.;
    float sector=floor(n*t);
    vec3 j=h3(sector+speed);
    float r=length(z);
    float h=(.02+.187*j.x)*(1.-phase*.53);
    float width=.002+.023*pow(j.y,2.);
    float v=(r-(distance0+.31*j.z));
    float u=r*(fract(n*t)-.5)*TAU/n;
    float d=abs((v+.018*u)/h)+abs((u-.135*v)/width);
    return fill((d-1.)*width);
}
vec3 surge(vec2 p){
    float t=f-16.;
    vec2 center=vec2(.014,.208-.02*t);
    vec2 q=p-center;
    float spread=1.13+.173*t;
    float shadow=step(.6,t)*S(4.8,2.,t);
    float imprint0=sheet(B,q,vec2(.5,.676),spread,-.014*t);
    float border=sheet(B,q+vec2(.009,.027),vec2(.5,.676),spread,-.014*t);
    float texture1=dots(p,.012,.531);
    float halo=take>1.?.151+.024*t:.074+.044*t;
    vec2 y=p-vec2(.012,.123-.028*t);
    float z=length(y);
    float ghost=arced(y,halo+.053,.0026,1.26+t*.4);
    float rind=stroke(z-halo,.014);
    vec3 col=ink;
    col=lay(col,iris,border*(1.-imprint0));
    col=lay(col,mix(silk,honey,S(.014,-.131,q.y)),imprint0);
    col=lay(col,honey,ghost+rind);
    col=lay(col,silk,fill(z-halo));
    float spark=splinters(y,halo*.804,.09*t,533.);
    col=lay(col,straw,spark*S(0.,2.,t));
    float body=take>1.?.261+.025*t:.08+.046*t;
    int kind=2;
    if(t==3.||t==4.){
        bool reverse=t==3.;
        vec2 drift=rot(y,.47);
        float ribbon=drift.y+.3*drift.x;
        float line=stroke(ribbon,take>1.?.005:.034+.013*t);
        float band=linework(drift,.009,.45,-.31);
        vec3 dark=reverse?ink:indian;
        vec3 light=reverse?silk:honey;
        float b=sheet(B,p,vec2(.5,.603),t==3.?1.08:1.42,.0);
        float turn=reverse?1.-b:b;
        col=mix(dark,light,turn);
        col=lay(col,reverse?blank:iris,fill(z-halo-.041));
        col=lay(col,reverse?ink:honey,line+(1.-line)*band*.57*S(.14,.55,z));
        col=lay(col,reverse?ink:silk,spark+radialTicks(y,halo+.036,.187,84.,.014*t));
        col=lay(col,reverse?ink:silk,stroke(z-halo-.035,.0097));
        body=t==3.?.427:.386;
        kind=reverse?7:3;
    }else if(t>4.){
        vec2 on=y+vec2(.0,-.022);
        float fire=stroke(on.y,.042);
        col=mix(iris,ink,imprint0);
        col=lay(col,honey,texture1*border);
        col=lay(col,silk,fire+fill(z-.226)+spark);
        body=.343;
        kind=7;
    }
    printTarget(y/body,1.,kind);
    return col;
}
void broken(vec2 pos,float size,float spacing,float kick,float spin,int key,float fade){
    // The two diagonal joints in the sword now travel through three reflected exposures.
    vec2 p=pos/size;
    for(int i=-1;i<=1;i++){
        float section=float(i);
        vec2 offset=section*vec2(-.188*spacing-kick,.637*spacing);
        float angle=section*spin;
        vec2 b=rot(p-offset,angle);
        b.y+=spacing*.124*(1.-abs(section));
        float partition=b.y+.338*b.x;
        bool valid=i==-1?partition<-.098:(i==1?partition>.127:partition>=-.098&&partition<=.127);
        if(valid)printTarget(b,fade,key);
    }
}
vec3 between(vec2 p){
    float t=f-22.;
    float rush=S(5.,9.,t);
    float hold=S(1.,4.,t);
    float level=.148-.098*hold-.034*rush;
    vec2 lens=rot(p-vec2(.0,level),.034+.05*hold);
    float below=S(-.004,.004,lens.y);
    vec2 place=vec2(lens.x,abs(lens.y));
    float edge=-.41+.04*hold;
    float trail=.12*(t-1.)+.733;
    vec2 hp=lens+vec2(.0,.111);
    hp=rot(hp,.261-.056*hold);
    vec2 pieces=hp;
    float gap=.016+.025*hold;
    float slip=sign(hp.y)*S(.006,.029,abs(hp.y));
    pieces.x-=.151*slip*hold;
    pieces.y-=gap*slip;
    float y=abs(pieces.y);
    float ring=length(pieces);
    float r=.311+.056*hold-.079*rush;
    float orb=stroke(ring-r,.0036)+stroke(ring-r-.016,.0013);
    float hatch=radialTicks(pieces,r+.022,.056,146.,trail*.031);
    float halfmoon=fill(ring-r)*S(.08,.11,length(place));
    float phantom=step(.0,p.y)*step(.5,below);
    vec3 col=ink;
    col=lay(col,indian,.31*halfmoon);
    float trace=arced(pieces,r+.106,.004,trail)+arced(pieces,r+.123,.002,-.871);
    float xx=atan(pieces.x,pieces.y);
    float tip=pow(abs(sin(6.*xx+trail)),.4);
    float steam=stroke(y-.082*pow(abs(pieces.x)+.0001,.67),.0045);
    float panel=stroke(hp.y,.009+.023*hold);
    col=lay(col,iris,trace);
    col=lay(col,iris,stroke(ring-r+.03,.016)*dots(p,.007,.52));
    col=lay(col,honey,stroke(hp.y,.00096)+hatch+orb);
    float pen=curve(vec2(lens.x,lens.y*7.6),.53+.032*t);
    col=lay(col,straw,(pen+.4*stroke(lens.y,.0015))*S(.18,.307,abs(lens.x)));
    float ripple=0.;
    for(int i=0;i<9;i++){
        float j=float(i);
        float rad=.11+.11*j+.103*hold;
        float d=length(vec2(lens.x,lens.y*5.37))-rad;
        ripple+=stroke(d,.012+.006*sin(3.*j))*S(.015,.15,place.y)*S(.164,.34,abs(lens.x)+.033*j);
    }
    col=lay(col,indian,ripple*(.63+.31*phantom));
    col=lay(col,honey,ripple*S(.164,.037,abs(lens.y))*(.69+.21*tip)*phantom);
    col=lay(col,straw,stroke(length(lens*vec2(1.,7.2))-.517,.01)+stroke(lens.y,.0018));
    col=lay(col,ink,panel*.92);
    col=lay(col,silk,stroke(abs(hp.y)-gap*.93,.0018));
    col=lay(col,honey,sliver(hp,.0,-1.11,1.14,-gap*.93,.0028));
    float beam=sat(rush*1.3);
    col=lay(col,straw,radialTicks(pieces,r-.042,.118,69.,-.203)*beam);
    col=lay(col,honey,stroke(hp.y,.003+beam*.039)*beam);
    float r0=.007+.154*rush;
    float hit=cusp(hp,vec2(.05+.48*rush,r0));
    col=lay(col,blank,hit*rush);
    float size=.315-.038*hold+.076*rush;
    if(take>1.)size=.372-.023*hold+.033*rush;
    vec2 rise=vec2(.0,.143+.006*hold);
    if(take>1.)rise.y=.165+.014*hold;
    vec2 moon=lens+rise;
    vec2 reflection=lens-rise;
    reflection.x+=.16;
    reflection.y*=-1.;
    reflection.x+=.019*(noise(vec2(lens.y*181.+.4*t,lens.x*2.1))-.5);
    if(take>1.){
        reflection=lens-rise;
        reflection.y*=-1.;
        reflection.x+=.076+.055*hold;
        float stepper=floor(lens.y*35.);
        reflection.x+=.012*sin(stepper*5.+.32*t);
        float bleed=step(.12,fract(lens.y*35.+.051*t));
        if(lens.y>.0){
            broken(reflection,size,.091*hold,-.058*hold,.014,9,
                   (.52+.36*bleed)*(1.-rush)*S(.385,.183,lens.y));
        }else{
            broken(moon,size,.102*hold-.072*rush,.087*hold,.019*hold,10,1.);
        }
        return col;
    }
    if(lens.y>.0){
        broken(reflection,size,.064*hold,.093*hold,.01,6,.91*(1.-rush)*S(.296,.096,lens.y));
    }else{
        broken(moon,size,.113*hold-.061*rush,.129*hold+.048*rush,.035*hold,1,1.);
    }
    return col;
}
vec3 unbind(vec2 p){
    float t=f-31.;
    float expansion=S(.0,4.8,t);
    float burnt=S(4.,8.,t);
    float sky=.021*(.35-t/6.);
    float roll=.372-.54*expansion+.19*burnt;
    vec2 q=rot(p-vec2(-.02,.006-t*.009),roll);
    float swell=1.07+.42*expansion+.63*burnt;
    float center=.098+.078*expansion;
    vec2 h=q;
    h.y*=.96-.48*expansion;
    float spreadS=sign(h.y)*S(.03,.122,abs(h.y));
    h.x-=spreadS*.039*expansion;
    float art=sheet(R,h,vec2(.5,.524),swell,0.);
    float proof=sheet(R,h+vec2(.015,-.029),vec2(.5,.524),swell,0.);
    float contour=abs(proof-art);
    float channel=stroke(q.y,center);
    float bar=stroke(q.y,.042);
    vec2 cell=rot(q,1.174);
    float space=step(.16,fract(cell.x*4.+.033));
    float burst=splinters(q,.321+.51*expansion,.083*t,242.);
    float stripes=linework(p,.0061,.446,-.531);
    float inkdots=dots(p,.0097,.59);
    float glare=glint(q,vec2(.781+.683*expansion,.581+.81*expansion),.116+.061*t);
    vec3 pigment=t<=1.?ink:indian;
    vec3 color;
    if(t==0.){
        color=lay(ink,blank,art);
        color=lay(color,ink,stroke(q.y,.009)+burst);
        color=lay(color,ink,stroke(abs(q.y)-.174,.005));
    }else if(t==1.){
        color=lay(honey,ink,art);
        color=lay(color,silk,contour+burst);
        color=lay(color,iris,bar+stripes*space*.52);
    }else{
        vec3 cover=lay(honey,silk,.313*inkdots);
        color=lay(pigment,cover,art);
        color=lay(color,iris,contour+glare*.46);
        color=lay(color,straw,stripes*space*(1.-art)*.83);
        color=lay(color,ink,burst);
        color=lay(color,silk,glare*art+channel*burnt);
        float dash=step(.71,hash(vec2(13.,floor(91.*p.x))));
        float tear=stroke(abs(q.y)-.152-.04*t,.009)*dash;
        color=lay(color,ink,tear);
        vec2 slice=rot(q,.81);
        color=lay(color,honey,stroke(abs(slice.x)-.353-.11*t,.052)*(.65+.34*stripes));
        color=lay(color,honey,cusp(q,vec2(.098,.764))*S(6.,3.,t));
    }
    float chord=.006+.017*expansion;
    float beat=S(.1,4.,t)*S(8.,4.,t);
    float door=S(3.,7.,t);
    float rebate=stroke(abs(q.y)-.202-.016*t,.0023)+stroke(abs(q.y)-.242-.015*t,.00082);
    color=lay(color,straw,rebate*beat);
    float threshold=abs(q.x)-pow(abs(q.y)+.002,.56)*.341;
    float flame=S(.006,-.006,threshold)*door;
    color=lay(color,silk,flame);
    float size=.41+.088*expansion-.207*burnt;
    float gap=.266+.361*expansion+2.41*burnt;
    float offset=.034+.41*expansion+2.69*burnt;
    if(take>1.){
        gap=.072+.302*expansion+1.77*burnt;
        offset=.021+.417*expansion+2.71*burnt;
        float g=stroke(q.y,.372);
        float wipe=fill((length(q*vec2(.82,2.06))-.09)-.98*burnt);
        color=lay(color,silk,wipe*burnt*g);
        if(t>5.)color=lay(color,silk,S(5.,7.,t));
    }
    broken(q,size,gap,offset,1.16*expansion,t==1.?8:(t==0.?7:4),S(7.,5.,t));
    return color;
}
vec3 stillness(vec2 p){
    float t=f-39.;
    float z=.378+.36*S(-4.,9.,t);
    if(t>8.)z+=.62*S(8.,11.,t);
    if(take>1.)z=.322+.277*S(-2.,11.,t);
    vec2 p0=p-vec2(-.044+.057*S(-1.,9.,t),-.005);
    vec2 st=.5+p0/(ASP*z);
    float inside=step(.0,st.x)*step(st.x,1.)*step(.0,st.y)*step(st.y,1.);
    float figure=(1.-texture(H,st).r)*inside;
    float w=length(p0);
    float r=.37+.66*S(-2.,10.,t);
    float halo=stroke(w-r,.0093)+stroke(w-r+.038,.0021);
    float lines=radialTicks(p0,r+.007,.086,298.,.011*t);
    float drop=cusp(p0,vec2(.024,.347));
    float burst=splinters(p0,.22+.36*S(-2.,5.,t),.027*t,185.);
    float shadow=sheet(R,p,vec2(.5,.524),1.6+.27*t,.0);
    if(take>1.)shadow=1.;
    vec3 canvas=lay(silk,blank,S(.0,6.,t));
    vec3 col=canvas;
    col=lay(col,ink,1.-shadow);
    col=lay(col,honey,(halo+lines)*(take>1.?.58:1.));
    col=lay(col,ink,burst*S(6.,1.,t)*(take>1.?.24:1.));
    float wake=S(8.,3.,t);
    vec2 h=vec2(p0.x,p0.y-z*.442);
    col=lay(col,honey,stroke(length(h*vec2(1.,8.))-.39-.041*t,.012)*wake);
    col=lay(col,ink,stroke(length(h*vec2(1.,8.))-.31-.043*t,.0031)*wake);
    col=lay(col,honey,dots(p,.011,.29)*fill(w-.214)*S(.065,.157,w)*wake);
    col=lay(col,ink,figure);
    vec2 g=p0-vec2(.316,.088)*z;
    col=lay(col,honey,cusp(g,vec2(.097,.064)*S(-.1,3.6,t)));
    float clean=S(7.,10.,t);
    if(take>1.)clean=0.;
    col=lay(col,silk,fill(p.y+.477+clean*1.197-1.045+.172*p.x)*clean);
    return col;
}
vec3 echo(vec2 p){
    if(f<22.)return surge(p);
    if(f<31.)return between(p);
    if(f<39.)return unbind(p);
    return stillness(p);
}
