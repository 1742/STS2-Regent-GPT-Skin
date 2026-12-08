using Godot;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Combat.History.Entries;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Nodes.Vfx.Utilities;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private sealed class Mass:LayeredEffect
    {
        internal const float Windup=.42f;
        private static Dictionary<(bool,int),FrameData>? frames;
        internal static void Load(){
            var data=ReadFrames("mass");
            for(int i=1;i<=71;i++)if(!data.ContainsKey((false,i)))throw new IOException("Missing mass frame "+i);
            frames=data;
        }
        internal static bool Start(BattleEffects host,CardPlay play){
            if(frames==null||play.Target is not {} target||NCombatRoom.Instance?.GetCreatureNode(target) is not {} node||!Live(node))return false;
            int count=CombatManager.Instance.History.Entries.OfType<CardGeneratedEntry>().Count(e=>e.Creator==play.Player);
            host.playing.Add(new Mass(host,play,node,count));
            return true;
        }
        internal readonly CardPlay Play;
        private static readonly Shader Lens=new(){Code="""
            shader_type canvas_item;
            render_mode unshaded;
            uniform sampler2D scene : hint_screen_texture, repeat_disable, filter_linear;
            uniform float power;
            void fragment(){
                vec2 p=UV*2.-1.;
                float k=pow(max(0.,1.-length(p)),2.)*power;
                vec2 offset=vec2(dFdx(SCREEN_UV.x)/dFdx(UV.x),dFdy(SCREEN_UV.y)/dFdy(UV.y));
                COLOR=textureLod(scene,SCREEN_UV-p*offset*.5*k/(1.+k),0.);
            }
            """};
        private readonly ShaderMaterial lens=new(){Shader=Lens};
        private readonly ColorRect warp;
        private readonly Node2D sky,front;
        private readonly Sprite2D art;
        private readonly CanvasItem visual;
        private readonly Vector2 origin;
        private readonly float scale;
        private readonly Vector2 rise;
        private float age,night;
        private bool burst,lifted;
        private Mass(BattleEffects host,CardPlay play,NCreature enemy,int count){
            Play=play;front=host.front;visual=enemy.Visuals;
            origin=front.ToLocal(enemy.VfxSpawnPosition);
            float radius=81+68*MathF.Sqrt(Math.Clamp(count/24f,0,1));
            scale=radius/125;
            // Keep the small core clear of rising damage numbers, including three digits.
            var canvas=front.GetGlobalTransformWithCanvas();
            float right=(front.GetViewportRect().Size.X-(canvas*origin).X)/canvas.X.Length();
            rise=new Vector2(right>radius+95?85:-85,-126-.47f*radius);
            sky=Add(host.back,new Node2D{Name="MassSky"});sky.Draw+=DrawSky;
            warp=Add(host.back,new ColorRect{Name="MassLens",Size=Vector2.One*radius*4,Material=lens,MouseFilter=Control.MouseFilterEnum.Ignore,Visible=false});
            art=Add(front,new Sprite2D{Name="MassCore",Centered=false,Scale=Vector2.One*scale,ZIndex=1});
            ShowBars();
            Trace($"mass start count={count} target={origin} scale={scale:F3}");
        }
        // Move only the rendered silhouette. Target selection, hit positions and
        // the game's own transforms (including death animations) stay untouched.
        private void Lift(Vector2 center,float shrink){
            if(!Live(visual))return;
            var local=visual.GetTransform();
            var parent=visual.GetGlobalTransform()*local.AffineInverse();
            var a=parent.AffineInverse()*front.ToGlobal(origin);
            var b=parent.AffineInverse()*front.ToGlobal(center);
            float k=1-.997f*shrink;
            RenderingServer.CanvasItemSetTransform(visual.GetCanvasItem(),new Transform2D(local.X*k,local.Y*k,b+(local.Origin-a)*k));
            lifted=true;
        }
        private void Restore(){
            if(lifted&&GodotObject.IsInstanceValid(visual))
                RenderingServer.CanvasItemSetTransform(visual.GetCanvasItem(),visual.GetTransform());
            lifted=false;
        }
        public override bool Step(float delta){
            age+=delta*Rate;
            float tail=age-Windup;
            if(tail>.61f)return false;
            float ms=tail<0?820*age/Windup:820+tail*1000;
            var center=origin+rise*(1-MathF.Pow(1-Ramp(ms,14,388),3));
            if(tail<0)Lift(origin.Lerp(center,Ramp(ms,45,302)),Ramp(ms,158,348));
            else if(!burst){
                burst=true;
                NGame.Instance?.ScreenShake(ShakeStrength.Weak,ShakeDuration.Short);
                Trace($"mass burst age={age:F3}");
            }
            if(burst&&tail<.115f){
                float drop=Ramp(tail,.018f,.115f);
                Lift(center.Lerp(origin,drop),1-drop);
            }else if(burst)Restore();
            night=Ramp(ms,0,195)*(1-Ramp(tail,.06f,.52f));
            Light=.27f*night+(burst?.71f*(1-Ramp(tail,.04f,.2f)):0);
            warp.Visible=tail<0;
            warp.Position=center-warp.Size*.5f;
            lens.SetShaderParameter("power",.92f*night);
            sky.QueueRedraw();
            int id=tail<0?Math.Clamp(Mathf.RoundToInt(ms/20),1,40):Math.Clamp(Mathf.RoundToInt(ms/20),41,71);
            var f=frames![(false,id)];
            art.Texture=f.Texture;art.Offset=f.Offset;art.Position=center;
            art.Modulate=new(1,1,1,1-Ramp(tail,.49f,.61f));
            return true;
        }
        private void DrawSky(){
            var size=sky.GetViewportRect().Size;
            var inv=sky.GetGlobalTransformWithCanvas().AffineInverse();
            var top=new Color(.055f,.03f,.14f,.8f*night);
            sky.DrawPolygon(new[]{inv*Vector2.Zero,inv*new Vector2(size.X,0),inv*size,inv*new Vector2(0,size.Y)},
                new[]{top,top,Colors.Transparent,Colors.Transparent});
        }
        public override void Free(){
            Restore();
            if(GodotObject.IsInstanceValid(sky))sky.Draw-=DrawSky;
            base.Free();Trace("mass cleanup");
        }
    }
}
