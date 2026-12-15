// Detached prisms cut from the two lips of the vault. Project the four faces
// through a rotating local basis. z is measured towards the camera in sky units.
vec3 brokenSky(vec3 src,vec2 q,float age0,float k,float air,float seed,float size,float odds){
    const float grid=6.7;
    float pixel=1./resolution.y/zoom;
    float at=floor((q.x+k*(.22*air+.07*age0/99.)+.073*k)*grid);
    vec3 col=src;
    bool bright=tempest>=7.;
    for(int j=-2;j<=2;++j){
        float index=at+float(j);
        vec3 a=h3(index+seed),b=h3(seed*.891-2.379*index);
        float x=(index+.866*a.x+.089)/grid-.073*k;
        if(b.x>odds||x<-.779||x>1.13)continue;
        float dt=(age0-38.-a.y*19.-9.*abs(x+.014))/(43.+b.y*31.);
        if(dt<0.||dt>=1.)continue;
        float form=S(.02,.23,dt);
        float disperse=S(.98,.633,dt);
        float spread=S(.0,.76,dt);
        vec2 vector0=vec2(x,k*4.);
        float d,h,side,bend,r,dy;
        banks(vector0,d,h,side,bend,r,dy);
        float base=vector0.y-dy; // local centre of the slit
        float l=.068+.078*a.z;
        float z=(.071+.18*a.y)*spread;
        float pull=dt*(.051+.224*b.y);
        float drift=.018*sin(dt*3.8+a.y*6.)*spread;
        vec2 offset=vec2(-k*(pull+drift),k*(.22+.48*b.z)*dt*l*.874);
        float tear=(.061+.153*b.x)*spread;
        float bank=base+k*(h-(.012+.025*a.z)*form);
        float close=S(-.42,.33,x)*S(.96,.38,x);
        vec2 c=vec2(x,bank)+offset;
        c.y-=k*tear*(.371+.53*a.x);
        c.y+=k*.019*sin(5.*dt+3.1*b.z);
        float depth=1./(1.-z);
        c=(c-vec2(.132,.052))*depth+vec2(.132,.052);
        vec2 v=q-c;
        float ratio=(.213+.141*b.z);
        float len=(.24+.48*b.x)*l*size*(.445+.555*form)*depth;
        float pitch=(.141+a.z*.26)*k-(.61+a.y*1.15)*dt*k;
        float swing=(.53+.42*a.y+dt*(1.77+4.1*a.x));
        float yaw=.13+.43*b.z+.26*cos(a.x+dt*5.);
        if(bright){
            // A wake of narrow chips. Slide sideways, then turn to the light.
            c=mix(vec2(x,bank),c,.548);
            c.y=mix(c.y,bank+.02*k,.31)+k*.034*(.48-a.y)*spread;
            c.x-=.031*k*spread;
            pitch=mix(.091*k,(-.21+.29*b.x)*spread,.85);
            len*=.543+.16*a.z;
            ratio=.079+.136*b.z;
            swing+=a.z*.88;
        }
        if(dot(v,v)>len*len*1.72)continue;
        vec2 u=rot(v,-pitch);
        vec3 i=vec3(cos(yaw),0.,sin(yaw));
        vec3 t=vec3(-sin(yaw)*sin(swing),cos(swing),cos(yaw)*sin(swing));
        vec3 n=cross(i,t);
        vec3 e=i*len;
        vec3 f=t*(len*ratio);
        // A prism has depth even as it turns edge-on.
        f+=n*sign(n.y)*(.047*len)*(bright?sign(f.y):1.);
        if(abs(f.y)<len*.051)f.y=sign(f.y+.000001)*len*.051;
        vec2 p=vec2((u.x-u.y*f.x/f.y)/e.x,u.y/f.y);
        float skew=p.x-.21*p.y;
        float sd=abs(skew)+abs(p.y)*(.96+.21*sign(skew));
        if(bright)sd=max(abs(p.x-.17*p.y)+.81*abs(p.y-.288*p.x),abs(p.y+.39*p.x));
        float dist=(sd-1.)*abs(f.y);
        float norm=sign(p.x+.03)*sign(p.y+.001);
        vec3 face=normalize(n+i*.24*sign(skew)+t*.29*sign(p.y));
        vec3 light0=normalize(vec3(.49-x,-k*.41,-.651));
        float lightAbs=abs(dot(face,light0));
        float facet=step(.0,p.y+.061*skew);
        vec3 night=vec3(.028,.024,.112);
        vec3 hue=mix(vec3(.359,.371,.767),vec3(1.031,.487,.143),b.z);
        float heat0=.168+.671*pow(lightAbs,3.)+.064*facet;
        vec3 film=mix(night,hue,heat0);
        film+=.129*norm*hue*facet+.116*texture(nightTex,fract(.5+p*vec2(.18,.083)+a.xy)).rgb;
        vec3 rim=vec3(1.214,.781,.297);
        float shine=pow(sat(dot(face,normalize(vec3(.4,.3,.67)))),9.);
        float glint=bell((skew-.01)/.029)+bell((p.y-.088)/.047);
        float line=S(-.00025-1.26*pixel,-.00019,dist);
        float fade=disperse*form*(.77+.23*spread)*S(horizon+.021,horizon-.061,uv.y);
        float alpha=S(pixel*.91,-.96*pixel,dist);
        float spark=pow(.5+.5*sin(6.11*dt+TAU*b.y),7.);
        film+=rim*(.22*glint+.34*shine+line*(.62+.73*spark))*(.48+.72*facet);
        if(bright){
            float light1=S(.071,.296,dt)*(.61+.38*shine);
            float keel=bell(p.y/.175)*(.38+.38*facet);
            float dawn=step(.0,skew*.411-.301*p.y);
            film=mix(film,mix(vec3(1.,.51,.233),vec3(1.151,.851,.377),dawn),light1);
            film+=vec3(1.224,1.013,.651)*(.11+keel*.55+.41*line+.74*spark*facet);
            fade*=.61+.23*a.y;
            fade*=S(96.,73.,age0);
        }
        col=mix(col,film,fade*alpha);
        col+=rim*fade*(.027+.132*spark)*bell(dist/.004);
        col+=rim*fade*exp(-length(u-.9*e.xy)*74.)*spark*.32;
    }
    return col;
}
vec3 keystones(vec3 col,vec2 q,float t){
    float wind=S(26.,91.,t);
    col=brokenSky(col,q,t,1.,wind,15.24,1.,1.);
    col=brokenSky(col,q,t,-1.,wind,961.38,.82,.923);
    col=brokenSky(col,q,t,-1.,wind,32.79,.464,.621);
    col=brokenSky(col,q,t,1.,wind,201.87,.363,.689);
    if(tempest>=7.){
        col=brokenSky(col,q,t,-1.,wind,33.78,.236,.71);
        col=brokenSky(col,q,t,1.,wind,909.37,.352,.877);
    }
    return col;
}
