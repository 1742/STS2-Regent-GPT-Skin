shader_type canvas_item;
render_mode unshaded;
uniform sampler2D palette : filter_nearest, source_color;
uniform bool feather = false;

vec4 ink(sampler2D img, ivec2 p){
    int i = int(round(texelFetch(img,clamp(p,ivec2(0),textureSize(img,0)-ivec2(1)),0).r*255.0));
    vec4 c=texelFetch(palette,ivec2(i,0),0);
    return vec4(c.rgb*c.a,c.a);
}

varying vec4 tint;
void vertex(){tint=COLOR;}
void fragment(){
    vec2 pos=UV/TEXTURE_PIXEL_SIZE-.5;
    ivec2 p=ivec2(floor(pos));
    vec2 f=fract(pos);
    vec4 c=mix(mix(ink(TEXTURE,p),ink(TEXTURE,p+ivec2(1,0)),f.x),
               mix(ink(TEXTURE,p+ivec2(0,1)),ink(TEXTURE,p+ivec2(1,1)),f.x),f.y);
    float fade=feather?smoothstep(0.,.069,UV.y)*(1.-smoothstep(.89,1.,UV.y)):1.;
    COLOR=vec4(c.rgb/max(.001,c.a),c.a*fade)*tint;
}
