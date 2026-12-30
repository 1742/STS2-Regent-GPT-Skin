shader_type canvas_item;
render_mode unshaded;
uniform sampler2D stage : hint_screen_texture, filter_linear, repeat_disable;
uniform sampler2D proof : source_color, filter_linear, repeat_disable;
uniform vec2 origin;
uniform float tick;
float noise(vec2 p){return fract(sin(dot(p,vec2(41.23,12.73)))*4523.39);}
float value(vec2 p){return dot(texture(stage,p).rgb,vec3(.28,.58,.14));}

void fragment(){
    vec2 p=UV*vec2(1280.,720.);
    float row=floor(p.y/37.);
    float split=9.+noise(vec2(row,6.))*18.;
    float second=step(split,mod(p.y,37.));
    float line=row*2.+second;
    float h=mix(split,37.-split,second);
    float w=28.+86.*noise(vec2(line,3.));
    vec2 local=vec2(mod(p.x+noise(vec2(line))*84.,w),mod(p.y,37.)-split*second);
    vec2 cell=vec2(floor((p.x+noise(vec2(line))*84.)/w),line);
    vec2 center=p-local+.5*vec2(w,h);
    float n=noise(cell);
    float start=10.+29.*pow(length((center-origin)*vec2(1.,1.52))/1100.,.88)+3.*noise(cell-4.);
    float q=(tick-start)/(12.+5.*noise(cell+3.));
    vec4 paper=texture(TEXTURE,UV);
    vec2 uv=SCREEN_UV;
    vec2 pixel=SCREEN_PIXEL_SIZE;
    if(q<=0.){
        COLOR=texture(stage,uv);
    }else if(q<1.){
        float front=1.-smoothstep(.03,.31,q);
        float code=floor(noise(cell+14.)*8.);
        vec2 d=vec2(pixel.x*(noise(vec2(code,floor(tick*.5)))-.5)*131.*front,0.);
        vec2 v=uv+d;
        float edge=abs(value(v+pixel*vec2(1,0))-value(v-pixel*vec2(1,0)))+
                   abs(value(v+pixel*vec2(0,1))-value(v-pixel*vec2(0,1)));
        float hatch=(1.-smoothstep(.0,.24,value(v)))*step(5.,mod(p.x+p.y,6.));
        vec3 ivory=vec3(.988,.977,.965);
        vec3 ink=vec3(.15,.11,.18);
        vec3 pencil=mix(ivory,ink,clamp(.81*smoothstep(.003,.083,edge)+.093*hatch+.035*noise(floor(p)),.0,1.));
        float k=smoothstep(.50,1.,q);
        vec4 draft=texture(proof,UV);
        vec3 print_pass=mix(mix(pencil,paper.rgb,k),draft.rgb,draft.a*.64*sin(3.14159*k));
        vec3 plate=n<.28?vec3(1.)-pencil:texture(stage,uv-d).rgb;
        vec3 edge_ink=n<.52?vec3(.0,.87,.91):vec3(.98,.07,.30);
        if(local.y<1.7||(code==5.&&local.y<h*.37))plate=edge_ink;
        if(local.y>h-3.&&local.y<h-1.6&&local.x>w*n)plate=ivory;
        if(local.y>4.&&local.y<6.&&local.x<w*n)plate=ink;
        COLOR=vec4(mix(print_pass,plate,front),1.);
    }else COLOR=paper;
}
