// Reprojection sheet. RG is subject UV, B coverage, A is a small palette key.
vec4 stamp=vec4(0.);
vec3 imprint(vec3 col,vec4 rule){
    float fade=rule.b;
    int code=int(floor(rule.a*255.+.5));
    vec2 q=rule.xy;
    vec4 v=texture(subject,q);
    float l=v.r*.32+v.g*.52+v.b*.16;
    float edge=v.a;
    for(int j=0;j<8;j++){
        float th=float(j)*.785398;
        edge=max(edge,texture(subject,q+.011*vec2(cos(th),sin(th))).a);
    }
    vec3 coat=ink;
    vec3 border=silk;
    if(code==1||code==2){
        coat=mix(ink,indian,S(.27,.31,l));
        coat=mix(coat,code==1?iris:honey,S(.55,.6,l));
        coat=mix(coat,code==1?straw:silk,S(.79,.81,l));
        border=code==1?straw:ink;
    }
    if(code==3){coat=silk;border=ink;}
    if(code==4){coat=ink;border=honey;}
    if(code==5){coat=vec3(.246,.148,.408);border=indian;}
    if(code==6){coat=honey;border=silk;}
    if(code==7){coat=ink;border=ink;}
    if(code==8){coat=blank;border=blank;}
    if(code==9){
        coat=mix(honey,straw,S(.25,.4,l));
        coat=mix(coat,ink,S(.54,.61,l));
        coat=mix(coat,silk,S(.78,.81,l));
        border=honey;
    }
    if(code==10){
        coat=mix(indian,muted,S(.27,.5,l));
        coat=mix(coat,honey,S(.53,.6,l));
        coat=mix(coat,silk,S(.76,.84,l));
        border=straw;
    }
    col=mix(col,border,fade*edge);
    return mix(col,coat,fade*v.a);
}
void printTarget(vec2 xy,float cover,int kind){
    vec2 q=xy+.5;
    if(any(lessThanEqual(q,vec2(0.)))||any(greaterThanEqual(q,vec2(1.))))return;
    stamp=vec4(q,sat(cover),float(kind)/255.);
}
