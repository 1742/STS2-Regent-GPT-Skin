using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Nodes.Vfx;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private sealed class Dot:LayeredEffect
    {
        private static Dictionary<(bool,int),FrameData>? frames;
        internal static void Install(){
            var art=ReadFrames("dot");
            for(int i=0;i<22;i++)if(!art.ContainsKey((false,i)))throw new IOException("Missing Dot frame "+i);
            new Harmony("gpt.regent.cosmetic.dot").Patch(
                AccessTools.Method(typeof(NMinionDiveBombVfx),"Create",new[]{typeof(Creature),typeof(Creature)}),
                prefix:new HarmonyMethod(typeof(Dot),nameof(ReplaceDive)));
            frames=art;
        }

        private static bool ReplaceDive(Creature __0,Creature __1,ref NMinionDiveBombVfx? __result){
            if(Execution.ReplacingDive(__0,__1)){__result=null;return false;}
            if(!Active.TryGetValue(__0,out var host)||!host.effectsEnabled||Launch(host,__1,1)==null)return true;
            __result=null;
            return false;
        }

        internal static Dot? Launch(BattleEffects host,Creature foe,float seconds){
            if(frames==null||host.death!=null||!Live(host.front)||
               NCombatRoom.Instance?.GetCreatureNode(foe) is not {} target||!Live(target))return null;
            var dot=new Dot(host,target,seconds);
            host.playing.Add(dot);
            Trace("dot launch "+seconds);
            return dot;
        }

        private readonly Node2D root;
        private readonly NCreature target;
        private readonly Sprite2D star,burst;
        private readonly Line2D[] trail;
        private readonly float duration,sign;
        private Vector2 end;
        private float age;
        private bool landed;
        private Dot(BattleEffects host,NCreature target,float seconds){
            root=host.front;this.target=target;duration=seconds;
            end=root.ToLocal(target.VfxSpawnPosition);
            sign=end.X<0?-1:1;
            ShowBars(true);
            var taper=new Curve();taper.AddPoint(Vector2.Zero);taper.AddPoint(Vector2.One);
            trail=new[]{(22,"53416a"),(17,"d7c7ed"),(8,"fff2c8")}.Select(pair=>
                Add(root,new Line2D{Width=pair.Item1,DefaultColor=new Color(pair.Item2),WidthCurve=taper,Visible=false})).ToArray();
            star=Add(root,new Sprite2D{Name="WhiteDot",Visible=false});
            burst=Add(root,new Sprite2D{Name="DotStars",Visible=false,Scale=new Vector2(sign,1)*.5f});
        }
        private Vector2 At(float p){
            float k=.5f+4*MathF.Pow(p-.5f,3);
            float height=237*(1-MathF.Pow(2*p-1,4));
            return new Vector2(sign*100,-142).Lerp(end,k)-new Vector2(0,height);
        }
        internal void Contact(){if(!landed)age=duration;}
        public override bool Step(float delta){
            age+=delta*Rate;
            if(!landed&&Live(target))end=root.ToLocal(target.VfxSpawnPosition);
            if(!landed&&age>=duration){
                age=duration;landed=true;
                Trace("dot contact "+end);
            }
            float u=age-duration,p=Math.Min(1,age/duration);
            if(u>=.30f)return false;
            float rush=Ramp(p,.69f,.83f);
            var pos=At(p);
            var dir=pos-At(Math.Max(0,p-.014f));
            float angle=MathF.Atan2(dir.Y,sign*dir.X);
            float roll=Mathf.Tau*Ramp(p,.24f,.68f);
            star.Visible=u<.045f;
            star.Texture=frames![(false,p<.23f?0:p<.73f?2:rush>.4f?3:1)].Texture;
            star.Position=pos;
            star.Rotation=sign*(roll+Mathf.Lerp(-.13f,angle*.66f,rush));
            star.Scale=new Vector2(sign*(1+.15f*rush),1-.1f*rush)*(.34f+.16f*Ramp(p,0,.06f));
            star.Modulate=new Color(1,1,1,1-Ramp(u,0,.045f));
            foreach(var line in trail){
                line.Visible=rush>0&&u<.11f;
                if(!line.Visible)continue;
                line.Modulate=new Color(1,1,1,rush*(1-Ramp(u,0,.11f)));
                line.ClearPoints();
                for(int i=0;i<=16;i++)line.AddPoint(At(p-.14f*(1-i/16f)));
            }
            burst.Visible=landed;
            if(landed){
                burst.Position=end;
                burst.Texture=frames[(false,4+Math.Min(17,(int)(u*60)))].Texture;
            }
            return true;
        }
    }
}
