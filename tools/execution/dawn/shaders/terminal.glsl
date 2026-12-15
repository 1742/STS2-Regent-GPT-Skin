// The reverse angle. Pin the hand and tip, solve the projected crystal plane
// between them. A uniform lift of the handle in image space would bend this blade.
#include "mineral.glsl"
uniform sampler2D icon;
uniform float span;

vec4 enamel(vec2 p, float px){
    float wave=S(4.,18.,tick);
    float lean=.249-.162*wave;
    float g=23.64+1.18*wave;
    float v=(p.x-g)/(span-g);
    float u=v/(1.+lean*(1.-v));
    float angle=.309*cos(wave*PI)+.023*sin(tick*.189);
    float depth=.317+.057*wave+.051*sin(wave*3.14);
    float y=p.y*(1.+lean*u)/(depth*cos(angle));
    float x=165.+832.*u+sin(angle)*y*.23;
    vec2 uv0=vec2(x/1000.,.5+y/160.);
    if(x<85.||x>1001.||abs(y)>79.)return vec4(0.);
    vec4 s=texture(icon,uv0);
    if(rev<120.)return vec4(s.rgb*s.a,s.a);
    if(rev>=121.&&x<190.)return vec4(s.rgb*s.a,s.a);
    vec2 q=vec2(x-165.,y);
    float cut1=x+1.1*y;
    float cut2=x+1.065*y;
    float steel=min(min(max(488.-cut1,cut1-502.),max(714.-cut2,cut2-727.)),widthAt(x)-abs(y));
    float drill=voidStar(q-vec2(62.,0.), vec2(34.,22.),vec2(6.4,5.47));
    steel=min(min(steel,x-165.),drill);
    float aa=clamp(px*1.87,.11,1.647);
    float body=feather(-steel,aa);
    vec3 shine=mix(vec3(.859,.738,.937),vec3(.976,.941,1.),S(1.,-1.,y));
    float crease=fract((x+y*2.62)/125.);
    vec3 enamel0=mix(shine,s.rgb,s.a*(rev>=121.?.658:.37));
    enamel0+=vec3(.064,.058,.051)*step(.57,crease);
    enamel0+=vec3(.064,.029,-.053)*sin(2.8*wave+.0037*x)*step(y,0.);
    float inset=min(abs(cut1-502.),abs(cut2-727.));
    enamel0=mix(enamel0,vec3(.469,.321,.723),.729*bell(inset/2.1));
    enamel0+=vec3(.091,.102,.137)*bell(y/.965);
    enamel0=mix(enamel0,vec3(.527,.423,.826),.574*bell((drill-.62)/1.73));
    vec4 result=vec4(enamel0,1.)*body;
    if(x<168.){
        float stem=tri(vec2(x,y),vec2(92.,0.),vec2(138.,-22.),vec2(125.,0.));
        stem=min(stem,tri(vec2(x,-y),vec2(92.,0.),vec2(138.,-22.),vec2(125.,0.)));
        float notch=tri(vec2(x,abs(y)),vec2(109.,.0),vec2(133.,11.),vec2(124.,.0));
        stem=max(stem,-notch);
        vec3 gold0=mix(vec3(.956,.732,.277),vec3(1.,.948,.671),S(.0,-.84,y));
        vec3 gild=mix(gold0,vec3(.292,.189,.52),S(.0,1.,-stem-2.94));
        float arrow=feather(stem,aa);
        result=mix(result,vec4(gild,1.),arrow);
        float bar=feather(max(abs(y)-3.8,max(105.-x,x-165.)),aa);
        result=mix(result,vec4(gold0,1.),bar);
    }
    float star0=voidStar(q,vec2(32.,77.),vec2(11.,10.));
    vec3 trim=gilded(q,.039,aa,vec3(.941,.76,.393));
    return mix(result,vec4(trim,1.),feather(star0,aa));
}
