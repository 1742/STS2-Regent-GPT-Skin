using Godot;
using static GPTRegent.Motions;

namespace GPTRegent;

#if C1_LOCAL
internal sealed partial class Motions
{
    // In a live outfit the attack sprite contains the instrument alone.
    // Render the same body pose into a small transparent texture for lighting.
    // Share deformation data, never advance the actor a second time.
    internal Action? MirrorStrikeBody(Node2D target){
#if LORD_LOCAL
        if(lord is {} rig){
            target.Transform=rig.Node.Transform;
            target.Material=rig.Node.Material;
            target.TextureFilter=rig.Node.TextureFilter;
            target.Draw+=()=>rig.DrawMeshes(target.GetCanvasItem());
            return target.QueueRedraw;
        }
#endif
        if(bones==null)return null;
        target.Transform=bones.Transform;
        var copies=new Sprite2D[pieces.Length];
        for(int i=0;i<copies.Length;i++){
            var part=pieces[i];
            copies[i]=new Sprite2D{Centered=false,Material=part.Material,TextureFilter=part.TextureFilter};
            target.AddChild(copies[i]);
        }
        return ()=>{
            for(int i=0;i<copies.Length;i++)copies[i].Texture=pieces[i].Texture;
        };
    }
}
#endif

internal sealed partial class BattleEffects
{
    private abstract class MeteorCast(BattleEffects caster):LayeredEffect
    {
        protected readonly BattleEffects host=caster;
        protected static readonly Vector2 Center=new(0,-103);
        // Keep added light inside the live silhouette, including the palm.
        // The projectile and its baked contact light stay intact.
        private static readonly Shader FigureShader=new(){Code="""
            shader_type canvas_item;
            render_mode unshaded, blend_add;
            uniform vec2 source;
            uniform vec3 intensity;
            uniform vec3 travel_tint = vec3(1.0,0.89,0.85);
            uniform vec3 contact_tint = vec3(1.0,0.67,0.40);
            uniform float unit;
            varying vec2 pos;
            void vertex(){ pos=VERTEX*unit; }
            void fragment(){
                vec4 tex=texture(TEXTURE,UV);
                vec2 step_uv=source*TEXTURE_PIXEL_SIZE/unit;
                float edge=1.0-texture(TEXTURE,UV+step_uv*2.6).a;
                float fringe=1.0-texture(TEXTURE,UV+step_uv*6.0).a;
                float value=dot(tex.rgb,vec3(0.25,0.64,0.11));
                float reflectance=0.08+0.92*smoothstep(0.32,0.91,value);
                float side=smoothstep(-65.0,65.0,dot(pos-vec2(0.0,-112.0),source));
                float hand=1.0-smoothstep(4.0,95.0,length(pos-vec2(52.0,-156.0)));
                float palm=intensity.x*hand, pass=intensity.y, hit=intensity.z;
                vec3 radiance=vec3(1.0,0.71,0.36)*palm+travel_tint*pass+contact_tint*hit;
                // Roll off the broad wash on pale fabric and skin. Leave the
                // thin edge bright without bleaching the details inside it.
                float wrap=reflectance*(0.045+0.16*side)*(1.0-0.65*smoothstep(0.68,0.98,value));
                float rim=(edge*0.48+fringe*0.095)*(0.48+0.52*side);
                COLOR=vec4(radiance*(wrap+rim),tex.a);
            }
            """};
        private static readonly Shader CastShader=new(){Code="""
            shader_type canvas_item;
            render_mode unshaded;
            uniform float strength;
            void fragment(){
                float far_end=1.0-smoothstep(0.12,0.94,UV.y);
                vec2 d=TEXTURE_PIXEL_SIZE*(0.8+7.0*far_end*far_end);
                float a=texture(TEXTURE,UV).a*0.36;
                a+=0.16*(texture(TEXTURE,UV+vec2(d.x,0.0)).a+texture(TEXTURE,UV-vec2(d.x,0.0)).a+
                         texture(TEXTURE,UV+vec2(0.0,d.y)).a+texture(TEXTURE,UV-vec2(0.0,d.y)).a);
                COLOR=vec4(0.035,0.021,0.065,strength*a*(1.0-0.48*far_end));
            }
            """};

        private readonly ShaderMaterial figure=new(){Shader=FigureShader};
        private readonly Sprite2D shadow=new(){Centered=false,RegionEnabled=true,RegionFilterClipEnabled=true};
        private readonly Sprite2D rim=new(){Centered=false,RegionEnabled=true,RegionFilterClipEnabled=true};
        private Action? refreshBody=null;
        protected void SetupLight(Vector3? travel=null,Vector3? contact=null){
            Add(host.back,shadow);
            Add(host.front,rim);
            shadow.Material=new ShaderMaterial{Shader=CastShader};
            rim.Material=figure;
            if(travel is {} fly)figure.SetShaderParameter("travel_tint",fly);
            if(contact is {} hit)figure.SetShaderParameter("contact_tint",hit);
#if C1_LOCAL
            var body=new Node2D();
            refreshBody=host.motions.MirrorStrikeBody(body);
            if(refreshBody==null){body.Free();return;}
            // The live rig uses layer units. SkyFront and SkyBack use Scale
            // times those units, so keep the mask at native rig resolution.
            var origin=new Vector2(264,410);
            var view=Add(host.back,new SubViewport{
                Name="MeteorFigure",Size=new Vector2I(528,452),TransparentBg=true,Disable3D=true,
                RenderTargetUpdateMode=SubViewport.UpdateMode.WhenVisible
            });
            body.Position+=origin;
            view.AddChild(body);
            rim.RegionEnabled=shadow.RegionEnabled=false;
            rim.Texture=shadow.Texture=view.GetTexture();
            rim.Offset=shadow.Offset=-origin;
#endif
        }
        // Use each projectile's real position. Only the light envelope shares
        // the v021 clock (contact at 270 ms).
        protected void UpdateLight(float t,Vector2 head,Vector2 end,Vector3? weights=null){
            var pose=host.motions.StrikePose;
            float u=t-270;
            float palm=Ramp(t,12,88)*(1-Ramp(t,98,188));
            float pass=Ramp(t,95,164)*(1-Ramp(t,192,310));
            float hit=Ramp(u,-12,6)*MathF.Pow(1-Ramp(u,32,404),2);
            if(weights is {} w){palm*=w.X;pass*=w.Y;hit*=w.Z;}
            float flicker=1+.037f*MathF.Sin(t*.042f)+.022f*MathF.Sin(t*.079f);
            var intensity=new Vector3(palm,pass,hit)*flicker;
            var direction=new Vector2(.72f,-.69f).Lerp((head-Center).Normalized(),Ramp(t,82,145));
            direction=direction.Lerp((end+new Vector2(0,34)-Center).Normalized(),Ramp(u,-20,14)).Normalized();
            float power=Math.Min(1,.52f*palm+.84f*pass+hit);
            shadow.Visible=rim.Visible=pose!=null&&power>.002f;
            if(!rim.Visible||pose==null)return;
            float scale=1/Scale;
            if(refreshBody!=null)refreshBody();
            else{
                rim.Texture=shadow.Texture=pose.Texture;
                rim.RegionRect=shadow.RegionRect=pose.RegionRect;
                rim.Offset=shadow.Offset=pose.Offset;
                scale=pose.Scale.X/Scale;
            }
            rim.Scale=Vector2.One*scale;
            figure.SetShaderParameter("unit",scale);
            figure.SetShaderParameter("source",direction);
            figure.SetShaderParameter("intensity",intensity);
            float reach=direction.X*(.44f+.61f*power);
            shadow.Transform=new Transform2D(new(scale,0),new(scale*reach,scale*.17f),new(0,-6));
            ((ShaderMaterial)shadow.Material).SetShaderParameter("strength",.91f*power);
        }
    }
}
