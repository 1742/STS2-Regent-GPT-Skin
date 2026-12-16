#version 330
#include "common.glsl"
uniform sampler2D previous,figure,sky;
uniform vec2 pivot,point,source;
uniform float mag,f,mouth;
uniform int hasPin;
float alpha(vec2 sh){return texture(figure,uv+sh*mag/ASP).a;}

void main(){
    vec3 lit=texture(previous,uv).rgb;
    vec4 p=texture(figure,uv);
    float b=p.a;
    vec3 guide=(p.rgb/max(.001,b));
    float Y=lum(guide);
    vec2 s=(source-uv)*ASP;
    vec2 side=normalize(s+vec2(.001,-.149));
    vec2 tangent=vec2(side.y,-side.x);
    float white=S(.57,.848,Y);
    float left=0.,right=0.,rim=0.;
    for(int i=0;i<11;i++){
        float k=float(i)/10.;
        float a=float(i)*2.399963;
        vec2 d=(sin(a)*side+cos(a)*tangent);
        float step1=.003+.025*k*k;
        left+=(1.-alpha(step1*(vec2(-.65,-.43)+d*.58)))/11.;
        right+=(1.-alpha(step1*(side+d*.53)))/11.;
        rim+=alpha(d*step1)/11.;
    }
    float edge=1.-alpha(.0041*side);
    float backedge=1.-alpha(.0024*vec2(-.71,-.45));
    vec3 blue=vec3(.333,.477,1.);
    vec3 silver=vec3(.773,.863,1.);
    vec3 hot=vec3(1.24,.531,.146);
    vec3 cream=vec3(1.184,.883,.524);
    float forge=S(197.,204.,f);
    float growth=S(226.,256.,f);
    float wind=S(252.,271.,f);
    float charge=S(173.,179.,f)*S(188.,182.,f);
    float cold=S(171.,186.,f)*S(233.,192.,f);
    vec3 corona=mix(silver,mix(cream,hot,.48),forge);
    vec3 surface=lit;
    if(f<206.){
        surface*=1.055;
        surface+=vec3(.062,.058,.062)*white*(.5+.71*cold);
        surface+=blue*(.51*left+.12*backedge)*(.47+.49*cold);
        surface+=corona*(right*.292+.129*edge)*(.51+.44*cold+.27*forge);
    }else{
        // Salvage pale values on the cold side; let the facing edge ignite first.
        float factor=dot((uv-pivot)*ASP,side);
        float bend=.57+.43*bell((factor-.12)/.52);
        float second=S(240.,269.,f);
        surface+=blue*(.238*left+.153*backedge)*(.86-.39*growth);
        surface+=cream*.087*white*(1.-growth);
        surface=mix(surface,vec3(.052,.022,.074)+surface*vec3(.68,.41,.48),second*(1.-max(right,edge*.86))*.79);
        surface+=mix(hot,cream,growth*.61)*(.827*right+.363*edge)*(.413+.87*growth)*bend;
    }
    vec2 chord=(point-pivot)*ASP;
    vec2 q=(uv-pivot)*ASP;
    vec2 a=normalize(chord);
    float u=dot(q,a)/length(chord);
    float d=dot(vec2(-a.y,a.x),q);
    float width=mag*(.022-.019*sat(u));
    float inlay=S(-.074,.09,u)*S(1.028,.951,u)*S(width*1.6+.0012,.0,abs(d));
    float glow=.0,head=.0;
    if(hasPin>0&&f<=182.){
        float fac=(f-173.)/9.;
        float glint=.764-.324*sin(fac*3.97);
        float slit=S(.0,.029,u)*S(1.057,.978,u);
        float l=.3+1.27*bell((u-glint)/.084);
        surface=mix(surface,surface*vec3(1.12,1.147,1.08)+vec3(.073,.085,.108),inlay);
        surface+=silver*inlay*charge*l*.35;
        head=charge*bell((u-glint)/.087)*bell(d/.029)*.13*slit;
    }
    if(f>=191.&&hasPin>0){
        float x=.076+1.02*S(198.,206.,f);
        if(f>220.)x=1.11-1.34*S(227.,241.,f);
        float travel=bell((u-x)/.171);
        vec3 polished=vec3(.272,.187,.451)*Y+.273*white*silver;
        polished=mix(polished,vec3(.846,.574,.558),.323*growth+.267*white);
        surface=mix(surface,polished,.36*inlay);
        surface+=cream*inlay*(.33*growth+forge*.93*travel);
        float gleam=S(.31,.86,white+edge);
        vec2 offset=q-chord*clamp(x,.031,.998);
        float glimmer=forge*S(-.14,.24,x)*S(1.38,1.,x);
        glow=glimmer*star(rot(offset,.214),.039*mag);
        head+=glimmer*.136*bell(length(offset)/(.044*mag));
    }
    vec3 result=mix(lit,surface,b);
    result+=corona*(head+glow*.57);
    result+=vec3(.184,.144,.199)*rim*(1.-b)*cold;
    color=vec4(result,1.);
}
