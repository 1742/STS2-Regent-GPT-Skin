shader_type canvas_item;
render_mode unshaded;
uniform sampler2D poses : filter_nearest, repeat_disable;
uniform float frame;
uniform float lift;
uniform float gesture;
uniform float split;
uniform float seed;
uniform vec4 ink_a : source_color;
uniform vec4 ink_b : source_color;
uniform vec4 ink_c : source_color;

varying vec4 tint;
void vertex(){
    tint=COLOR;
    ivec2 grid=ivec2(round(UV*vec2(32.,48.)));
    int i=grid.x+grid.y*33;
    int t=int(frame);
    vec2 p=mix(texelFetch(poses,ivec2(i,t),0).rg,texelFetch(poses,ivec2(i,(t+1)%360),0).rg,fract(frame));
    p+=lift*texelFetch(poses,ivec2(i,360),0).rg;
    if(gesture>=361.){
        int j=int(gesture);
        p+=mix(texelFetch(poses,ivec2(i,j),0).rg,texelFetch(poses,ivec2(i,min(j+1,540)),0).rg,fract(gesture));
    }
    VERTEX+=p*(205./1513.);
}

float hash(float x){return fract(sin(x*67.37+seed)*4021.28);}
void fragment(){
    vec2 uv=UV;

    vec4 art=texture(TEXTURE,uv);
    if(split>.001){
        float n=hash(floor(uv.y*41.));
        float d=split*(.008+.015*n);
        uv.x+=step(.78,n)*d*3.2*(hash(n)*2.-1.);
        art=texture(TEXTURE,uv);
        float a=texture(TEXTURE,uv-vec2(d,.003)).a;
        float b=texture(TEXTURE,uv+vec2(d*.87,.0)).a;
        float stripe=step(.90,hash(floor(uv.y*131.)));
        vec3 edge=mix(ink_a.rgb,ink_b.rgb,step(a,b));
        float l=texture(TEXTURE,uv-vec2(d,.003)).r;
        float r=texture(TEXTURE,uv+vec2(d,.003)).r;
        float contrast=max(abs(l-art.r)*a,abs(r-art.r)*b);
        edge=mix(ink_a.rgb,ink_b.rgb,step(abs(l-art.r),abs(r-art.r)));
        art.rgb=mix(art.rgb,edge,max((1.-art.a)*step(.01,max(a,b)),.52*split*contrast));
        art.rgb=mix(art.rgb,mix(ink_c.rgb,edge,n),split*stripe);
        art.a=max(art.a,max(a,b)*split);
    }
    COLOR=art*tint;
}
