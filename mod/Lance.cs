using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Commands.Builders;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Hooks;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Vfx.Utilities;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private static class HitPlans
    {
        internal sealed class Plan { internal int Count=1; }
        private static readonly System.Runtime.CompilerServices.ConditionalWeakTable<AttackCommand,Plan> plans=new();
        // Observe the engine's resolved count without running modifiers twice.
        private static void CountHits(ICombatState __0,AttackCommand __1,decimal __result){
            Execution.BeforeHits(__0,__1,__result);
            if(plans.TryGetValue(__1,out var p))p.Count=(int)Math.Clamp(decimal.Ceiling(__result),1,int.MaxValue);
        }
        internal static Plan Observe(AttackCommand cmd)=>plans.GetValue(cmd,_=>new Plan());
        internal static void Install(){
            new Harmony("gpt.regent.cosmetic.hitcount").Patch(AccessTools.Method(typeof(Hook),nameof(Hook.ModifyAttackHitCount)),
                postfix:new HarmonyMethod(typeof(HitPlans),nameof(CountHits)));
        }
    }

    private sealed class Lance:LayeredEffect
    {
        private static Dictionary<(bool,int),FrameData> frames=new();
        internal static bool Ready=>frames.Count>0;
        internal static void Load(){
            if(Ready)return;
            var data=ReadFrames("lance");
            foreach(int start in new[]{0,100,200,300})
                for(int i=0;i<(start<200?48:25);i++)
                    if(!data.ContainsKey((false,start+i)))throw new IOException("Missing lance frame "+(start+i));
            frames=data;
        }
        internal static void Bind(AttackCommand cmd,BattleEffects host,NCreature node,Creature target){
            var plan=HitPlans.Observe(cmd);
            Lance? fx=null;
            cmd.WithAttackerFx(()=>{
                try{
                    if(fx==null&&Live(node)&&Live(host.front)){
                        fx=new Lance(host,node,target,plan.Count);
                        host.playing.Add(fx);
                    }
                }catch(Exception e){GD.PushError("[GPTRegent] lance launch ",e);}
                return null;
            });
            cmd.WithHitVfxNode(_=>{
                try{if(fx!=null&&host.playing.Contains(fx))fx.Hit();}
                catch(Exception e){GD.PushError("[GPTRegent] lance contact ",e);}
                return null;
            });
        }
        private readonly BattleEffects host;
        private readonly Creature target;
        private readonly int count;
        private readonly Vector2 entry,axis;
        private readonly Sprite2D shaft,ring,burst;
        private readonly Sprite2D[] sparks;
        private readonly float[] times={-1000,-1000,-1000,-1000};
        private readonly Polygon2D sky,line,core;
        private readonly Rift.Slice? slice;
        private readonly Node2D spray;
        private float sprayFade;
        // Stagger the lifetimes so sparks keep flying between damage ticks.
        // Draw in local space with a fixed budget even on very long attacks.
        private void DrawSparks(){
            for(int i=0;i<84;i++){
                float life=175+((i*73)%215);
                float p=((age/life+i*.618034f)%1);
                if(p*life>age-first)continue;
                float a=(i%2==0?1:-1)*(.7f+(i*1.38197f%2.35f));
                var dir=Vector2.FromAngle(a);
                float distance=19+(95+i*37%146)*p*(1.45f-.45f*p);
                var point=dir*distance+new Vector2(-32*p,78*p*p);
                var tangent=(dir+new Vector2(-.15f,p*.8f)).Normalized();
                float k=(1-p)*sprayFade;
                var tail=point-tangent*((8+i%25)*k);
                var color=i%5==0?new Color(.82f,.73f,1,k):new Color(1,.57f,.13f,k);
                spray.DrawLine(tail,point,color,3.6f*k,true);
                spray.DrawLine(tail.Lerp(point,.38f),point,new Color(1,.97f,.73f,k),1.9f*k,true);
            }
        }
        private float first;
        private float age,last,finish=-1,gap=365,depth,baseDepth,turn;
        private int hits;
        private bool multi=>count>1;
        private Sprite2D Art(string name)=>Add(host.front,new Sprite2D{Name=name,Centered=false,ZIndex=1,Visible=false});
        private Polygon2D Ray(float length,float width,Color color)=>Add(host.front,new Polygon2D{
            Position=entry,Rotation=axis.Angle(),ZIndex=1,Color=color,Visible=false,
            Polygon=new Vector2[]{new(-length,0),new(0,-width),new(length,0),new(0,width)}});
        private Lance(BattleEffects host,NCreature node,Creature target,int count){
            this.host=host;this.target=target;this.count=count;
            var end=host.front.ToLocal(node.VfxSpawnPosition);
            float a=Mathf.Lerp(.46f,.34f,Ramp(Math.Abs(end.X),504,713));
            axis=new Vector2(end.X<0?-MathF.Cos(a):MathF.Cos(a),MathF.Sin(a));
            entry=end-axis*(multi?30:0);
            ShowBars(true);
            sky=Add(host.back,new Polygon2D{Name="LanceSky",Polygon=new Vector2[]{new(-5000,-3000),new(5000,-3000),new(5000,3000),new(-5000,3000)},Color=Colors.Transparent});
            line=Ray(610,11,new Color(.74f,.71f,1));core=Ray(560,6,Colors.White);
            if(Rift.Ready)slice=new Rift.Slice(Add(host.front,new Node2D{Name="LanceSlice",ZIndex=1}));
            shaft=Art("Lance");ring=Art("LanceRing");burst=Art("LanceExit");
            spray=Add(host.front,new Node2D{Name="LanceSpray",Position=entry,Rotation=axis.Angle(),ZIndex=1,Visible=false});
            spray.Draw+=DrawSparks;
            sparks=Enumerable.Range(0,times.Length).Select(_=>Art("LanceSpark")).ToArray();
            if(multi)host.motions.HoldDrill();
        }
        private void Hit(){
            if(finish>=0)return;
            if(hits>0)gap=Math.Max(1,age-last);
            if(hits==0)first=age;
            last=age;hits++;
            Trace($"lance hit {hits}/{count} age={age} depth={depth}");
            if(hits>=count)Finish();
            else{times[hits%times.Length]=age;host.motions.HoldDrill();}
        }
        private void Finish(){
            finish=age;baseDepth=depth;
            if(multi)host.motions.HoldDrill(false);
            NGame.Instance?.ScreenShake(ShakeStrength.Weak,ShakeDuration.Short);
            Trace($"lance finish {hits}/{count}");
        }
        private void DrawFrame(Sprite2D s,int id,float distance,float alpha,float scale=1){
            s.Visible=alpha>0;
            if(!s.Visible)return;
            var f=frames[(false,id)];
            s.Texture=f.Texture;s.Offset=f.Offset/f.Scale;s.Scale=Vector2.One*scale*f.Scale;
            s.Position=entry+axis*distance;s.Rotation=axis.Angle();s.Modulate=new Color(1,1,1,alpha);
        }
        private void Flash(Sprite2D s,float t,bool final){
            if(t<0||t>=625){s.Hide();return;}
            DrawFrame(s,(final?300:200)+(int)(t/25),final&&multi?73:0,1,final&&multi?.85f:1);
        }
        public override bool Step(float delta){
            float dt=delta*1000*Rate;age+=dt;
            float u=age-last;
            if(finish<0&&(target.IsDead||u>2000)){
                if(hits==0)return false;
                Finish();
            }
            float v=finish<0?-1000:age-finish;
            if(v>720)return false;
            float launch=hits>0?1:MathF.Pow(Ramp(age,42,150),2);
            float exit=MathF.Pow(Ramp(v,48,196),1.6f);
            // One continuous angular clock, independent of hit timing and count.
            turn+=dt*(hits==0?.0026f+.0049f*Ramp(age,42,150):multi?.0075f:.00055f);
            float roll=turn+.83f*exit;
            if(!multi&&hits>0)roll+=.97f*(1-MathF.Pow(1-Ramp(u,28,275),2));
            int frame=Mathf.RoundToInt(48*roll)%48;
            if(multi&&hits>0){
                float q=Ramp(u,0,gap);
                depth=finish<0?62*(hits-1+q+.24f*MathF.Sin(Mathf.Tau*q)/Mathf.Tau)/(count-1)
                    :baseDepth+26*Ramp(v,0,100);
            }
            float reach=Math.Max(180,Math.Abs(entry.X)-160);
            float tip=-reach*(1-launch)+depth+680*exit;
            DrawFrame(shaft,frame,tip,Ramp(age,0,45)*(1-Ramp(v,134,204)),.32f+.68f*Ramp(age,0,62));
            DrawFrame(ring,100+frame,0,multi&&hits>0?1-Ramp(v,64,192):0);
            for(int i=0;i<times.Length;i++)Flash(sparks[i],age-times[i],false);
            float cutTime=v-(multi?88:65);
            if(slice!=null&&cutTime>=-75)
                slice.Draw(entry+axis*(multi?30:0),axis,Math.Sign(axis.X),cutTime);
            sprayFade=1-Ramp(v,65,210);
            spray.Visible=multi&&hits>0&&sprayFade>0;
            if(spray.Visible)spray.QueueRedraw();
            Flash(burst,v-(multi?88:0),true);
            float streak=v-(multi?65:0);
            float alpha=slice!=null?0:Ramp(streak,48,108)*(1-Ramp(streak,128,402));
            line.Visible=core.Visible=alpha>0;line.Modulate=core.Modulate=new Color(1,1,1,alpha);
            sky.Color=new Color(.078f,.047f,.173f,.29f*Ramp(age,0,90)*(1-Ramp(v,215,720)));
            Light=hits==0?0:(finish<0?.42f:1)*(1-Ramp(u,25,230));
            return true;
        }
    }
}
