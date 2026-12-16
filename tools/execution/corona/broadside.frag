#version 330
#include "common.glsl"
uniform float t;
uniform int mode;
uniform sampler2D ground,letters,face;
const vec3 black=vec3(.043,.031,.095), blue=vec3(.215,.147,.83), lilac=vec3(.61,.63,1.);
const vec3 white=vec3(1.,.974,.875),gold=vec3(1.,.70,.25),red=vec3(.96,.259,.067);
const vec2 origin=vec2(.274,.456);
float aa(float d){return 1.-smoothstep(-.0008,.0008,d);}
float textAt(vec2 p,float row){
    if(any(lessThan(p,vec2(0.)))||any(greaterThan(p,vec2(1.)))) return 0.;
    return texture(letters,vec2(p.x,(row+p.y)*.2)).r;
}
float dots(vec2 p,float scale,float size){
    vec2 h=fract(rot(p,.785)*scale)-.5;
    return S(size+.07,size-.07,length(h));
}
float diamond(vec2 p,float size){
    p=sqrt(abs(p)/size);
    return S(1.025,.975,p.x+p.y);
}
float bar(float d,float r){return aa(abs(d)-r);}
float checks(vec2 p){return mod(floor(p.x)+floor(p.y),2.);}
void ribbon(inout vec3 col,vec2 p,float slope,float width,float top,float start,vec3 paper,vec3 ink,int style){
    float x=p.x;
    float depth=.17+.8*max(0.,x);
    float a=(t-start);
    float u=(log(max(.01,x+.52)/.71)/.895);
    float v=(p.y-top-x*slope)/(width*depth);
    float mask=aa(abs(v)-.5)*aa(x-1.65*S(0.,5.,a))*aa(.013-x);
    if(mask<.001)return;
    float edge=abs(v);
    vec3 c=paper;
    float z=u+.21*(1.-S(.0,6.,a))-.001*(a-9.);
    if(style==0){
        c=mix(c,gold,textAt(vec2((z-.005)*1.055,v*1.53+.465),0.));
        c=mix(c,ink,textAt(vec2(z*1.055,v*1.53+.51),0.));
    }else if(style==1){
        c=mix(c,ink,textAt(vec2(z*1.52-.055,v*1.38+.5),1.));
        c=mix(c,gold,diamond(vec2((z-.819)*4.,v),.49));
        c=mix(c,paper,diamond(vec2((z-.819)*4.,v),.245));
    }else if(style==2||style==3){
        c=mix(c,ink,textAt(vec2(z*1.17-.05,v*1.64+.5),float(style)));
    }else if(style==4){
        c=mix(c,ink,checks(vec2((u-t*.019)*20.,(v+.5)*3.)));
    }else{
        c=mix(c,ink,dots(p,117.,.33)*.8);
        c=mix(c,white,diamond(vec2((fract((u-t*.016)*5.)-.5)*2.,v),.43));
    }
    c=mix(c,ink,aa(.476-edge));
    c=mix(c,gold,aa(.492-edge));
    col=mix(col,c,mask);
}
vec3 arcade(vec3 c,vec2 p){
    // Constellation above an inclined, receding checker floor.
    float y=p.y-.054;
    float z=.21/max(.001,y);
    vec2 tile=vec2(p.x*z*8.,z*2.+.052*t);
    float line=min(abs(fract(tile.x)-.5),abs(fract(tile.y)-.5));
    float floorMask=S(.03,.135,y)*S(1.,6.,t);
    vec3 floorCol=mix(black,blue*.62,checks(tile+.5));
    floorCol+=lilac*.52*aa(line-.012);
    floorCol+=gold*.84*bar(p.x-.44*y,.0015);
    c=mix(c,floorCol,floorMask*.91);
    vec2 d=p-vec2(.038,.028);
    float radius=length(d);
    c+=lilac*.32*dots(d,106.,.32)*S(.73,.21,radius)*S(.08,.35,radius)*S(1.,7.,t);
    c+=gold*.78*bar(radius-.376-.0017*t,.0017)*S(2.,8.,t);
    for(int k=0;k<3;k++){
        vec2 r=rot(d,1.08+.29*float(k));
        ribbon(c,r,.04,.065,.0,2.+float(k),blue,white,k==1?4:5);
    }
    ribbon(c,d,-.506,.067,-.081,3.7,white,blue,4);
    ribbon(c,d,-.328,.226,-.054,1.1,blue,white,1);
    ribbon(c,d,-.142,.084,-.031,3.,black,white,2);
    ribbon(c,d,.022,.269,.0,2.,white,blue,0);
    ribbon(c,d,.216,.086,.036,4.,black,gold,3);
    ribbon(c,d,.302,.068,.054,3.,blue,white,5);
    ribbon(c,d,.46,.096,.071,6.,white,blue,4);
    vec2 q=rot(-p,-.13);
    ribbon(c,q,.75,.22,.02,1.,white,blue,4);
    ribbon(c,q,.33,.24,0.,3.,blue,lilac,5);
    ribbon(c,q,-.45,.19,.0,4.,black,gold,4);
    float spin=mod(atan(d.y,d.x)/TAU+.37-.012*t,1.);
    c=mix(c,gold,S(6.,11.,t)*bar(radius-.386-.0017*t,.006)*aa(.81-spin));
    c=mix(c,white,S(6.,11.,t)*bar(radius-.386-.0017*t,.014)*aa(fract(spin*48.)-.075));
    return c;
}
vec3 aureole(vec3 c,vec2 p){
    // A broken sun beneath the standing sprite, seen in perspective.
    float show=S(.6,6.,t);
    vec2 q=(p+vec2(.03,-.21))*vec2(.94,1.93);
    float r=length(q);
    float theta=atan(q.y,q.x);
    float ring=r-.039*t;
    float sector=mod(theta*10./PI+.021*t,1.);
    float u=.49+.18*cos(theta*5.+.06*t);
    vec3 foil=mix(vec3(.20,.037,.083),red,dots(q*vec2(1.,.518),121.,u*.57));
    c=mix(c,foil,show*aa(abs(r-.53)-.16)*aa(.06-sector));
    c+=gold*(bar(r-.70,.003)+bar(r-.354,.003)+bar(r-.785,.001))*show;
    c=mix(c,gold,show*aa(.045-sector)*bar(r-.741,.021));
    c+=gold*.56*aa(abs(sin(theta*10.+.066*t))-.015)*bar(r-.243,.122)*show;
    // Diagonal portrait, intercepted by the same line as the foreshortened blade.
    vec2 b=rot(p,.273);
    float a=b.x,v=b.y;
    float open=S(2.,8.,t);
    float drift=.06*(1.-S(2.,12.,t))-.001*t;
    float panel=aa(abs(v-.272)-.174)*aa(.046-a)*aa(a-1.75*open);
    vec2 port=vec2(.537,.438)+vec2((a-.72+drift)*.27,(v-.264)*.45);
    vec4 eye=texture(face,port);
    float value=lum(eye.rgb);
    vec3 faceInk=mix(black,vec3(.71,.108,.058),S(.23,.63,value));
    faceInk=mix(faceInk,gold,S(.682,.79,value));
    faceInk=mix(faceInk,white,S(.801,.90,value));
    faceInk*=1.-.18*dots(b,103.,.326);
    faceInk=mix(faceInk,black,bar(abs(v-.272)-.17,.008));
    faceInk=mix(faceInk,gold,bar(abs(v-.272)-.172,.002));
    c=mix(c,faceInk,panel);
    // Opposing print bands, one carrying the character's title.
    float shape=aa(abs(v+.168)-.081)*aa(a-1.56*S(1.,7.,t));
    vec3 band=mix(red,gold,checks(vec2(a*14.-t*.09,v*14.))*.5);
    band=mix(band,black,aa(a-.744));
    band=mix(band,white,textAt(vec2((a-.102-drift)/.59,(v+.166)/.126+.5),1.));
    band=mix(band,white,bar(abs(v+.168)-.078,.002));
    c=mix(c,band,shape);
    vec2 k=rot(p,.049)-vec2(0.,.53);
    float e=k.y+.112*sin(k.x*2.7+.04*t);
    vec3 low=mix(black,white,textAt(vec2((k.x-.31+drift)/.79,e/.076+.52),0.));
    low=mix(low,gold,bar(abs(e)-.064,.002));
    c=mix(c,low,bar(e,.066)*aa(.14-k.x)*aa(k.x-1.75*S(4.,10.,t)));
    // Foiled silhouette of Shattered Star. Two gaps, four-point opening.
    float point=1.032*S(1.,8.,t)+.003*t;
    float dist=abs(v);
    float taper=.049-.013*a-.15*max(a-.849,0.);
    float head=aa(a-point);
    float cut=aa(min(abs(a+v*.84-.411),abs(a+v*.84-.76))-.011);
    c=mix(c,gold,bar(v,.071)*head);
    c=mix(c,black,bar(v,.065)*head);
    vec3 blade=mix(white,red,S(-.001,.001,v));
    blade=mix(blade,gold,bar(v,.006));
    c=mix(c,blade,aa(dist-taper)*head*(1.-cut)*aa(-a));
    c=mix(c,black,diamond((b-vec2(.176,0.))*vec2(.56,1.),.052));
    c=mix(c,white,bar(v,.014)*aa(a));
    vec2 end=b-vec2(point,0.);
    float rays=pow(max(0.,cos(atan(end.y,end.x)*14.+.02*t)),6.);
    c=mix(c,gold,aa(length(end)-.082-.139*rays)*open);
    c=mix(c,black,diamond(end,.161)*open);
    c=mix(c,white,diamond(end,.124)*open);
    c=mix(c,red,diamond(end,.068)*open);
    // A strip of check silk catches up with the point, then peels away.
    float wave=v+.076+.043*sin(10.*a-.27*t);
    float flag=S(.52,.61,a)*aa(a-point+.082)*S(6.,11.,t);
    c=mix(c,gold,bar(wave,.026)*flag);
    c=mix(c,mix(white,black,checks(vec2(a*41.-.24*t,(wave+.022)*44.))),bar(wave,.022)*flag);
    for(int i=0;i<9;i++){
        float k=float(i);
        vec2 h=h3(29.+k).xy;
        vec2 coin=p-vec2(-.47+1.62*h.x,-.52+1.1*h.y);
        coin.y+=.004*(t-9.)*(h.x+.7);
        float rad=(.012+.021*h.y)*S(2.+k,7.+k,t);
        if(rad>.001)c=mix(c,gold,diamond(rot(coin,.33*k+.073*t),rad));
    }
    return c;
}
void main(){
    vec2 p=(uv-origin)*ASP;
    vec3 old=texture(ground,uv).rgb;
    vec3 c=mix(old,black,S(2.,8.,t)*.99);
    float open=S(.72,4.,t);
    c=mix(c,mode==0?arcade(c,p):aureole(c,p),open);
    // Keep the actual character at the battle position, clear the HP and card UI.
    float area=aa(abs(p.x+.067)-.099)*aa(abs(p.y-.082)-.149);
    float hero=area*S(.138,.32,lum(old.bgr)+max(0.,old.b-old.g)*2.);
    vec3 edge=mode==0?lilac:gold;
    float flash=t-(mode==0?19.:14.);
    float stay=S(1.9,-.95,flash);
    c=mix(c,black,.88*bell(length((p+vec2(.068,-.081))*vec2(1.7,1.))/.176)*open*stay);
    vec2 base=(p+vec2(.07,-.222))*vec2(.71,5.);
    c+=edge*(.6*bar(length(base)-.085,.002)+.46*bell(length(base)/.067))*open*stay;
    c=mix(c,mix(old*(1.+.08*open),white,S(-2.,.2,flash)),hero*stay);
    c+=edge*.84*bell(flash/1.28)*bell(length((p+vec2(.062,-.071))*vec2(1.62,1.))/.18);
    float pulse=bell((t-4.)/1.6);
    c+=edge*(.89+.37*pulse)*star(p,.052+.07*pulse)*open;
    c+=white*.19*bell(length(p)/.044)*open;
    c+=.034*(hash(floor(uv*resolution))-.5)*open;
    color=vec4(c,1.);
}
