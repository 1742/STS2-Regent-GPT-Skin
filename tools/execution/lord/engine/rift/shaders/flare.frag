#version 330
#include "common.glsl"
#include "../../rift/shaders/carousel.glsl"
#include "../../rift/shaders/gravity.glsl"
uniform sampler2D background;
uniform vec2 epicenter;
uniform int route;
uniform float columnShade;
uniform float horizon,realFrame;
uniform float atmosphere,intake,returning,touch,leak,chamber,tail,spire,burst;
const vec3 silver=vec3(.354,.55,.985);
const vec3 dusk0=vec3(.93,.136,.066);
const vec3 copper=vec3(1.,.383,.114);
const vec3 gold=vec3(1.13,.741,.283);
const vec3 fire=vec3(1.39,1.072,.516);
const vec3 hot=vec3(1.66,1.44,1.22);

float flicker(float x,float t){
    float a=noise(vec2(x*1.67+t*.23,t*2.67));
    float b=noise(vec2(x*6.9-t*.057,t*1.13));
    float c=noise(vec2(x*18.23,a*2.413+t*.86));
    return .557*a+.31*b+.214*c;
}
void main(){
    vec2 st=uv;
    vec2 q=(st-epicenter)*ASP;
    vec2 uv0=vec2(.584,epicenter.y);
    float f=realFrame;
    float r=length(q)+.0001;
    float h=st.y-horizon;
    float phase=(f-274.)/11.;
    vec2 dir=q/r;
    vec2 d=dir;
    vec2 p=(st-uv0)*ASP;
    float wide=route==1?1.23:route==2?.87:1.07;
    float pitch=route==3?-.157:.0;
    // A returning horizon slows, then falls through the lake.
    float x=p.x+p.y*pitch;
    float y=p.y;
    float a=abs(x);
    float b=abs(y);
    float ring=bell((r-.033)/.157);
    float heat=atmosphere;
    vec2 bent=st;
    vec2 toward=vec2(dir.x*.27,d.y);
    float redshift=bell((r-.317)/.127);
    bent+=intake*(toward*(.021*redshift+.035*ring))*vec2(.59,1.);
    bent+=touch*dir*bell((r-.26)/.136)*.027/ASP;
    vec2 lipDist=min(st,1.-st);
    bent=st+(bent-st)*smoothstep(vec2(0.),vec2(.13),lipDist);
    Gap rim=sheets(bent);
    vec3 image=texture(background,bent).rgb;
    float skyY=lum(image);
    float sleeve=exp(-abs(rim.dark)/.016);
    float fine=exp(-abs(rim.dark)*229.);
    float reach=bell((rim.s-.134)/.489);
    float lit=exp(-r*1.86);
    float horizonLight=exp(-abs(h)*12.);
    float tone=skyY+image.r*.19;
    float warm=S(.013,.294,image.r-image.b);
    float wall=wisps(vec2(rim.s*10.-.008*f,rim.dark*39.));
    float up=step(rim.h,(rim.upper+rim.lower)*.5);
    vec3 tint=mix(vec3(.193,.121,.36),vec3(.608,.259,.17),.354+.433*chamber);
    vec3 air=mix(vec3(.114,.064,.21),tint,heat);
    float fog=(.12+.43*wall+.173*horizonLight)*(.29+.71*heat)*atmosphere;
    vec3 close=mix(image*vec3(1.,.987,1.097),air,.236*fog);
    close+=silver*(sleeve*.114+.136*fine)*atmosphere*wall*(1.-warm);
    close+=dusk0*(.032+.173*heat*heat)*reach*fog;
    close+=vec3(.111,.044,.125)*horizonLight*(.22+.79*heat);
    // Near and far falloffs. An extra amber caustic darts across the far edge late.
    vec3 haze=vec3(.0);
    if(route>=4){
        close+=silver*atmosphere*.096*exp(-abs(rim.dark)/.012)*(.42+.73*wall)*(1.-warm);
        close+=copper*leak*(sleeve*.154+.302*fine)*(.271+.733*wall);
    }
    float g=exp(-r*r*7.27);
    float smoke=wisps(st*vec2(5.1,4.61)+dir*.37+vec2(-f*.0011,.0));
    float glow=exp(-abs(rim.dark)*6.42)*(.21+.73*wall);
    haze+=copper*(.181*glow*lit+.036*g+.32*lit*smoke*glow);
    haze+=gold*(.011*lit+.027*heat*heat)*(1.-up*.4);
    float streak=pow(sat(.62*noise(dir*11.4+f*.009)+.463*noise(dir*49.9)),3.31);
    haze+=vec3(1.,.578,.146)*streak*lit*heat*.268;
    haze*=heat*heat;
    float reflection=bell((h+.032)/.25)*bell(x/.42);
    haze+=gold*reflection*(.029+.29*streak)*leak;
    vec3 base=close+haze;
    float t=f*.04167;
    float pixel=1./resolution.y;
    float column=bell(x/.172);
    float wd=wide*(.002+.0087*spire+.066*burst+.024*tail);
    float wav=wisps(vec2(x*14.5,1.22*y-4.*phase));
    float shaft=a/(wd+.00007);
    float grain=flicker(x*54.,phase+.17*wav);
    float s=1.-.59*intake;
    float m=mix(1.,.36+.29*tone,intake);
    float rule=route==2?1.:route==1?.49:.84;
    // A cut in exposure travels out from the reflection, independent of brightness.
    vec3 burned=vec3(.19,.117,.27)*base.b+base.r*vec3(.478,.053,.0);
    base=mix(base,burned,rule*intake);
    float pulse=exp(-abs(y)*3.2);
    float fall=exp(-23.*abs(h));
    vec3 ray=vec3(0.);
    float channel=bell(x/(.0057+.142*burst+.094*tail));
    float body=bell(x/(.058+.112*burst+.066*tail));
    float glow0=bell(x/(.23+.27*burst))*bell((y-.141)/.44);
    float endY=horizon-uv0.y+.061;
    float lead=S(273.,276.,f);
    float follow=S(272.,276.,f);
    float down=S(endY*lead+.012,endY*lead-.013,y)*S(-.016,.0,y);
    float inv=S(endY*(1.-follow)-.06,endY*(1.-follow)+.02,y);
    float flash=bell((f-277.)/1.22);
    float outburst=S(274.,278.,f);
    float feed=1.-S(288.,301.,f);
    float plume=bell((y-.113)/.334);
    float mantle=bell((x-.003)/.036)*bell(y/.091);
    float crossray=bell(y/.0021)*exp(-abs(x)*3.);
    float vertical=exp(-2.4*abs(y-.11));
    float tw=bell((f-270.)/5.);
    float darkline=.0;
    if(route==1){
        // A distant wall divided into long columns of fire.
        float fl=flicker(p.x*85.+3.,phase);
        float root=mix(.01,.259,fl)*S(273.,277.,f);
        float boundary=S(.05,-.06,rim.dark-root);
        float rain=S(.489,.847,fl)*boundary*plume;
        vec3 curtains=gold*rain*(.55+1.77*chamber);
        ray+=curtains*(.257*leak+.674*burst);
        ray+=fire*pow(sat(grain+.14),2.31)*channel*2.715*spire;
        ray+=gold*body*spire*1.2*(.872+.17*wav);
        ray+=copper*glow0*(.511+.772*grain)*burst;
        ray+=hot*bell(a/(wd*.753))*(2.21+flash)*spire;
        ray*=.24+.76*down+.132*plume;
    }else if(route==2||route==4){
        float thin=bell((x-.00043*wav)/(.0016+pixel*.51));
        float shard=bell((x+.0012)/(.0038+.009*leak));
        float needle=bell((x-.00027)/(.0071+.0019*chamber));
        float filament=bell((abs(x)-.003+wav*.002)/(.001+pixel));
        float shadow=S(.0,.247,y);
        float parent=uv0.y+endY*.491;
        vec2 pair=p-vec2(.0,endY*.565);
        float tip=S(273.,276.,f);
        float notch=1.-S(.0,.84,abs(pair.y));
        float voidLine=.0029+.0071*sat(1.32*y);
        darkline=bell(x/voidLine)*intake*(.32*down+.86*inv);
        ray+=gold*thin*tw*1.04*inv;
        ray+=fire*filament*intake*(.86*down+.44*inv);
        ray+=copper*bell(x/.027)*(.374*down+.223*inv)*intake;
        ray+=fire*star(vec2(p.x,p.y-endY*lead)*vec2(1.,1.),.023)*down*intake;
        float inner=bell(shaft/(.313+.46*grain));
        float ribs=bell((shaft-.643-.52*grain)/(.103+.39*grain));
        float body0=pow(.284+.861*grain,2.87);
        float banks=bell(shaft*.38)*(.12+.72*body0);
        ray+=hot*spire*(1.69*inner+1.14*ribs+.83*body0*needle)*(.493+.797*plume);
        ray+=gold*spire*(1.1*banks+.68*channel)+copper*body*(.272+.447*grain)*spire;
        ray+=gold*body*(.714*flash+burst*1.07)*(.431+body0);
        ray+=gold*(.261*burst+.31*flash)*glow0;
        ray+=fire*(bell(a/max(pixel,wd*.34))*(.934+body0)+.36*shard)*spire;
        ray*=.46+.53*down+.21*pulse+.04*grain+.11*vertical;
    }else{
        float across=bell((rim.h-.016)/(.012+.124*spire));
        float seam=bell((rim.h-.016)/.006);
        float slat=exp(-abs(rim.h)/.137)*(1.-up*.236);
        vec2 widepoint=(vec2(rim.s,rim.h)-vec2(.232,.0));
        float angle=atan(widepoint.x,widepoint.y);
        float fan=flicker(angle*60.,phase);
        float blades=pow(sat(fan+.093),4.039);
        ray+=gold*slat*(.391*leak+.489*spire+blades);
        ray+=fire*across*(.69+1.013*grain)*spire;
        ray+=hot*seam*.44*(.585*leak+1.72*burst);
        ray+=gold*burst*(body+.83*blades)*plume;
        ray+=hot*channel*spire*grain*1.647+copper*body*(.42+.88*grain)*spire;
        ray+=fire*bell(shaft/.49)*2.18*spire;
        ray+=copper*glow0*.44*burst;
        darkline=bell(rim.h/.008)*intake*.61;
    }
    ray+=fire*crossray*(.173*leak+.491*spire);
    ray+=hot*mantle*(.24*tail+.761*flash);
    ray+=gold*streak*(.197*burst+.14*tail+.64*flash)*vertical;
    ray+=hot*glow0*(.087*tail+.51*flash);
    if(route>=4){
        float front=S(267.,275.,f);
        float seam=bell((x+.0037*wav-.001)/.0043);
        float precog=S(endY*(1.-front)-.024,endY*(1.-front)+.011,y)*S(endY+.011,endY-.009,y)*S(267.,271.,f);
        vec2 sub=p-vec2(0.,endY*(1.-front));
        ray+=gold*precog*(.39*seam+.213*bell(x/.018));
        ray+=hot*star(sub*vec2(1.,.47),.024)*intake*.77;
        darkline=bell(x/.004)*precog*intake*.814;
        float silence=S(261.,273.,f)*S(276.,274.,f);
        base*=vec3(1.,1.,1.)-.219*silence*vec3(.96,1.13,.71);
        base+=gold*bell(x/.036)*bell((y-endY*(1.-front))/.017)*silence*.437;
        float shutter=S(277.,281.,f)*(.5+.5*tail);
        float curtains=flicker(136.*p.x+2.7,phase+.027*wav);
        float z=S(.9,.0,abs(y))*bell(x/.38);
        vec3 firefly=gold*pow(sat(curtains),7.)*shutter*(.747+.63*wav)*z;
        ray+=firefly*.97;
        float D=S(.014,.128,a);
        float cut=S(277.,282.,f)*S(294.,289.,f);
        ray*=1.-cut*(.348-.089*wav);
        float crease=bell((a-.069)/.015)*bell(y/.497);
        base+=gold*crease*(.077+grain*.234)*cut;
        base*=1.-.223*D*cut;
        // Near and remote edges differ in color when the air goes opaque.
        float facing=bell((y-.142)/.344)*exp(-abs(x)*2.37);
        base+=copper*spire*atmosphere*facing*.304;
    }
    if(columnShade>.0){
        float after=S(277.,282.,f);
        float edge=bell(x/.038);
        float heel=S(-.235,.06,h);
        float smoke=bell(x/.27)*heel;
        float k=1.-(.448+.178*heel+.163*smoke-.081*edge)*after;
        ray*=mix(1.,k,columnShade);
        base*=1.-columnShade*.253*after*smoke;
        ray.b*=1.-.314*after*columnShade;
        ray.g*=1.-.128*after*columnShade*(1.-.74*edge);
    }
    vec3 sum=base+ray;
    sum=mix(sum,vec3(.011,.003,.019),sat(darkline));
    color=vec4(sum,1.);
}
