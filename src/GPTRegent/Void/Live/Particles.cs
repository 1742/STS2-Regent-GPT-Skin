#if VOID_LORD
using Godot;
using V=Godot.Vector2;
using static System.MathF;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    sealed partial class LivePlot {
        // A fixed quad per grain. Vertex positions carry particle index and width.
        // The shader fetches the two nodal coordinates and transports grains into guards.
        const string dustShader="""
            shader_type canvas_item;
            render_mode unshaded;
            uniform sampler2D cloud : filter_nearest;
            uniform sampler2D field : filter_nearest;
            uniform vec4 phase;
            uniform vec4 guard;
            uniform vec4 shape;
            varying vec2 pos;
            varying vec2 coord;
            varying float radius;
            void vertex(){
                int i=int(VERTEX.x+.5);
                float x=float(i),f=phase.x;
                // The last three rows store scattered grains, ordering and partition seeds.
                int modes=textureSize(cloud,0).y-3;
                int j=int(phase.y),next=(j+1)%modes;
                vec2 p=mix(texelFetch(cloud,ivec2(i,j),0).xy,texelFetch(cloud,ivec2(i,next),0).xy,phase.z);
                p=mix(p,texelFetch(cloud,ivec2(i,modes),0).xy,phase.w);
                p+=shape.x*vec2(sin(x*5.8+f*.31),cos(x*3.1+f*.37));
                if(guard.x>0.){
                    float u=texelFetch(cloud,ivec2(i,modes+1),0).x;
                    float r=float(i%137)/137.;
                    float a=smoothstep(0.,1.,guard.y*1.45-.45*r);
                    float b=smoothstep(0.,1.,guard.z*1.36-.36*r);
                    vec2 q;
                    if(guard.x<1.5){
                        float t=-255.+455.*u;
                        q=vec2(shape.y-t*t/495.,361.+t);
                    }else if(guard.x<2.5){
                        q=texelFetch(field,ivec2((i%7)*145+int(u*144.),int(shape.z)),0).xy;
                    }else{
                        vec2 v=vec2(cos(u*TAU),sin(u*TAU));
                        vec2 e=pow(abs(v),vec2(guard.w));
                        q=vec2(320.,369.)+v*(102.+float(i%6)*17.)*pow(e.x+e.y,-1./guard.w);
                    }
                    p=mix(p,q+vec2(cos(x),sin(x*7.))*5.,a);
                    p.y-=sin(PI*a)*(47.+153.*r)+sin(b*PI)*112.*(r-.34);
                    p=mix(p,texelFetch(cloud,ivec2(i%10,modes+2),0).xy,b);
                }
                radius=.5*VERTEX.y*(1.-.28*phase.w);
                coord=UV*(radius+1.);
                pos=p+vec2(radius)+coord;
                VERTEX=pos;
                COLOR.a*=shape.w;
            }
            void fragment(){
                if(pos.y<48.||pos.y>576.||pos.x<0.||pos.x>1280.)discard;
                vec2 d=clamp(.5+(vec2(radius)-abs(coord))/max(vec2(1.6),fwidth(coord)),vec2(0.),vec2(1.));
                COLOR.a*=d.x*d.y*smoothstep(48.,84.43,pos.y)*(1.-smoothstep(517.92,576.,pos.y));
            }
            """;
        static Shader? grainShader;
        static ImageTexture? clouds,field;
        ShaderMaterial? dust;
        static readonly V[] fieldData=new V[58*7*145];
        static ImageTexture Coordinates(int width,V[] points){
            using var im=Godot.Image.CreateFromData(width,points.Length/width,false,Godot.Image.Format.Rgf,
                System.Runtime.InteropServices.MemoryMarshal.AsBytes(points.AsSpan()).ToArray());
            return ImageTexture.CreateFromImage(im);
        }
        // Both concurrent drawings use identical topology. Generate it once
        // with the clouds, and keep the dynamic stroke lists small.
        static readonly V[] grainVertices=new V[Count*4],grainUv=new V[Count*4];
        static readonly Color[] grainColors=new Color[Count*4];
        static readonly int[] grainIndices=new int[Count*6];
        static void GrainQuad(int i,float width,Color color){
            int n=i*4,k=i*6;
            for(int j=0;j<4;j++){
                grainVertices[n+j]=new(i,width);
                grainColors[n+j]=color;
                grainUv[n+j]=new(j is 1 or 2?1:-1,j>=2?1:-1);
            }
            grainIndices[k]=n;grainIndices[k+1]=n+1;grainIndices[k+2]=n+2;
            grainIndices[k+3]=n;grainIndices[k+4]=n+2;grainIndices[k+5]=n+3;
        }
        internal void PrepareSand(){
            if(sand.IsValid)return;
            prepare!.GetAwaiter().GetResult();
            sand=RenderingServer.CanvasItemCreate();
            RenderingServer.CanvasItemSetVisible(sand,false);
            RenderingServer.CanvasItemSetParent(sand,node.GetCanvasItem());
            grainShader??=new Shader{Code=dustShader};
            dust=new(){Shader=grainShader};
            dust.SetShaderParameter("cloud",clouds??=Coordinates(Count,cloud));
            dust.SetShaderParameter("field",field??=Coordinates(7*145,fieldData));
            RenderingServer.CanvasItemSetMaterial(sand,dust.GetRid());
            RenderingServer.CanvasItemSetCustomRect(sand,true,new Rect2(0,48,1280,528));
            RenderingServer.CanvasItemAddTriangleArray(sand,grainIndices,grainVertices,grainColors,grainUv);
        }
    }
}
#endif
