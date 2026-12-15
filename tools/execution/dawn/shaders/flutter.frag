#version 330
#include "common.glsl"
uniform sampler2D negative,cover;
uniform vec2 center,wrist,size,origin;
uniform vec4 cloth;
uniform float tick,mag,roll,rev,gain;
float heightAt(float x) {
    // Local cubic upper edge of the light skirt. Values at 632, 672, 712, 752.
    float u=(x-632.)/40.;
    return dot(cloth,vec4(-(u-1.)*(u-2.)*(u-3.)/6.,u*(u-2.)*(u-3.)/2.,
                         -u*(u-1.)*(u-3.)/2.,u*(u-1.)*(u-2.)/6.));
}
void main(){
    vec4 a=texture(negative,uv);
    vec2 p=rot((uv-center)*ASP,-roll)*1080./mag+vec2(960.,540.);
    vec2 at=(p-origin)/size;
    if(any(lessThan(at,vec2(.011)))||any(greaterThan(at,vec2(.989)))){color=a;return;}
    float px=1080./(mag*resolution.y);
    vec2 i=rot(vec2(1.,0.),-roll)*px;
    vec2 j=vec2(-i.y,i.x);
    vec4 paint=vec4(0.);
    float shadow=0.;
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
        vec2 h=(i*float(x)+j*float(y))*.341;
        paint+=texture(cover,at+h/size)/9.;
        shadow+=texture(cover,at+(h*2.51+vec2(1.,-3.81))/size).a/9.;
    }
    // Mark the passing strand as foreground. Do not cover the cuff or dark hem.
    float hem=heightAt(p.x);
    float skirt=S(hem-1.55,hem+1.55,p.y);
    float light=S(.694,.914,a.r/max(.12,a.a));
    float mask=gain;
    if(tick<13.)mask*=mix(1.,light,S(.15,.74,a.a));
    float gap=S(hem-11.,hem+1.,p.y);
    if(rev<134.){
        mask*=a.a*light*(.24+.76*gap);
    }
    if(rev>=135.){
        float material=light*S(.14,.87,a.a);
        mask*=material*(.585+.415*gap);
        if(tick<13.)mask*=S(720.,708.,p.x);
        if(rev>=137.)mask*=S(hem-9.9,hem-1.42,p.y)+.39*S(hem-1.42,hem-9.9,p.y);
    }
    if(tick>=14.&&rev==134.){
        vec2 r=p-wrist;
        float gate=S(4.,10.,r.y)*S(54.,48.,r.y)*S(2.,-7.,r.x)*S(-88.,-79.,r.x);
        float cuff=S(6.6,3.6,r.x-r.y*.69);
        float old=light*cuff*gate*gain;
        float covered=S(hem-1.,hem+.74,p.y);
        a=mix(a,vec4(a.rgb*covered,a.a*covered),old*(1.-paint.a));
    }
    if(rev<135.)a.rgb*=1.-shadow*mask*skirt*vec3(.132,.19,.129);
    else{
        float stain=rev<136.?.186:.242;
        if(rev>=137.)stain=rev==137.?.153:.212;
        a.rgb*=1.-shadow*mask*skirt*stain*vec3(.87,1.,.611);
    }
    color=a*(1.-paint.a*mask)+paint*mask;
}
