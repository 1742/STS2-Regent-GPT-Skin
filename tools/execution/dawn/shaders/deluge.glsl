// Side view water cels, lit from behind. Project the source so its white
// highlight stays registered with the pillar. The composited ripples are a
// separate drawing beneath, sampled from the water plane.
uniform sampler2D spray;
uniform sampler2D breaker;
uniform float jets;
uniform vec2 root;
uniform vec2 span;
uniform float wet;
vec4 flooding(vec2 st){
    if(any(lessThan(st,vec2(.0)))||any(greaterThan(st,vec2(1.))))return vec4(0.);
    vec4 cel=texture(spray,st);
    float gate=S(.0,.049,st.x)*S(1.,.947,st.x)*S(.0,.046,st.y);
    return cel*gate;
}
vec3 deluge(vec3 bg,vec2 p,vec2 q,float f){
    if(jets>2.5){
        float flick=wisps(vec2(p.x*64.,p.y*173.-f*.92));
        vec2 wave=p+vec2(.006,.024)*(flick-.5)*S(.024,.119,p.y);
        vec4 body=flooding(wave/span+root);
        vec3 color=bg;
        if(jets>6.5){
            vec2 st=(p-vec2(.0,.016))/vec2(1.31,.377)+vec2(.50,.878);
            if(jets>=8.){
                float side=S(-.071,.14,p.x);
                float fold=1.-.163*S(96.,104.,f);
                st=(p-vec2(.0,.022))/vec2(1.25,mix(.206,.314,side)*fold)+vec2(.5,.878);
            }
            vec4 m=texture(breaker,st);
            float gate=S(.0,.049,st.x)*S(1.,.947,st.x)*S(.0,.046,st.y)*S(1.,.95,st.y);
            float a=m.a;
            float light=lum(m.rgb/max(.001,m.a));
            vec3 hue=mix(vec3(.26,.069,.175),vec3(1.24,.61,.22),S(.26,.751,light));
            hue=mix(hue,vec3(1.31,1.19,.894),S(.791,.92,light));
            float ink=a*gate*wet*.87*S(.052,.16,abs(p.x));
            if(jets>=8.)ink*=S(105.,98.,f)*.91;
            color=mix(color,hue,ink);
        }
        return color*(1.-body.a*wet)+body.rgb*wet;
    }
    float t=S(82.,103.,f);
    float ring=bell((f-93.)/2.49);
    float flank=S(.02,.098,abs(p.x));
    float reach=abs(p.x)*.71;
    float h=.014+.019*t+.017*reach;
    float y=p.y-h;
    float lag=S(.007,.036,y);
    float x=p.x;
    vec2 lens=vec2(x,y)/span+root;
    float depth=.096+max(.0,y);
    float salt=wisps(vec2(x+.46,1.73)/depth*vec2(3.83,2.51)-vec2(0.,f*.19));
    vec2 rip=vec2(x*(1.-.4*y)+.026*(salt-.5),-y*1.93+.047*(salt-.5));
    vec4 direct=flooding(lens);
    vec4 mirror=flooding(root+rip/span);
    float a=direct.a;
    vec3 colour=direct.rgb/max(.003,a);
    float lamp=lum(colour);
    float milk=S(.719,.943,min(lamp,colour.b));
    float core=S(.112,.812,lamp);
    vec3 wax=vec3(1.316,1.048,.723);
    vec3 honey=vec3(1.17,.574,.17);
    vec3 night=vec3(.123,.052,.237);
    vec3 sienna=vec3(.678,.201,.112);
    vec3 dye=mix(night,sienna,S(.11,.73,lamp));
    dye=mix(dye,honey,S(.493,.821,lamp));
    dye=mix(dye,wax,milk);
    vec3 hue=mix(dye,dye*bg+.096*bg,.16);
    float light=bell(x/.233);
    hue+=milk*.41*vec3(1.,.874,.439);
    hue+=light*honey*.33;
    hue+=dye*ring*.42;
    float edge=1.-flooding(lens-vec2(sign(x)*.0016,.0068)).a;
    hue+=edge*wax*.436;
    float energy=flank*wet;
    float shade=exp(-max(.0,y)*16.13);
    float below=lag*mirror.a*energy;
    float alpha=sat((.621+.326*milk+.18*ring)*energy*a);
    float sheen=below*(.19+.76*salt)*shade;
    bg=mix(bg,bg*vec3(.47,.11,.139)*.71+mirror.rgb*vec3(1.,.671,.434),sheen);
    bg+=wax*.264*sheen*salt;
    bg=mix(bg,hue,alpha);
    bg+=honey*bell(y/.0063)*energy*.42*S(1.14,.12,abs(x));
    return bg;
}
