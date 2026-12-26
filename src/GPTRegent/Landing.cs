using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Models.Cards;
using Godot;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Vfx.Utilities;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    // Only the current transformation owns the caster. A follow-up action
    // can reclaim the body while the previous ground effect finishes.
    private interface ITransformation { void Release(); }
    private ITransformation? transformed;
    // Keep the dragon in encounter units while the human transition follows
    // the caster. Cancel shrink around the feet, including the skin's offset.
    private abstract class DragonEffect:LayeredEffect
    {
        protected readonly BattleEffects host;
        protected readonly Node2D dragonBack,dragonFront;
        private readonly NCreatureVisuals visual;
        private readonly Transform2D atCast;

        protected DragonEffect(BattleEffects host){
            this.host=host;
            visual=host.layer.GetParent<NCreatureVisuals>();
            atCast=host.layer.Transform*host.back.Transform;
            dragonBack=Add(host.back,new Node2D{Name="DragonBack"});
            dragonFront=Add(host.front,new Node2D{Name="DragonFront"});
            SyncDragon();
        }

        protected void SyncDragon(){
            // Follow the shrink tween. Preserve encounter zoom, enlargement
            // and the original attack direction if another card turns the hero.
            float k=Math.Max(1,visual.DefaultScale/Math.Max(.001f,visual.Scale.Y));
            var desired=Transform2D.Identity.Scaled(Vector2.One*k)*atCast;
            dragonBack.Transform=(host.layer.Transform*host.back.Transform).AffineInverse()*desired;
            dragonFront.Transform=(host.layer.Transform*host.front.Transform).AffineInverse()*desired;
        }
    }
    private sealed class Landing:DragonEffect,ITransformation
    {
        private static Dictionary<(bool,int),FrameData> frames=new();
        internal static bool Ready=>frames.Count>0;
        internal static void Load(){
            if(Ready)return;
            var data=ReadFrames("landing");
            foreach(int i in new[]{18,32,59,84})
                if(!data.ContainsKey((false,i)))throw new IOException("Missing dragon frame "+i);
#if LORD_PACKED
            if(!data.ContainsKey((true,11))||!data.ContainsKey((true,90)))
#else
            if(!data.ContainsKey((true,0))||!data.ContainsKey((true,90)))
#endif
                throw new IOException("Missing transformation");
            frames=data;
        }
        private readonly Node2D orb,shadow;
        private readonly Color bodyTint,orbTint,shadowTint;
        private readonly Sprite2D field,caster;
        private readonly Vector2 size;
        private float age;
        private bool hit,lift;
        internal CardPlay Play {get;}
        private readonly bool cast;
        public Landing(BattleEffects host,NCreature[] enemies,CardPlay play):base(host){
            Play=play;
            cast=play.Card is CrushUnder;
            orb=host.layer.GetNode<Node2D>("Orrery");
            shadow=host.layer.GetNode<Node2D>("Shadow");
            var xs=enemies.Select(n=>dragonBack.ToLocal(n.VfxSpawnPosition).X).ToArray();
            var floor=enemies.Average(n=>dragonBack.ToLocal(n.GlobalPosition).Y)-10;
            var center=new Vector2((xs.Min()+xs.Max())*.5f,floor);
            // Keep the cropped torso above the viewport even in zoomed-out rooms.
            float top=dragonBack.GetGlobalTransformWithCanvas().AffineInverse().Origin.Y;
            size=new(Math.Clamp((xs.Max()-xs.Min()+365)/575,.82f,1.55f),Math.Max(1,(floor-top+18)/443));
            field=Add(dragonBack,new Sprite2D{Name="LandingField",Centered=false,Position=center});
            caster=Add(host.front,new Sprite2D{Name="LandingCaster",Centered=false});
            ShowBars();
            host.transformed?.Release();
            host.motions.Clear();
            host.transformed=this;
            // Keep Spine and its palm anchor running throughout the transformation.
            bodyTint=host.Artwork.Modulate;orbTint=orb.Modulate;shadowTint=shadow.Modulate;
            Trace($"landing enemies={xs.Length} center={center} scale={size}");
            Step(0);
        }
        public void Release(){
            if(host.transformed!=this)return;
            host.transformed=null;
            if(Live(caster))caster.Hide();
            if(Live(shadow))shadow.Modulate=shadowTint;
            if(Live(host.Artwork))host.Artwork.Modulate=bodyTint;
            if(Live(orb))orb.Modulate=orbTint;
        }
        public override void Free(){Release();base.Free();}
        internal void Contact(){
            if(hit)return;
            hit=true;
            Trace($"landing contact lead={age}");
            NGame.Instance?.ScreenShake(ShakeStrength.Medium,ShakeDuration.Short);
            age=.3f;
            Render();
        }
        public override bool Step(float delta){
            age+=delta*Rate;
            if(!hit&&age>=(cast ? .70f : .38f))Contact();
            if(age>=1.91f)return false;
            if(!lift&&age>=.985f){
                lift=true;
                NGame.Instance?.ScreenShake(ShakeStrength.Weak,ShakeDuration.Short);
            }
            Render();
            return true;
        }
        private void Render(){
            SyncDragon();
            // Crush Under has an extra Cast before the attack. Use it for entry.
            float t=hit?age:Math.Min(.283f,age*(cast ? .91f : 1.78f));
            int i=Mathf.RoundToInt(t*60);
            Show(field,false,i,size);
            if(host.transformed!=this)return;
            if(t>=1.59f){Release();return;}
            // Only sparkles are baked on return. Reveal the actual idle pose
            // and its moving orrery so release never swaps positions or phases.
            float reveal=Mathf.SmoothStep(1.25f,1.49f,t);
#if LORD_PACKED
            reveal+=1-Mathf.SmoothStep(.02f,.16f,t);
#elif C1_LOCAL
            if(SkinSettings.Alternate)reveal+=1-Mathf.SmoothStep(.02f,.16f,t);
#endif
            host.Artwork.Modulate=new Color(bodyTint,bodyTint.A*reveal);
            orb.Modulate=new Color(orbTint,orbTint.A*Mathf.SmoothStep(1.34f,1.49f,t));
            shadow.Modulate=new Color(shadowTint,shadowTint.A*(1-Ramp(t,.04f,.16f)+reveal));
            Show(caster,true,i,Vector2.One);
        }
        private static void Show(Sprite2D sprite,bool hero,int i,Vector2 scale){
            sprite.SetMeta("frame",i);
#if C1_LOCAL
            if(hero&&i<=10&&SkinSettings.Alternate){sprite.Hide();return;}
            var art=frames;
#else
            var art=hero&&i<=10&&SkinSettings.Alternate?AlternateCasters:frames;
#endif
            if(!art.TryGetValue((hero,i),out var frame)){sprite.Hide();return;}
            sprite.Texture=frame.Texture;
            sprite.Offset=frame.Offset/frame.Scale;
            sprite.Scale=scale*frame.Scale;
            sprite.Show();
        }
    }
}
