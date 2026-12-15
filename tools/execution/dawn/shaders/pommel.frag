#version 330
#include "common.glsl"
uniform vec2 center;
uniform float mag,roll,tick,rev;
uniform vec4 wrist,hilt;
uniform sampler2D negative,redraw;
#include "terminal.glsl"
void main(){
    vec4 act=texture(negative,uv);
    vec2 obj=rot((uv-center)*ASP,-roll)*576./mag+vec2(512.,288.)-hilt.xy;
    vec2 p=vec2(dot(obj,hilt.zw),dot(obj,vec2(-hilt.w,hilt.z)));
    vec2 scale0=vec2(112.,96.);
    vec2 st=(p+vec2(72.,48.))/scale0;
    float px=576./(mag*resolution.y);
    vec2 da=rot(vec2(hilt.z,-hilt.w),-roll)*px/96.;
    vec2 db=vec2(-da.y,da.x);
    if(rev<119.&&length(obj)>54.){color=act;return;}
    if(p.x< (rev>=124.?-71.:-54.)||p.x>span+8.||abs(p.y)>46.){color=act;return;}
    vec4 c=vec4(0.);
    for(int i=0;i<3;i++)for(int j=0;j<3;j++)
        c+=texture(redraw,st+(da*(float(i)-1.)*.33+db*(float(j)-1.)*.33)*96./scale0)/9.;
    // Retain the original sleeve in front of the pommel at the bottom of the arc.
    vec2 axis=normalize(wrist.zw-wrist.xy);
    float side=dot(p-wrist.xy,vec2(axis.y,-axis.x));
    float aa=.52*max(.45,576./mag/resolution.y);
    float cut=S(-aa,aa,side);
    float len=dot(p-wrist.zw,axis);
    float seam=dot(p-wrist.xy,axis);
    float taper=S(-6.-aa,-5.+aa,seam)*S(13.+aa,12.-aa,len);
    float clear=taper*cut*S(4.+aa,3.-aa,p.x);
    float cuff=0.;
    float stay=1.-(1.-cut)*act.a;
    if(rev>=118.){
        float seamLine=S(-2.6-aa,-2.6+aa,seam);
        float old=S(-4.7-aa,-4.7+aa,side)*S(-.6,.62,len)*S(16.,10.,len);
        float after=max(cut*seamLine,S(-22.-aa,-22.+aa,p.x));
        if(rev>=121.){
            float end=tick<5.5?10.2:tick<11.5?7.81:tick<16.?6.39:5.52;
            float inside=S(-9.3,-7.6,side)*S(5.1,3.8,side);
            float fore=S(end+aa,end-aa,len);
            float edge=S(-.52-aa,.16+aa,side+.075*len);
            float dust=S(end-1.7,end-.83,len);
            float wash=inside*S(24.,12.,len)*dust;
            old=max(old*step(.0,side),wash);
            cuff=inside*(1.-edge)*fore*S(-1.,1.,len)*S(-5.9,-4.23,side);
        }
        clear=max(after,old)*S(4.41,3.97,p.x);
        if(rev>=119.){
            clear=max(clear,S(2.9,3.87,p.x));
            if(rev>=122.&&tick>=6.&&tick<20.)clear=max(clear,S(7.,9.,p.x));
        }
        float sleeve=S(-aa,aa,side+.19);
        stay=max(sleeve,1.-act.a);
        if(len>0.)stay=max(stay,clear);
        if(p.x>2.)stay=1.;
    }
    if(rev==115.){
        clear=0.;
        stay=1.-act.a;
    }
    if(rev>=124.){
        float inside=S(-2.96,-1.8,side);
        float point=S(-5.,-.47,len);
        float angle=S(-25.,-18.,side)*point*S(7.,1.,len);
        clear=max(inside,max(S(-20.,-15.,p.x),angle));
        stay=1.;
        cuff=0.;
    }
    act*=1.-clear;
    c*=stay;
    color=c+act*(1.-c.a);
    color=mix(color,vec4(.969,.884,.879,1.),cuff);
    if(rev>=119.&&p.x>-.4){
        vec4 tip=vec4(0.);
        for(int i=0;i<4;i++)for(int j=0;j<4;j++){
            vec2 k=(float(i)-1.5)*da+(float(j)-1.5)*db;
            tip+=enamel(p+k*24.,px*.37)*.0625;
        }
        color=tip+color*(1.-tip.a);
    }
}
