using Godot;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Vfx.Utilities;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private sealed class Breath:DragonEffect,ITransformation
    {
        private static Dictionary<(bool,int),FrameData> frames=new();
        internal static bool Ready=>frames.Count!=0;
        internal static void Load(){
            if(Ready)return;
            var data=ReadFrames("breath");
            foreach(bool far in new[]{false,true})
                foreach(int i in new[]{10,22,27,34,47,127})
                    if(!data.ContainsKey((far,i)))throw new IOException("Incomplete breath "+i);
            frames=data;
        }
        private readonly Node2D orb,shadow;
        private readonly Color bodyTint,orbTint,shadowTint;
        private readonly Sprite2D neck,head,sweep,flash,caster;
        private readonly bool far;
        private readonly float sign,ground,baseY,start,stretch,left;
        private float age;
        private bool burst;
        private Sprite2D Art(Node parent,string name,int z=0)=>Add(parent,new Sprite2D{
            Name=name,Centered=false,Visible=false,ZIndex=z,RegionEnabled=true,
            TextureFilter=CanvasItem.TextureFilterEnum.Linear});
        internal Breath(BattleEffects host,NCreature target):base(host){
            var pos=dragonBack.ToLocal(target.VfxSpawnPosition);
            sign=pos.X<0?-1:1;
            float distance=Math.Abs(pos.X);
            far=distance>606;
            ground=dragonBack.ToLocal(target.GlobalPosition).Y-18;
            baseY=far?456:440;
            start=Math.Min(158,distance*.45f);
            stretch=(distance-start)/(far?556:347);
            // Extend only the offscreen end of the neck on wide or zoomed-out boards.
            var inv=dragonBack.GetGlobalTransformWithCanvas().AffineInverse();
            float edge=sign*inv.X.X>0?0:dragonBack.GetViewportRect().Size.X;
            left=Math.Min(start-470,sign*(inv*new Vector2(edge,0)).X-40);
            orb=host.layer.GetNode<Node2D>("Orrery");
            shadow=host.layer.GetNode<Node2D>("Shadow");
            neck=Art(dragonBack,"BreathNeck");head=Art(dragonBack,"BreathHead");
            sweep=Art(dragonBack,"BreathField");flash=Art(dragonFront,"BreathFlash",1);
            caster=Art(host.front,"BreathCaster");
            ShowBars(true);
            host.transformed?.Release();
            host.motions.Clear();
            host.transformed=this;
            bodyTint=host.Artwork.Modulate;orbTint=orb.Modulate;shadowTint=shadow.Modulate;
            Trace($"breath start far={far} target={pos} ground={ground} stretch={stretch}");
            Step(0);
        }
        public void Release(){
            if(host.transformed!=this)return;
            host.transformed=null;
            if(Live(caster))caster.Hide();
            if(Live(host.Artwork))host.Artwork.Modulate=bodyTint;
            if(Live(orb))orb.Modulate=orbTint;
            if(Live(shadow))shadow.Modulate=shadowTint;
        }
        public override void Free(){Release();base.Free();}
        internal void Damage()=>Trace($"breath damage age={age}");
        // Slice in untrimmed design coordinates. The shared mouth origin stays
        // fixed while the right edge follows the selected enemy, even on a kill.
        private static void Part(Sprite2D sprite,bool far,int id,float a,float b,float x,float y,float sx){
            if(!frames.TryGetValue((far,id),out var f)){sprite.Hide();return;}
            float l=Math.Max(a,f.Offset.X),h=Math.Min(b,f.Offset.X+f.Texture.GetWidth()*f.Scale);
            if(h<=l){sprite.Hide();return;}
            sprite.Texture=f.Texture;
            sprite.RegionRect=new Rect2((l-f.Offset.X)/f.Scale,0,(h-l)/f.Scale,f.Texture.GetHeight());
            sprite.Position=new Vector2(x+(l-a)*sx,y+f.Offset.Y);
            sprite.Scale=new Vector2(sx,1)*f.Scale;
            sprite.Show();
        }
        public override bool Step(float delta){
            SyncDragon();
            age+=delta*Rate;
            float t=Math.Min(age*1.5f,.53f)+Math.Max(0,age-.53f/1.5f);
            if(t>=1.46f)return false;
            if(!burst&&t>=.53f){
                burst=true;
                Trace($"breath burst age={age}");
                NGame.Instance?.ScreenShake(ShakeStrength.Medium,ShakeDuration.Short);
            }
            int i=Mathf.RoundToInt(t*50);
            sweep.SetMeta("frame",i);
            float y=ground-baseY;
            Part(neck,far,i,4,180,sign*left,y,sign*(start-288-left)/176);
            Part(head,far,i,180,468,sign*(start-288),y,sign);
            Part(sweep,far,i,468,1600,sign*start,y,sign*stretch);
            Part(flash,far,100+i,468,1600,sign*start,y,sign*stretch);
            if(host.transformed==this){
                float show=1-Mathf.SmoothStep(.008f,.12f,t)+Mathf.SmoothStep(.88f,1.1f,t);
                host.Artwork.Modulate=new Color(bodyTint,bodyTint.A*show);
                orb.Modulate=new Color(orbTint,orbTint.A*show);
                shadow.Modulate=new Color(shadowTint,shadowTint.A*show);
                Part(caster,false,200+i,0,1280,-310*sign,-490,sign);
                if(t>=1.13f)Release();
            }
            return true;
        }
    }
}
