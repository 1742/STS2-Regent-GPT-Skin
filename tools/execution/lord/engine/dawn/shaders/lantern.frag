#version 330
#include "common.glsl"
#include "nocturne.glsl"
uniform sampler2D BG;
uniform sampler2D cel;
uniform float direct;
uniform float kick;
uniform float plain;
uniform float backlight;
uniform float skylight;
uniform float contrast;
uniform float relief;
uniform float under;
uniform float band;
uniform float blade;
uniform float warm;
uniform vec2 key;
uniform vec2 focus;
uniform vec2 guard;
uniform vec2 point;
uniform float age;
uniform float film;
uniform float glimmer;
uniform float eyetilt;
uniform float eyeSize;
uniform float shade;
uniform float contact;
uniform float clarity;

float alpha(vec2 u){return texture(cel,u).a;}
void main(){
    vec4 plate=texture(cel,uv);
    vec3 f=plate.rgb/max(.001,plate.a);
    float a=plate.a;
    if(plain>.5){
        vec3 gray=mix(vec3(.263,.254,.339),vec3(.472,.47,.567),1.-dot(uv-.5,uv-.5)*1.5);
        color=vec4(mix(gray,f,a),1.);
        return;
    }
    vec3 bg=texture(BG,uv).rgb;
    vec2 q=(uv-focus)*ASP;
    float hot=exp(-dot(q,q)*10.);
    vec2 s=(key-uv)*ASP;
    float radial=1./(1.+dot(s,s)*4.);
    vec2 dir=s/max(.003,length(s));
    vec2 perp=vec2(dir.y,-dir.x);
    vec2 shift=dir/ASP;
    float edge=0., wrap=0.;
    vec3 reflected=vec3(0.);
    for(int i=0;i<12;i++){
        float k=(float(i)+.5)/12.;
        float n=float(i)*2.399963;
        vec2 vec=(cos(n)*perp+sin(n)*dir)/ASP;
        float t=.001+.029*relief*k*k;
        float x=alpha(uv+t*(.52*shift+.55*vec));
        edge+=(1.-x)/12.;
        wrap+=alpha(uv+t*vec)/12.;
        reflected+=texture(BG,uv+vec*t*2.).rgb/12.;
    }
    float razor=1.-alpha(uv+shift*.0024*relief);
    float strand=smoothstep(.07,.68,edge);
    float l=lum(f);
    float skin=S(.037,.12,f.r-f.b)*S(.48,.82,l);
    if(film>.5){
        // Average over only contiguous, similarly coloured cel paint before classifying.
        vec3 dye=vec3(0.);
        float count=0.;
        for(int i=0;i<12;i++){
            float t=float(i)*2.4;
            vec2 v=vec2(cos(t),sin(t))*(.002+.00076*float(i))*relief;
            vec4 sampleCel=texture(cel,uv+v/ASP);
            float weight=sampleCel.a*S(.2,.042,distance(f,sampleCel.rgb));
            dye+=weight*sampleCel.rgb;
            count+=weight;
        }
        vec3 pigment=(dye+f)/(1.+count);
        skin=S(.066,.119,pigment.r-pigment.g)*S(.46,.82,lum(pigment))*S(.09,.128,pigment.r-pigment.b);
        if(clarity>.5)skin=S(.053,.084,pigment.r-pigment.g)*S(.46,.76,lum(pigment))*S(.043,.083,pigment.r-pigment.b);
    }
    vec3 blue=vec3(.58,.633,.955)+.07*hot;
    vec3 night=mix(blue,vec3(.89,.80,.98),skin*.75);
    vec3 gold=vec3(1.075,.924,.787);
    vec3 tungsten=vec3(1.,.64,.226);
    float stripe=uv.y+.145*(uv.x-.5)-band-.065*(l-.55);
    if(film>.5){
        // Chiseled light catches the bridge, cheek and projecting edge before the neck.
        stripe=uv.y+.216*(uv.x-.5)-band+.027*skin+.018*edge+.039*(l-.58);
        stripe+=.006*sin(uv.x*18.+.08*age);
    }
    float bounce=S(-.004-.005*film,.005+.004*film,stripe)*under;
    float grade=sat(warm+bounce);
    vec3 tint=mix(night,gold,grade);
    vec3 ink=max(vec3(0.),(f-.42)*contrast+.42);
    vec3 col=ink*tint*(.88+skylight+.078*hot);
    if(film>.5){
        vec3 pure=ink*mix(vec3(.673,.657,.928),vec3(.823,.773,.956),skin);
        vec3 lit=ink*mix(vec3(1.083,.959,.768),vec3(1.115,.971,.818),skin);
        float e=.926+skylight+.074*hot;
        col=mix(pure,lit,grade)*e;
        col+=kick*hot*vec3(.14,.123,.076);
        col+=bounce*vec3(.097,.032,.011);
        col*=1.-shade*(1.-.8*hot);
        col+=.157*under*vec3(1.,.54,.06)*bell(stripe/.041);
    }
    col+=vec3(.015,.012,.062)*(.8-.67*l);
    col+=kick*vec3(.39,.37,.63)*(.1+.9*edge)*(.65+.35*l);
    col=over(col,tungsten*(.095*bounce+.1*bell(stripe/.026)*under));
    col=over(col,reflected*(.14-.116*film+.34*strand)*(.25+.65*direct));
    col*=1.-backlight*(.61-.24*strand);
    vec3 fire=mix(vec3(.54,.68,1.),vec3(1.,.78,.39),sat(direct*1.85+.28*bounce));
    col+=fire*(.45*strand+.32*razor+.19*edge)*(.38+1.77*direct)*(.57+.39*radial);
    vec3 b=bg+fire*(.22+.57*direct)*wrap*(.85+.32*radial);
    if(penumbra>0.){
        col=phaseLight(col,f,skin,razor,edge,q,l);
        float still=S(-32.,-13.,cue)*S(1.,-8.,cue);
        b*=1.-vec3(.27,.23,.134)*still*penumbra;
    }
    vec3 outCol=mix(b,col,a);
    if(glimmer>0.){
        vec2 eye=rot(q,eyetilt)/max(.0001,eyeSize);
        vec2 sh=eye*vec2(1.8,1.);
        float cover=S(1.,.82,length(sh))*a;
        float wet=S(.35,.61,l)*cover;
        float ray=bell((eye.y+eye.x*.3+.02)/.12)*cover;
        vec3 glint=vec3(1.48,.91,.28)*(.143*ray+.263*wet*bell((length(sh)-.57)/.17));
        glint+=vec3(1.,.97,.737)*(1.19*star(eye+vec2(.205,.22),.335)+.64*bell(length(eye-vec2(.225,.104))/.079))*cover;
        outCol+=glimmer*glint;
        outCol+=glimmer*vec3(1.,.64,.35)*bell(q.y/.0016)*bell(q.x/.112)*.195;
        outCol+=glimmer*vec3(.11,.063,.022)*bell(length(q)/.098);
    }
    vec2 r=(uv-guard)*ASP;
    vec2 line=(point-guard)*ASP;
    float h=sat(dot(r,line)/max(.00001,dot(line,line)));
    float d=length(r-h*line);
    if(blade>0.){
        outCol+=vec3(1.,.83,.56)*blade*(.14*bell(d/.069)+.43*bell(d/.021)+.36*bell(d/.005));
        outCol+=blade*vec3(1.,.82,.5)*star(rot(r,.3),.077);
    }
    color=vec4(outCol,1.);
}
