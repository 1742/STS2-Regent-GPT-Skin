// Split the v334 zenith-ring shot into a clean print and live enemy coordinates.
// f = 193..210 on that timeline, or 158..175 in Marquee.
uniform bool mapping;
uniform sampler2D printFrame;
const vec3 nightInk=vec3(.046,.029,.084), plum=vec3(.125,.065,.194);
const vec3 metalGold=vec3(1.,.753,.298);
vec4 subjectMap(vec2 p,float size,float opacity,float code){
    // Camera's 808/1024 subject width with the runtime's 6% clear border.
    vec2 q=p/(size*.884)+.5;
    if(opacity<=0. || squareIn(q)<.5)return vec4(0.);
    return vec4(q,opacity,code/255.);
}

void main(){
    if(f>=203.){
        // The spray and stars are already correct in Marquee. Replace the
        // entire sample medallion interior, including the inverted flashes.
        int j=int(f)-203;
        float r=j==0?.227:(j<4?.267:.311);
        vec2 origin=j==0?vec2(.505,.457):vec2(.505,j<4?.542:.55);
        vec2 p=(uv-origin)*ASP;
        float inside=mask(length(p)-r);
        vec3 paper=(j==4||j==5)?W:(j==6?plum:P);
        vec3 base=mix(texture(printFrame,uv).rgb,paper,inside);
        float code=j<4?13.:(j==6?15.:14.);
        color=mapping?subjectMap(p,2.*r,inside,code):vec4(base,1.);
        return;
    }
    vec2 aim=vec2(.534-.016*S(195.,203.,f),.498-.044*S(191.,201.,f));
    float lens=.405+.016*(1.-S(193.,197.,f))+.033*S(198.,203.,f);
    vec2 p=(uv-aim)*ASP;
    float radius=lens*.536;
    float r=length(p);
    float tick=abs(fract(atan(p.y,p.x)/TAU*108.)-.5);
    float ticks=bar(tick,.059)*S(radius-.004,radius,r)*S(radius+.041,radius+.032,r);
    float frame=max(bar(r-radius,.004),bar(r-radius+.014,.0017));
    float shade=dots(uv*ASP,.531,.009)*S(.62,.03,uv.y);
    vec3 base=mix(nightInk+vec3(.026,.016,.046)*shade,plum,mask(r-radius));
    base=mix(base,metalGold,max(frame,.58*ticks));
    vec4 coords=subjectMap(p,lens,1.,11.);
    float level=.39*lens+.01;
    float y=p.y-level;
    if(y>=0.){
        // Only the reflected halves move apart. There is no downward strike.
        float grow=S(193.,197.,f), release=S(197.,202.,f);
        float noiseX=noise(vec2(floor(y*275.)*.53,.138*f));
        float wobble=(noiseX-.5)*(.008+y*.112)*(.65+.71*grow);
        vec2 c=rot(vec2(p.x+wobble,level-y),.255);
        vec2 m=c-sign(c.y)*vec2(-.128,.061)*release;
        vec2 reflected=rot(m,-.255);
        float clip=mask(-m.y*sign(c.y));
        float reflection=bar(length(reflected)-.209,.0023)*clip;
        base=mix(nightInk,metalGold*.39,reflection);
        float trail=stillWater(vec2(uv.x-aim.x,y),f*.11)*S(.17,.005,y);
        base=max(base,metalGold*trail*(.25+.54*release));
        float wake=bar(length(vec2(p.x,y*8.))-.093-1.25*release,.004)*grow;
        base=mix(base,metalGold,wake);
        float glint=(.93+.07*sin(y*318.))*(1.-.38*S(.41,.91,noiseX)*release);
        coords=subjectMap(reflected,lens,clip*(1.-wake)*glint,12.);
    }
    float seam=bar(y,.00135);
    coords.b*=1.-seam;
    color=mapping?coords:vec4(mix(base,P,seam),1.);
}
