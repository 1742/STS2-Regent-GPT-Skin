// The flash holds for two exposures. Skip the loose contact cel and cut on her shoulder.
vec3 incise(vec2 p){
    float t=f-4.;
    if(t<3.)return passage(p);
    float turn=t-3.;
    vec2 grip=vec2(.597,.682);
    if(cel<5.)grip=vec2(.636,.659);
    else if(cel<7.)grip=vec2(.615,.666);
    else if(cel<9.)grip=vec2(.603,.676);
    float z=1.296+.077*turn;
    vec2 pin=vec2(.167-.022*turn,.114-.136*S(0.,2.,turn)+.253*S(2.,4.,turn));
    vec2 st=(p-pin)/(z*ASP)+grip;
    float a=texture(moving,st).r;
    float drag=texture(moving,st+vec2(.003,.007)).r;
    vec2 q=p-pin;
    vec2 r=p-vec2(-.026-.024*turn,-.263+.035*turn);
    vec2 d=rot(q,cel<5.?.551:(cel<7.?.31:cel<9.?.133:0.));
    float rim=length(r)-.397;
    float mesh=dots(p,.0084,.32);
    vec3 col=lay(ink,indian,.38*mesh+.69*fill(rim));
    col=lay(col,iris,.36*mesh*fill(rim));
    col=lay(col,honey,stroke(rim-.048,.0021)+stroke(rim,.0014));
    col=lay(col,honey,arced(r,.465,.007,.14*turn));
    col=lay(col,straw,sliver(d,1.57,-.16,.87,.0,.0024));
    col=lay(col,honey,arced(q,.174+.06*turn,.003,.321*turn)*S(-.025,.07,q.y));
    col=lay(col,honey,drag*(1.-a));
    float cut=stroke(q.y+q.x*(.38-.044*t)-.172+.171*turn,.088);
    vec3 paper=lay(silk,honey,cut);
    paper=lay(paper,pearl,S(.158,.506,p.y-.22*p.x)*(.6+.4*mesh));
    col=mix(col,paper,a);
    col=lay(col,amber,cusp(q,vec2(.193,.241)*(.33+.67*S(3.,0.,turn))));
    col=lay(col,ink,cusp(q,vec2(.033,.052)));
    col=lay(col,silk,glint(q,vec2(.201,.317),.031));
    if(t>=6.){
        float c=turn-3.;
        float h=.063+.019*sin(p.x*36.)+.072*step(.24,fract(p.x*14.64));
        col=lay(col,ink,fill(p.y+.432-.254*c+h));
        col=lay(col,honey,stroke(q.x,.015)*S(.25,-.13,q.y));
        col=lay(col,silk,stroke(q.x,.006)*S(.07,-.17,q.y));
    }
    return col;
}
vec3 approach(vec2 p){
    float t=f-39.;
    float z=.373+.662*sq(sat(t/4.));
    float magnify=S(5.,16.,cel)*S(34.,23.,cel);
    z+=.033*magnify;
    if(take>=5.)z-=.035*S(18.,take>=6.?35.:37.,cel);
    vec2 pos=p-vec2(-.027+.027*S(0.,4.,t),-.011+.011*S(0.,4.,t));
    vec2 st=.5+pos/(z*ASP);
    float inside=step(.0,st.x)*step(st.x,1.)*step(.0,st.y)*step(st.y,1.);
    float mark=(1.-texture(moving,st).r)*inside;
    float ghost=(1.-texture(moving,st+vec2(-.0035,.0046)).r)*inside;
    float w=length(pos);
    float r=.373+.76*S(-2.,7.,t);
    float halo=stroke(w-r,.0093)+stroke(w-r+.038,.0021);
    float lines=radialTicks(pos,r+.007,.086,298.,.011*t);
    float burst=splinters(pos,.22+.36*S(-2.,5.,t),.027*t,185.);
    vec3 canvas=lay(silk,blank,S(.0,6.,t));
    vec3 col=canvas;
    col=lay(col,honey,(halo+lines)*.58);
    col=lay(col,ink,burst*S(6.,1.,t)*.24);
    float wake=S(5.,2.,t);
    vec2 h=vec2(pos.x,pos.y-z*.442);
    col=lay(col,honey,stroke(length(h*vec2(1.,8.))-.39-.041*t,.012)*wake);
    col=lay(col,ink,stroke(length(h*vec2(1.,8.))-.31-.043*t,.0031)*wake);
    col=lay(col,honey,dots(p,.011,.29)*fill(w-.214)*S(.065,.157,w)*wake);
    col=lay(col,honey,ghost*(1.-mark)*S(1.,4.,t)*S(34.,18.,cel)*.84);
    vec3 pigment=lay(ink,indian,S(.2,.36,p.y)*.36);
    col=lay(col,pigment,mark);
    vec2 g=pos-vec2(.316+.004*cel,.088)*z;
    col=lay(col,honey,cusp(g,vec2(.091,.065)*max(.001,S(-.1,2.6,t)*S(8.,3.,t))));
    return col;
}
