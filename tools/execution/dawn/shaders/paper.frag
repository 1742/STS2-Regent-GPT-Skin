#version 330
#include "common.glsl"
uniform sampler2D folded;
uniform sampler2D layer;
uniform sampler2D actor;
uniform vec2 mark;
uniform float height;
uniform float age;
uniform float kind;
uniform float clock;
uniform float onset;
uniform float paper;
uniform float halo;
uniform vec2 flare;
uniform vec2 iris;
uniform float breath;
uniform float visible;
uniform float lightScale;

vec4 bird(vec2 p){
    vec4 v=texture(folded,p);
    float e=0.;
    vec2 d=vec2(max(.00357,.98/(resolution.y*height)));
    for(int i=0;i<8;i++){
        float a=TAU*float(i)/8.;
        e=max(e,texture(folded,p+d*vec2(cos(a),sin(a))).a);
    }
    vec3 rim=vec3(.501,.227,.202);
    if(kind>2.5)rim=mix(vec3(.243,.145,.31),vec3(.447,.257,.21),.38);
    if(kind>4.5){
        rim=vec3(.994,.747,.443);
        v.rgb+=vec3(.118,.064,.021)*v.a;
    }
    float edge=e*(1.-v.a);
    return vec4(v.rgb+rim*edge,v.a+edge);
}
void main(){
    vec3 col=texture(layer,uv).rgb;
    vec2 p=(uv-mark)*ASP;
    vec4 fig=bird(p/max(.0001,3.929*height)+.5);
    float light=bell(length(p)/(.77*height));
    if(paper>.5){
        col=mix(col,vec3(.275,.203,.582),.41);
    }else{
        vec4 fg=texture(actor,uv);
        vec2 q=(uv-flare)*ASP/lightScale;
        vec2 delta=(uv-iris)*ASP/lightScale;
        vec3 gold=vec3(1.017,.647,.231);
        vec3 sun=vec3(1.2,1.105,.741);
        float scale=length(q);
        float u=bell((clock-23.)/2.91);
        float halo0=bell(scale/.073)*.29+.071*bell(scale/.183);
        float ray=star(rot(q,.218),.025+.063*onset);
        float edge=bell((q.y-.02*q.x)/.002)*bell(q.x/.147);
        float crease=bell((q.y+.26*q.x)/.0194)*bell(q.x/.663);
        float under=lum(fg.rgb)*fg.a;
        col+=visible*vec3(.143,.095,.061)*crease*(1.-.63*age);
        col+=gold*onset*(halo0+.284*edge)+sun*onset*(.46+.57*u)*ray;
        col+=sun*u*.411*bell(scale/.058);
        float mist=bell(length(p)/.173);
        float sweep=bell((p.y+.26*p.x)/.037);
        col+=gold*halo*(.19*mist+.231*sweep*bell(length(delta)/.392))*under;
        if(kind>2.5){
            float focal=bell(length(delta)/.47);
            float ray0=bell((p.y+.231*p.x)/.156);
            float cover=bell((p.y+.213*p.x+.023)/.043);
            float reflected=bell((p.y+.213*p.x+.083)/.012);
            float film=S(2.,15.,clock);
            float shade=.112*film+.196*halo*ray0+.113*halo*cover;
            col=mix(col,col*vec3(.893,.74,1.17)+vec3(.039,.022,.086),.57*film*(1.-fg.a)*bell(length(p)/.529));
            col=mix(col,col*vec3(.71,.386,.91)+vec3(.03,.013,.044),shade*fg.a);
            col+=halo*reflected*fg.a*focal*vec3(.119,.073,.021);
        }
        float iris0=bell(length(delta)/.036);
        float glimmer=star(delta+vec2(.009,-.007),.008+.007*halo);
        col+=breath*halo*(.165*gold*iris0+.543*sun*glimmer);
        float cut=bell(length(q)/.06);
        fig.rgb+=fig.a*onset*cut*sun*.276;
    }
    col*=1.-.127*light*age;
    col+=vec3(.136,.088,.053)*light*age;
    col=mix(col,col*(1.-fig.a)+fig.rgb,age);
    if(paper<.5)col+=fig.a*halo*(kind>=3.?.038:.088)*vec3(.89,.626,.417);
    color=vec4(col,1.);
}
