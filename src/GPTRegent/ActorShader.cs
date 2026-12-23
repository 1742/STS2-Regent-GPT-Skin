namespace GPTRegent;

internal sealed partial class ActorGpu {
    // The CPU Canvas is the reference. One invocation owns a destination
    // pixel. No atomic blending, hardware texture filtering or depth test.
    const string Compute="""
#version 450
layout(local_size_x=8,local_size_y=8) in;
layout(set=0,binding=0,std430) readonly buffer Atlas { uint texels[]; };
layout(set=0,binding=1,std430) readonly buffer Commands { vec4 words[]; };
layout(set=0,binding=2,std430) readonly buffer Tiles { int bins[]; };
layout(set=0,binding=3,rgba8) uniform writeonly image2D target;

vec4 fetchColor(int i){
    uint t=texels[i];
    precise float alpha=float(t>>24)/255.0;
    precise vec3 rgb=vec3(t&255u,(t>>8)&255u,(t>>16)&255u)*alpha/255.0;
    return vec4(rgb,alpha);
}
vec4 blend(vec4 a,vec4 b,float t){
    precise vec4 result=a*(1.0-t)+b*t;
    return result;
}
void main(){
    ivec2 pixel=ivec2(gl_GlobalInvocationID.xy);
    if(any(greaterThanEqual(pixel,imageSize(target))))return;
    // Godot 4.5 D3D12 cannot build a pipeline using gl_NumWorkGroups.
    int columns=(imageSize(target).x+7)/8;
    int tile=int(gl_WorkGroupID.y)*columns+int(gl_WorkGroupID.x);
    precise vec4 dest=vec4(0),previous=vec4(0);
    int seen=0;
    for(int k=bins[tile];k<bins[tile+1];++k){
        int i=bins[k];
        vec4 h=words[i];
        int op=int(h.x);
        if(op==-1){previous=dest;dest=vec4(0);continue;}
        if(op==-2){dest=blend(previous,dest,h.y);continue;}
        if(op>0&&op==seen)continue;
        vec4 box=words[i+4];
        if(any(lessThan(vec2(pixel),box.xy))||any(greaterThan(vec2(pixel),box.zw)))continue;
        vec4 ad=words[i+1];
        precise vec2 q=vec2(pixel)-ad.xy;
        vec2 d=ad.zw;
        precise vec4 col;
        if(op==0){
            precise float along=clamp((q.x*d.x+q.y*d.y)*h.w,0.0,1.0);
            precise vec2 v=q-d*along;
            precise float len=sqrt(v.x*v.x+v.y*v.y);
            precise float t=h.z>0.0?max(0.0,1.0-len/h.y):clamp(h.y+0.5-len,0.0,1.0);
            if(t<=0.0)continue;
            col=words[i+2]*(h.z>0.0?t*t:t);
        }else{
            vec4 eu=words[i+2];
            precise float u=q.x*eu.y-q.y*eu.x;
            precise float v=d.x*q.y-d.y*q.x;
            precise vec3 bary=vec3(u,v,u+v)*h.w;
            if(bary.x<-.00001||bary.y<-.00001||bary.z>1.00001)continue;
            vec4 deriv=words[i+3];
            precise vec2 uv=eu.zw+u*deriv.xy+v*deriv.zw;
            ivec2 xy=ivec2(uv);
            int idx=xy.y*2048+xy.x;
            vec2 f=uv-vec2(xy);
            vec4 top=blend(fetchColor(idx),fetchColor(idx+1),f.x);
            vec4 bottom=blend(fetchColor(idx+2048),fetchColor(idx+2049),f.x);
            col=blend(top,bottom,f.y)*h.y;
            if((int(h.z)&2)!=0){
                float row=uv.y-2715.0;
                if(row>296.0&&row<467.0)
                    col*=clamp((uv.x-5.0-197.0+.526*(row-314.0))*.58+.65,0.0,1.0);
            }
            if((int(h.z)&1)==0||col.w>.025)seen=op;
        }
        dest=col+dest*(1.0-col.w);
    }
    precise vec4 result=vec4(0);
    if(dest.w>=.00196){
        result=floor(min(vec4(255.0),vec4(dest.rgb*(255.0/dest.w),dest.w*255.0)+.5))/255.0;
    }
    imageStore(target,pixel,result);
}
""";
}
