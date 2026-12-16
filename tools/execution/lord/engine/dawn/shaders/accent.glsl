// Eye, guard and glass measured in 1024 x 576 originals. The lens settles
// first at the eye and then pursues a descending four-point aperture.
vec3 accent(vec2 p){
    int i=int(index)-4;
    const vec4 key[8]=vec4[8](
        vec4(365,211,556,450),vec4(366,211,556,450),
        vec4(384,234,538,450),vec4(415,243,498,459),
        vec4(489,224,520,436),vec4(530,214,590,411),
        vec4(532,208,610,396),vec4(531,208,612,395));
    const vec3 track[8]=vec3[8](vec3(.421,.354,1.211),vec3(.437,.344,1.229),
        vec3(.443,.313,1.223),vec3(.457,.297,1.194),vec3(.473,.26,1.256),
        vec3(.463,.207,1.376),vec3(.446,.212,1.536),vec3(.396,.214,1.938));
    vec4 anchor=key[i];
    vec3 cam=track[i];
    if(take>=20.){
        const float scales[8]=float[8](1.266,1.303,1.301,1.298,1.314,1.378,1.563,1.944);
        cam.z=scales[i];
    }
    if(take==18.){
        if(i==4)anchor=vec4(526,207,648,386);
        if(i==5)anchor=vec4(530,207,634,394);
    }
    float f0=float(i);
    float shoot=S(4.,7.,f0);
    bool close=take>=19.;
    if(close)cam.z+=.517*shoot*shoot;
    vec2 pivot=(cam.xy-.5)*ASP;
    float lens=cam.z;
    float roll=-.071+.079*S(1.,5.,f0);
    vec2 delta=rot((anchor.zw-anchor.xy)/576.,roll)*lens;
    vec2 hit=pivot+delta;
    vec2 catchPoint=vec2(.079,.194);
    if(close){
        pivot-=shoot*(hit-catchPoint);
        hit=pivot+delta;
    }
    vec2 q=p-hit;
    vec2 head=p-pivot;
    vec2 xy=rot(head,-roll)/(lens*ASP)+anchor.xy/vec2(1024.,576.);
    float portrait=texture(moving,xy).r;
    float offset=texture(moving,xy+vec2(.005,.003)).r;
    float depth=length(head);
    float r=length(q);
    float steel= i<2?.365:i==2?.481:i==3?.741:i==4?1.171:i==5?1.473:1.568;
    vec2 blade=rot(q,-steel-roll);
    float calligraphy=linework(p,.0084,.426,-.85);
    float silk0=dots(p,.011,.429);
    vec3 col=mix(ink,indian,.55*silk0*S(.415,.136,depth));
    col=lay(col,honey,arced(head,.423+.01*f0,.0034,.319+.321*f0));
    col=lay(col,iris,arced(head,.486+.013*f0,.0034,-1.389-.227*f0));
    col=lay(col,honey,stroke(depth-.501-.014*f0,.0013));
    col=lay(col,honey,offset);
    float exposed=S(.46,.01,depth);
    vec3 stock=lay(silk,pearl,.486*(1.-exposed)*silk0);
    float half0=fill(head.x*.361-head.y+.242-.075*f0);
    float stripe=stroke(head.x*.361-head.y+.242-.075*f0,.046);
    stock=lay(stock,mix(honey,straw,calligraphy),.74*half0);
    stock=lay(stock,straw,stripe);
    stock=lay(stock,pearl,fill(-head.x-.85*head.y+1.047-.05*f0)*shoot*.24);
    if(take>=20.){
        vec2 skew=head+vec2(.0,-.089);
        float slope=.48-.137*f0;
        float gap=rot(skew,slope).y-.317+.167*(f0-1.);
        float gate=stroke(gap,.067);
        float foot=S(.12,.36,abs(gap));
        stock=mix(silk,pearl,.27*silk0+.114*foot);
        stock=lay(stock,mix(honey,straw,calligraphy),gate);
        stock=lay(stock,honey,stroke(gap+.09,.0038));
        stock=lay(stock,pearl,S(.26,.91,depth)*.86*calligraphy);
        if(take>=21.)stock=lay(stock,honey,S(.25,.17,r)*.71);
        if(i==3||i==4){
            vec2 a=rot(head,.349);
            col=lay(col,iris,sliver(a,.0,-1.,1.,.135,.018));
            col=lay(col,honey,sliver(a,.0,-.83,1.,.095,.005));
        }
        portrait=S(.171,.808,portrait);
    }
    col=lay(col,stock,portrait);
    float pressure=S(.081,.138,lens*.1)+.076*shoot;
    col=lay(col,honey,arced(q,.123+.027*f0,.003,-.923+.476*f0));
    col=lay(col,honey,arced(q,.137+.027*f0,.005,-.352+.476*f0));
    col=lay(col,ink,cusp(blade,vec2(.133,.176)*(.5+.46*pressure)));
    col=lay(col,amber,cusp(blade,vec2(.09,.151)*(.54+.32*pressure)));
    col=lay(col,silk,glint(blade,vec2(.16,.167)*(.57+.48*pressure),.038));
    col=lay(col,honey,sliver(blade,.0,-.027,1.11,.0,.004+.012*shoot));
    col=lay(col,honey,sliver(blade,.0,-.193,1.07,.118,.0012));
    if(i==7){
        // Match cut to the descending sliver. A shallow penumbra points down.
        float tear=.018*calligraphy;
        float arc=abs(q.x)-.085*(q.y+.471)-.133;
        float rim=stroke(arc,.0017);
        col=lay(col,ink,fill(-arc)*(.35+.132*silk0));
        col=lay(col,honey,rim);
        col=lay(col,silk,stroke(q.x,.0017));
        col=lay(col,honey,stroke(q.x,.016)*S(.0,-.171,q.y));
        col=lay(col,silk,cusp(q,vec2(.173,.214)));
        if(take>=20.){
            col=lay(col,honey,sliver(q,.0,-1.,1.,.0,.0027));
            col=lay(col,blank,cusp(q,vec2(.12,.31)));
        }
    }
    return col;
}
