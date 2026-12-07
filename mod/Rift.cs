using Godot;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Vfx.Utilities;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private sealed class Rift:LayeredEffect
    {
        // Sample only the battle pass. VERTEX stays in preview units, while the
        // offset is transformed to viewport pixels for zoom, resolution and facing.
        private const string Code="""
            shader_type canvas_item;
            render_mode unshaded;
            uniform sampler2D scene : hint_screen_texture, repeat_disable, filter_linear;
            uniform vec2 slide;
            varying vec2 local;
            void vertex(){local=VERTEX;}
            void fragment(){
                float falloff=1.0-smoothstep(81.0,177.0,length(local));
                if(falloff<=0.0){discard;}
                float side=sign(local.y);
                vec2 uv=SCREEN_UV+slide*SCREEN_PIXEL_SIZE*side*falloff;
                COLOR=vec4(textureLod(scene,uv,0.0).rgb,1.0);
            }
            """;
        private static Shader? shader;
        private static Dictionary<(bool,int),FrameData> frames=new();
        internal static bool Ready=>shader!=null;
        internal static void Load(){
            if(Ready)return;
            var data=ReadFrames("rift");
            for(int i=-6;i<=50;i++)
                if(!data.ContainsKey((false,i))||i>=0&&i<=25&&!data.ContainsKey((true,i)))
                    throw new IOException("Missing rift frame "+i);
            frames=data;
            shader=new Shader{Code=Code};
        }
        private readonly BattleEffects host;
        private readonly NCreature target;
        private readonly Sprite2D hand,cut,rim;
        private readonly Polygon2D sky,split;
        private readonly BackBufferCopy copy;
        private readonly ShaderMaterial material;
        private float age,contact=-1;
        private Vector2 end;
        private static readonly Vector2 Palm=new(40,-158);
        private static Vector2[] Box(float x,float y)=>new[]{new Vector2(-x,-y),new Vector2(x,-y),new Vector2(x,y),new Vector2(-x,y)};
        private Sprite2D Art(string name)=>Add(host.front,new Sprite2D{Name=name,Centered=false,ZIndex=1,Visible=false});
        public Rift(BattleEffects host,NCreature target){
            this.host=host;this.target=target;
            end=host.front.ToLocal(target.VfxSpawnPosition);
            ShowBars(true);
            sky=Add(host.front,new Polygon2D{Name="RiftSky",Polygon=Box(5000,3000),Color=Colors.Transparent,ZIndex=1});
            rim=Add(host.front,new Sprite2D{Centered=false,RegionEnabled=true,RegionFilterClipEnabled=true,ZIndex=1,
                Visible=false,Material=new CanvasItemMaterial{BlendMode=CanvasItemMaterial.BlendModeEnum.Add}});
            copy=Add(host.front,new BackBufferCopy{ZIndex=1,Visible=false,CopyMode=BackBufferCopy.CopyModeEnum.Viewport});
            material=new ShaderMaterial{Shader=shader};
            split=Add(host.front,new Polygon2D{Name="RiftShift",Polygon=Box(180,180),Material=material,ZIndex=1,Visible=false});
            hand=Art("RiftPalm");cut=Art("RiftCut");
            Trace("rift launch "+end);
        }
        public void Contact(){
            if(contact>=0)return;
            contact=age;
            NGame.Instance?.ScreenShake(ShakeStrength.Weak,ShakeDuration.Short);
            Trace("rift contact "+end+" lead="+age);
        }
        private static void Show(Sprite2D sprite,bool palm,int i){
            var f=frames[(palm,i)];
            sprite.Texture=f.Texture;sprite.Offset=f.Offset;sprite.Visible=true;
        }
        public override bool Step(float delta){
            age+=delta*1000*Rate;
            if(contact<0&&age>1200)return false;
            if(contact<0&&Live(target))end=host.front.ToLocal(target.VfxSpawnPosition);
            // Hold the thin score until the game's hit callback, without delaying damage.
            float t=contact<0?Math.Min(160,age*175/150):175+age-contact;
            float u=t-175-Math.Clamp(t-188,0,43);
            if(u>625)return false;
            sky.Color=new Color(.059f,.039f,.133f,.41f*Ramp(t,28,145)*(1-Ramp(u,74,385)));
            float sign=end.X<0?-1:1;
            var palm=new Vector2(sign*Palm.X,Palm.Y);
            var ray=end-palm;
            if(t<312){
                Show(hand,true,Math.Clamp(Mathf.RoundToInt(t/12.5f),0,25));
                hand.Position=palm;hand.Rotation=ray.Angle();hand.Scale=new Vector2(ray.Length()/500,1);
            }else hand.Hide();
            var axis=new Vector2(sign*MathF.Cos(.48f),MathF.Sin(.48f));
            var transform=new Transform2D(axis,new Vector2(-sign*axis.Y,sign*axis.X),end);
            if(u>=-75){
                Show(cut,false,Math.Clamp(Mathf.RoundToInt(u/12.5f),-6,50));
                cut.Transform=transform;
            }
            float shear=27*(1-MathF.Pow(1-Ramp(u,-8,45),3))*(1-Mathf.SmoothStep(139,302,u));
            split.Visible=copy.Visible=shear>.1f;
            if(split.Visible){
                split.Transform=transform;
                material.SetShaderParameter("slide",host.front.GetGlobalTransformWithCanvas().BasisXform(axis*shear));
            }
            float flash=u<0?0:MathF.Pow(1-Ramp(u,48,340),2);
            Light=.23f*Ramp(t,10,70)*(1-Ramp(u,30,435))+.54f*flash;
            var pose=host.motions.StrikePose;
            rim.Visible=pose!=null&&Light>0;
            if(rim.Visible&&pose!=null){
                rim.Texture=pose.Texture;rim.RegionRect=pose.RegionRect;rim.Offset=pose.Offset;
                rim.Scale=pose.Scale/Scale;rim.Position=new Vector2(sign*1.5f,0);
                rim.Modulate=new Color(1,.88f,.72f,.39f*Light);
            }
            return true;
        }
    }
}
