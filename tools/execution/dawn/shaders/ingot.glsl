// The two airborne cels are extruded lozenges. Intersect the ray with the
// taper, point and cut planes so a turning edge can actually obscure a facet.
uniform float carat;
uniform sampler2D promise;
uniform vec4 scatter;
uniform vec4 incidence;
uniform vec4 lead;
uniform vec4 angleOf;

void slice(vec3 n,float bound,int index,vec3 start,vec3 path,inout float a,inout float b,inout int side){
    float direction=dot(n,path);
    float distance=bound-dot(n,start);
    if(abs(direction)<.00001){
        if(distance<0.)b=-1000.;
    }else{
        float l=distance/direction;
        if(direction<0.){
            if(a<l){
                a=l;
                side=index;
            }
        }else b=min(b,l);
    }
}

vec4 spinning(vec2 st,int part, out vec3 bloom){
    bloom=vec3(0.);
    vec4 A=part==1?scatter:lead;
    vec4 B=part==1?incidence:angleOf;
    float center=part==1?608.:845.;
    vec3 hub=vec3(A.xy,A.z);
    float sy=sin(B.x),cy=cos(B.x);
    float sh=sin(B.y),ch=cos(B.y);
    mat3 turn=mat3(vec3(cy,0.,sy),vec3(-sy*sh,ch,cy*sh),vec3(-sy*ch,-sh,cy*ch));
    vec3 ray=vec3(rot((st-anchor)*ASP/reach,-A.w),1.);
    vec3 origin=1000.*transpose(turn)*vec3(rot(-hub.xy,-A.w),-hub.z)+vec3(center,0.,0.);
    vec3 direction=transpose(turn)*ray;
    float near=0.,far=3300.;
    int side=-1;
    for(int i=0;i<4;i++){
        vec2 slope=vec2((i%2==0)?-1.:1.,(i<2)?-2.225:2.225);
        slice(vec3(.0151,slope),25.1072,i,origin,direction,near,far,side);
        if(part==2)slice(vec3(.161,slope),160.517,i+4,origin,direction,near,far,side);
    }
    if(part==1){
        slice(vec3(-1.,-1.1,0.),-502.,8,origin,direction,near,far,side);
        slice(vec3(1.,1.065,0.),714.,9,origin,direction,near,far,side);
    }else slice(vec3(-1.,-1.065,0.),-727.,8,origin,direction,near,far,side);
    if(side<0||far<=near)return vec4(0.);
    vec3 hit=origin+direction*near;
    float u=hit.x;
    float y=hit.y;
    float w=widthAt(u);
    float end=part==1?min(u+1.1*y-502.,714.-u-1.065*y):u+1.065*y-727.;
    vec3 normal;
    if(side<8)normal=vec3(side>=4?.161:.0151,side%2==0?-1.:1.,side%4<2?-2.225:2.225);
    else normal=side==9?vec3(1.,1.065,0.):vec3(-1.,part==1?-1.1:-1.065,0.);
    vec3 N=normalize(turn*normal);
    vec3 view=reflect(normalize(ray),N);
    float mirror=N.y*.97+N.x*.23;
    float sky=S(.08,-.20,mirror);
    float lower=S(-.242,.203,mirror);
    float h=abs(y)/max(.1,w);
    float v=(u+1.21*y)*.01576;
    float lane=fract((u-2.3*y)*.01103+.37);
    float face0=step(.43,fract(v*.775+.34));
    float facet=.24*step(lane,.45)+.13*step(fract(v),.51)+.28*face0;
    facet+=.164*step(.4,fract((u+3.5*y)*.0069+.067))+.06*sin(.069*u);
    vec3 bright=mix(vec3(.744,.741,1.),vec3(1.01,1.032,1.08),facet);
    vec3 cold=mix(vec3(.365,.246,.683),vec3(.748,.699,1.043),facet);
    vec3 tint=mix(cold,bright,sky);
    vec2 innerUV=(st+(N.xy*.172+vec2(.191*face0,-.03))*.78);
    vec3 reflection=texture(plate,innerUV).rgb;
    float luminous=exp(-6.2*abs(view.y+.43+.12*face0));
    tint=mix(tint,reflection*vec3(.871,.761,1.077),.104+.127*lower*B.w);
    vec3 future=texture(promise,fract(.22*st+vec2(.57,.57)+view.xy*.36+.024*facet)).rgb;
    tint+=vec3(.074,.059,.193)*step(.59,h);
    tint+=vec3(.104,.074,.086)*bell(y/.657);
    float incidence0=abs(dot(N,normalize(ray)));
    float flash=pow(sat(dot(view,normalize(vec3(.072,-.838,-.577)))),11.);
    float fine=bell((view.y-.397+.044*face0)/.105);
    if(side>=8)tint=mix(vec3(.246,.119,.452),vec3(.787,.653,.914),.16+.66*step(.0,hit.z));
    float px=near/(resolution.y*reach);
    float silhouette=S(1.1+px,.013,abs(hit.z))+.674*S(2.+px,.04,end);
    float close=part==1?min(abs(u+1.1*y-502.),abs(u+1.065*y-714.)):end;
    float ledge=exp(-max(0.,close)*.19);
    vec3 fire=vec3(1.117,.814,.463);
    tint+=vec3(.157,.119,.201)*silhouette;
    float shine=bell((u+y*1.43-sweep)/62.);
    float glint=bell((u-1.07*y-sweep)/10.);
    float hot=firstRing*exp(-abs(u+1.1*y-495.)*.052)+secondRing*exp(-abs(u+1.065*y-720.)*.052);
    float glow=hot+temper*(shine*.49+.042)+gleam*.217;
    if(carat>1.5){
        float lit=S(.13,-.18,N.y);
        tint=mix(cold*vec3(.912,.931,.956),bright,.042+.894*lit);
        tint=mix(tint,reflection*vec3(.93,.821,1.14),.069+.22*lower*B.w);
        tint+=vec3(.128,.086,.21)*step(.894,h);
        tint+=vec3(.109,.04,.03)*bell(y/.849);
        if(side>=8)tint=mix(vec3(.198,.138,.429),vec3(.703,.567,.9),.04+.74*step(.0,hit.z));
        flash*=.46*B.w;
        fine*=.51*B.w;
        glow=hot*.547+temper*(shine*.263+.027);
        silhouette*=.611;
    }
    if(silver<.5){
        float weight=clamp(.85*flash+.15*fine,0.,1.);
        float alpha=clamp(B.w*(.74*luminous+.407*flash+.108*ledge),.0,.91);
        tint=mix(tint,future*vec3(1.041,.943,1.12),alpha);
        tint+=fire*(.69*glow+temper*glint*.68+.98*weight+.45*ledge*B.w+.212*fine);
        tint+=vec3(.074,.052,.148)*pow(1.-incidence0,2.);
        bloom+=vec3(.172,.137,.283)*silhouette+fire*(.707*glow+.134*weight);
    }
    return vec4(tint,S(-.21*px,1.102*px,far-near));
}
