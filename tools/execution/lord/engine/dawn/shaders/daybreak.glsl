// A white star is the negative of four fragments of the night. The armillary
// tower moves from the lower right to the rim as the four planes roll away.
uniform sampler2D fissure;
float blocks(vec2 p,float t,float rad){
    vec2 n=p;
    float a=atan(n.y,n.x);
    float roundness=abs(cos(a*3.));
    float v=length(n);
    float ray=fract((a/TAU+.5)*87.);
    float k=floor((a/TAU+.5)*87.);
    vec3 r=h3(k+32.);
    float width=.021+.36*sq(r.x);
    float speck=step(.38,r.z);
    float span=(.113+.53*r.y)*(.241+.66*roundness);
    float start=rad+.411*r.z-.082*r.x;
    float inside=fill(abs(v-span*.5-start)-span*.5);
    float position=(v-start)/span;
    float trim=fill((abs(ray-.469)*2.-width*(1.-abs(position*2.-1.)))*.013);
    return trim*inside*speck;
}
vec3 daybreak(vec2 p){
    float t=index-33.;
    bool open0=take==15.;
    bool iris0=take>=16.;
    if(t>6.)return silk;
    float rise=S(.03,4.,t);
    float dusk=S(3.,7.,t);
    float angle=.343-.283*rise-.072*dusk;
    // Lock the axis for the wipe. The distant city lags the nearer black sky.
    vec2 orig=p+vec2(-.013+.007*rise,.027-.041*rise);
    vec2 s=rot(orig,angle);
    vec2 h=s;
    float split=.016+.035*S(1.,4.,t)+.499*dusk;
    float spread=(.02+.055*rise+.521*dusk);
    float panel=sign(h.x);
    float side=sign(h.y);
    float g=side*panel;
    float scale=1.04+.142*(1.-rise)+.14*dusk;
    vec2 n=h;
    n.x-=panel*spread;
    n.y-=side*split;
    n=rot(n,g*(.016+.066*rise-.169*dusk));
    float opening=fill(min(abs(h.x)-spread,abs(h.y)-split));
    if(iris0){
        float steep=1.+.038*rise+.941*dusk;
        n=rot(h,g*(.014+.021*rise-.022*dusk))/steep;
        float x=sqrt(abs(h.x)),y=sqrt(abs(h.y));
        float fold=x*y+.116*(x+y);
        opening=fill(fold-.111-.086*rise-.807*dusk);
    }
    vec2 xy=n/(ASP*scale)+vec2(.5,.478);
    float world=texture(fissure,xy).r;
    float world2=texture(fissure,xy+vec2(.004,.007)*vec2(panel,side)).r;
    float relief=max(opening,world);
    float dark=1.-relief;
    float l=length(h);
    float hard=blocks(h,t,.17+.046*rise+.21*dusk);
    float band=linework(p,.0091,.25,.746);
    float half0=dots(p,.0097,.49);
    float scatter=splinters(s,.39+.07*rise+.329*dusk,.01*t,346.);
    float light=glint(s,vec2(.87,.64)+vec2(.124,.521)*rise,.17+.037*rise);
    float band0=stroke(abs(s.y)-.057-.174*rise,.0034);
    float negative=step(t,.5);
    float reverse=step(abs(t-1.),.5);
    vec3 paper=t<=1.?blank:silk;
    vec3 back=t<=1.?ink:mix(ink,indian,.34+.32*half0);
    if(t==0.){
        float rain=sheet(R,s,vec2(.5,.524),1.339,-.012);
        relief=max(mix(relief,rain,open0?.87:.26),light*.46);
        if(iris0)relief=step(.5,rain);
    }
    if(t==1.){
        back=open0?honey:straw;
        paper=ink;
    }
    vec3 col=mix(back,paper,relief);
    if(t>=2.){
        vec3 shine=mix(straw,honey,.53+.34*half0);
        col=lay(col,shine,step(.31,world)*S(.218,.347,l)*(1.-opening));
        col=lay(col,amber,world2*(1.-relief)*.94);
        col=lay(col,shine,(hard+.33*scatter)*S(.28,.451,l));
        col=lay(col,indian,band*dark*.363);
        col=lay(col,straw,light*.29);
        col=lay(col,blank,glint(s,vec2(1.19,1.072)*(.196+.934*rise),.114+.25*dusk));
        col=splint(col,s,t,rise,dusk);
        col=lay(col,honey,sliver(s,0.,-1.17,.93,.0,.009)*S(5.,2.,t));
        if(open0){
            float y=abs(s.y+.03*sign(s.x));
            float limit=pow(abs(s.x)+.003,.547);
            float plate=fill(y-.411*limit-.017);
            vec3 bright=mix(amber,honey,.55+.41*half0);
            col=lay(col,bright,plate*dark*S(.028,.27,l));
            col=lay(col,iris,stroke(.26*limit-y,.006)+band0*.61);
            col=lay(col,ink,stroke(abs(s.x)-.02-.44*dusk,.0021)*step(.24,fract(s.y*6.3)));
        }
        if(iris0){
            float arm=abs(h.y)*.843+abs(h.x)*.385;
            col=lay(col,honey,(1.-opening)*.512*scatter);
            col=lay(col,blank,step(.94,arm)*S(3.,6.,t));
            col=lay(col,silk,fill(abs(h.y)-.201-.15*dusk)*S(3.,6.,t));
            if(t==6.)col=silk;
        }
        col=lay(col,blank,S(4.,7.,t));
    }else{
        vec3 bolt=t==0.?ink:blank;
        col=lay(col,bolt,hard+stroke(s.y,.0061)+stroke(abs(s.y)-.137,.0036));
        col=lay(col,bolt,(.76+.21*band)*scatter);
        if(t==1.)col=lay(col,iris,stroke(s.y,.059));
    }
    float spacing=.071+.196*rise+.66*dusk;
    float kick=.037+.306*rise+1.23*dusk;
    float spin=.017+.622*rise+.454*dusk;
    float scale0=.576+.073*rise-.168*dusk;
    if(open0){
        spacing*=.87;
        kick*=.84;
        scale0+=.014;
    }
    // In the main drawing the target remains upright even as the rising cut turns.
    if(iris0){
        float key=S(1.1,5.3,t);
        vec2 o=rot(orig,.026-.144*rise+.117*key);
        o.x+=.054*key-.263*dusk;
        o.y+=.106*key-.087*dusk;
        float aperture=abs(o.x-.181*o.y)-.313*dusk;
        if(take>=22.&&t>=2.){
            gouge(o,scale0,spacing+.227*dusk,kick+.316*dusk,spin,4,S(5.73,4.,t),t,dusk);
        }else if(t<=3.||aperture>.0){
            broken(o,scale0,spacing+.227*dusk,kick+.316*dusk,spin,
                   t==1.?8:t==0.?7:4,S(5.73,4.,t));
        }
    }else broken(rot(orig,.034-.13*rise),scale0,spacing,kick,spin,
                  t==1.?8:t==0.?7:4,S(6.12,3.49,t));
    return col;
}
