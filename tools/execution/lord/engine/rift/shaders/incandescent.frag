#version 330
#include "common.glsl"
uniform sampler2D image,actress,approved;
uniform vec2 iris, key0;
uniform float mag, roll, tilt, at;
uniform int style;
float amount(vec2 delta){
    return texture(actress,uv+delta/ASP).a;
}
void main(){
    vec3 c=texture(image,uv).rgb;
    vec4 source=texture(actress,uv);
    float a=source.a;
    float f=at;
    if(f<229.){
        vec2 q=rot((uv-iris)*ASP,-roll-tilt)*576./mag;
        vec2 v=(q+vec2(3.2,2.7))/vec2(12.72,32.4);
        float r=length(v);
        vec3 print=texture(approved,uv).rgb;
        float mask=smoothstep(.87,.995,a);
        float phase=S(205.,219.,f);
        float ash=bell((f-212.)/4.071);
        float globe=S(1.71,1.08,r);
        if(style==1){
            c=mix(c,print,mask*globe*.92);
        }else{
            vec3 pigment=source.rgb;
            float Y=lum(pigment);
            float wet=S(.06,.166,pigment.b-pigment.g)*S(.194,.51,Y);
            float slit=S(1.04,.59,length(q/vec2(3.04,16.74)));
            float y=v.y+(.19-.133*tilt)*v.x+.144*v.x*v.x;
            float clear=bell((r-.868)/.071);
            float eye=S(1.02,.868,r)*wet*(1.-.826*slit);
            float hit=S(206.,214.,f);
            float fracture=y-.729+1.03*S(205.,223.,f);
            float wick=bell((fracture-.162)/.139);
            vec3 knell=vec3(.921,.277,.138);
            vec3 honey=vec3(1.13,.836,.429);
            vec3 sheen=mix(knell,honey,hit);
            c=mix(c,print,mask*globe*.341);
            c+=sheen*ash*(wick*.341+.239*clear+.186*bell((v.x-.37)/.282))*eye;
            vec3 grade=c*vec3(1.013,.979,.93)+vec3(.013,-.013,-.026);
            float arc=S(207.,224.,f)*S(229.,225.,f);
            c=mix(c,grade,mask*arc*.748);
            float light=bell(length((uv-key0)*ASP)/.281);
            c+=vec3(1.077,.389,.114)*.132*light*hit;
            float dx=(uv.x-iris.x)*ASP.x;
            float dy=uv.y-iris.y;
            float rem=bell((dy+.172*dx)/.169);
            c+=vec3(.844,.471,.266)*rem*ash*.027;
        }
    }else{
        float level=1.-S(229.,248.,f);
        vec2 tot=key0-uv;
        vec2 side=normalize(tot*ASP+vec2(.025,-.053));
        float seen=.0;
        for(int i=0;i<9;i++){
           float x=(.117+float(i))/9.;
           vec2 d=vec2(cos(float(i)*2.399963),sin(float(i)*2.399963));
           seen+=(1.-amount((side+d*.366)*(.001+.031*x*x)))/9.;
        }
        float silver=S(.436,.783,lum(source.rgb));
        float direct=bell(length(tot*ASP)/.718);
        float soft=bell((uv.y-key0.y)/.381);
        float glow=seen*(.52+.48*silver)*(.339+.41*soft+.61*direct);
        vec3 tint=vec3(1.073,.468,.138);
        vec3 light=tint*(.509*glow+.249*silver*direct+.047*silver*soft);
        c+=light*level*a;
    }
    color=vec4(c,1.);
}
