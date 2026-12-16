#version 330
#include "common.glsl"
#include "pencil.glsl"
#include "poise.glsl"
uniform sampler2D baseTex;
uniform sampler2D cleanTex;
uniform float sharpen;
uniform vec3 screen;
uniform float mag;
uniform float roll;
uniform vec2 center;
uniform vec2 keyhole;
uniform vec4 strand;
uniform vec4 farewellLine;
uniform vec2 glanceAt;
uniform vec3 brush;
uniform float hush;

vec4 foreground(vec2 st){
    vec3 v=mix(texture(baseTex,st).rgb,texture(cleanTex,st).rgb,sharpen);
    if(any(lessThan(st,vec2(.000001)))||any(greaterThan(st,vec2(.999999)))) return vec4(0.);
    // Green minus red is the cleanest chroma axis on this palette including the gold filigree.
    float beta=sat((v.g-v.r+.036)/(max(.39,screen.g-screen.r)+.036));
    float a=1.-S(.046,.927,beta);
    vec3 fg=clamp((v-screen*beta)/max(.13,1.-beta),.0,1.);
    fg.g=min(fg.g,fg.r+.008);
    fg.b=min(fg.b,fg.r+.30);
    return vec4(fg*a,a);
}
void main(){
    vec2 st=rot((uv-center)*ASP,-roll)/mag/ASP+.5;
    // Keep small high-contrast tips and the green gaps between them from vibrating.
    vec2 px=dFdx(st),py=dFdy(st);
    if(mag>.83){
        color=.5*(foreground(st+.18*px+.23*py)+foreground(st-.18*px-.23*py));
    }else{
        vec4 sum=vec4(0.);
        for(int i=0;i<3;++i)for(int j=0;j<3;++j){
            sum+=foreground(st+(float(i)-1.)*px*.33+(float(j)-1.)*py*.33);
        }
        color=sum/9.;
    }
    if(lips.w>.0||wash>.0)color=pencil(color,st);
    if(breathMark>0.){
        vec2 diff=st*vec2(1024.,576.)-handLip.xy;
        vec3 blank=color.rgb;
        if(abs(diff.x)<20.&&abs(diff.y)<15.){
            vec3 a=foreground(st+vec2(.0,(5.77-diff.y)/576.)).rgb;
            vec3 b=foreground(st-vec2(.0,(5.77+diff.y)/576.)).rgb;
            blank=mix(b,a,sat(.5+diff.y/11.54));
        }
        color=poise(color,st,blank);
    }
    if(hush>.0&&color.a>.97){
        vec2 xy=st*vec2(1024.,576.);
        vec2 p=rot(xy-farewellLine.xy,-farewellLine.w);
        float u=p.x/farewellLine.z;
        float taper=sqrt(sat(1.-u*u));
        float aa=clamp(.63*length(fwidth(xy)),.33,.891);
        float lift=hush*(.76+1.83*S(.03,1.,u));
        float edges=p.y+lift*u*u-.381*hush;
        float line=S(.59*taper+aa,.59*taper-aa,abs(edges))*S(.06,.492,taper);
        if(abs(p.x)<14.&&abs(p.y)<7.){
            float mask=S(1.5,1.03,abs(u))*S(4.17,1.8,abs(p.y));
            vec3 fill=foreground(st+vec2(.0,4.7/576.)).rgb;
            color.rgb=mix(color.rgb,fill,mask*sat(hush*1.26)*S(.588,.78,fill.r));
            color.rgb=mix(color.rgb,vec3(.449,.173,.318),line*(.294+.341*hush));
        }
        vec3 spec=brush.x>0.?brush:vec3(1.,7.71,.183);
        vec2 delta=rot(xy-glanceAt,-spec.z);
        float d=abs(delta.x)+1.36*pow(abs(delta.y)/spec.y,1.56);
        float iris=S(.019,.069,color.b-color.r)*S(.21,.44,color.b);
        color.rgb=mix(color.rgb,min(color.rgb,vec3(.184,.092,.319)),iris*.591*spec.x*S(1.33+aa,1.33-aa,d));
    }
    if(keyhole.x>1.&&color.a<1.){
        // Permit the lock crossing behind the crystal to show through the cutout.
        // The key is part of the actor plate and travels through both exports.
        vec2 h=st*vec2(1024.,576.)-keyhole;
        vec2 pr=rot(h,.284);
        float lensShape=S(22.3,20.6,abs(pr.x)+abs(pr.y)*1.037);
        float y=h.y-strand.w*h.x-.0027*h.x*h.x;
        float cover=S(strand.x-.57,strand.x+.63,y)*S(strand.y+.61,strand.y-.58,y);
        float line=S(strand.z-.73,strand.z+.57,y);
        vec3 silver=mix(vec3(.845,.801,.905),vec3(.614,.555,.718),line);
        float fill=lensShape*cover;
        color+=vec4(silver,1.)*fill*(1.-color.a);
    }
}
