using Godot;
using HarmonyLib;
using System.Globalization;
using System.Reflection;
using System.Reflection.Emit;
using System.Runtime.CompilerServices;
using MegaCrit.Sts2.Core.Commands;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Commands.Builders;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Models.Powers;
using MegaCrit.Sts2.Core.HoverTips;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.HoverTips;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Nodes.Vfx;
using MegaCrit.Sts2.Core.Nodes.Vfx.Utilities;

namespace GPTRegent;
internal sealed partial class BattleEffects
{
    private Blades? blades;
    private sealed class Blades:LayeredEffect
    {
        // One screen sample after accumulating all active seams. The supplied
        // basis accounts for encounter zoom and the viewport's stretch mode.
        private const string Code="""
            shader_type canvas_item;
            render_mode unshaded;
            uniform sampler2D scene : hint_screen_texture, repeat_disable, filter_linear;
            uniform vec4 cuts[10];
            uniform vec3 amounts[10];
            uniform vec2 bx;
            uniform vec2 by;
            uniform bool area;
            varying vec2 p;
            void vertex(){p=VERTEX;}
            void fragment(){
                vec2 delta=vec2(0.0);
                for(int i=0;i<10;i++){
                    if(!area && i>0)break;
                    vec2 axis=cuts[i].zw;
                    vec2 rel=p-cuts[i].xy;
                    float side=dot(rel,vec2(-axis.y,axis.x));
                    float weight=area?max(0.0,1.0-abs(side)/185.0):1.0-smoothstep(81.0,177.0,length(rel));
                    delta+=axis*sign(side)*weight*amounts[i].x;
                }
                if(area){
                    delta*=smoothstep(576.0,714.0,p.x)*(1.0-smoothstep(1185.0,1280.0,p.x))
                          *smoothstep(64.0,126.0,p.y)*(1.0-smoothstep(477.0,544.0,p.y));
                }
                if(length(delta)<0.05)discard;
                COLOR=vec4(textureLod(scene,SCREEN_UV+(bx*delta.x+by*delta.y)*SCREEN_PIXEL_SIZE,0.0).rgb,1.0);
            }
            """;
        private static Shader? shader;
        private static Dictionary<(bool,int),FrameData> art=new();
        private static float[][] path=[];
        internal static void Load(){
            if(shader!=null)return;
            art=ReadFrames("blade");
            path=Godot.FileAccess.GetFileAsString("res://gpt_regent/blade-path.tsv")
                .Split('\n',StringSplitOptions.RemoveEmptyEntries)
                .Select(line=>line.Split('\t').Select(v=>float.Parse(v,CultureInfo.InvariantCulture)).ToArray()).ToArray();
            if(path.Length!=266||art.Count!=236)throw new IOException("Incomplete blade artwork");
            shader=new Shader{Code=Code};
        }
        internal static void Install(){
            var h=new Harmony("gpt.regent.cosmetic.blades");
            h.Patch(AccessTools.Method(typeof(AttackCommand),nameof(AttackCommand.WithHitVfxNode)),
                prefix:new HarmonyMethod(typeof(Blades),nameof(Filter)));
            h.Patch(AccessTools.Method(typeof(NSovereignBladeVfx),nameof(NSovereignBladeVfx.Forge)),
                postfix:new HarmonyMethod(typeof(Blades),nameof(Forged)));
            var damage=AccessTools.GetDeclaredMethods(typeof(CreatureCmd)).Single(m=>m.Name=="Damage"&&
                m.GetParameters().Any(p=>p.Name=="targetData"));
            var state=damage.GetCustomAttribute<AsyncStateMachineAttribute>()!.StateMachineType;
            h.Patch(AccessTools.Method(state,"MoveNext"),transpiler:new HarmonyMethod(typeof(Blades),nameof(WrapSpark)));
        }
        // A killing blow may never enter combat history. Pass the damage source
        // to the cosmetic factory without changing damage, timing or hurt logic.
        private static IEnumerable<CodeInstruction> WrapSpark(IEnumerable<CodeInstruction> instructions,MethodBase original){
            var source=AccessTools.Field(original.DeclaringType!,"cardSource");
            if(source?.FieldType!=typeof(CardModel))throw new MissingFieldException("cardSource");
            var code=instructions.ToList();
            var call=code.Single(i=>i.Calls(AccessTools.Method(typeof(NHitSparkVfx),nameof(NHitSparkVfx.Create))));
            call.opcode=OpCodes.Ldarg_0;call.operand=null;
            code.InsertRange(code.IndexOf(call)+1,new[]{
                new CodeInstruction(OpCodes.Ldfld,source),
                new CodeInstruction(OpCodes.Call,AccessTools.Method(typeof(Blades),nameof(Spark)))});
            return code;
        }
        private static NHitSparkVfx? Spark(Creature target,bool interactable,CardModel? source){
            if(Execution.ReplacingCard(source))return null;
#if VOID_LORD
            if(source?.Owner?.Creature is {} who && InForm(who))return null;
#endif
            if(source is SovereignBlade && Active.TryGetValue(source.Owner.Creature,out var host)&&host.blades!=null){
                Trace("blade spark replaced");return null;
            }
            return NHitSparkVfx.Create(target,interactable);
        }
        private static void Filter(AttackCommand __instance,ref Func<Creature,Node2D?> __0){
            if(__instance.CardPlay is not {} play||play.Card is not SovereignBlade||
                !Active.TryGetValue(play.Player.Creature,out var host))return;
#if VOID_LORD
            if(host.form==null&&host.blades==null)return;
#else
            if(host.blades==null)return;
#endif
            var type=__0.Method.DeclaringType;
            if(type==typeof(NBigSlashVfx)||type==typeof(NBigSlashImpactVfx)){
                Trace("blade replace "+type.Name);
                __0=_=>null;
            }
        }
        // Reattach the existing sword without issuing a new forge command.
        internal static void Restore(NCreature actor){
            foreach(var n in actor.GetTree().Root.FindChildren("*","",true,false).OfType<NSovereignBladeVfx>())
                if(n.Card?.Owner?.Creature==actor.Entity)Forged(n);
        }
        private static void Forged(NSovereignBladeVfx __instance){
            if(shader==null||__instance.Card?.Owner?.Creature is not {} who||
                !Active.TryGetValue(who,out var host)||!host.useEffects||!Live(host.layer)||host.death!=null)return;
#if VOID_LORD
            if(host.form!=null){host.form.HideBlade(__instance);return;}
#endif
            try{
                if(host.blades==null)host.playing.Add(host.blades=new Blades(host));
                host.blades.Bind(__instance);
            }catch(Exception e){GD.PushError("[GPTRegent] forge ",e);}
        }
        private readonly BattleEffects host;
        private readonly HashSet<NSovereignBladeVfx> stock=new();
        private readonly Node2D field;
        private readonly Sprite2D veil,slash,impact,seam;
        private readonly BackBufferCopy copy;
        private readonly Polygon2D shift;
        private readonly ShaderMaterial material=new(){Shader=shader};
        private readonly Vector4[] axes=new Vector4[10];
        private readonly Vector3[] amounts=new Vector3[10];
        private sealed class Slot(Sprite2D sprite,Sprite2D trail){
            public readonly Sprite2D Blade=sprite,Trail=trail;
            public float From,To,Born,Delay;
            public Vector2 Start;
            public bool Back;
        }
        private readonly List<Slot> slots=new();
        private Control? hovered;
        private void Unfocus(Control? hit){
            if(hit==null||hit!=hovered)return;
            hovered=null;
            if(Live(hit))NHoverTipSet.Remove(hit);
        }
        private void Hover(Control hit){
            if(Attacking||NCombatRoom.Instance?.Ui.Hand.InCardPlay!=false||NTargetManager.Instance.IsInSelection)return;
            var card=stock.Where(Eligible).MaxBy(n=>n.Card.DynamicVars.Damage.IntValue)?.Card;
            if(card==null)return;
            Unfocus(hovered);
            var tip=NHoverTipSet.CreateAndShow(hit,HoverTipFactory.FromCard(card));
            if(tip==null)return;
            hovered=hit;
            Trace("blade hover");
            tip.SetGlobalPosition(hit.GlobalPosition+Vector2.Right*hit.Size.X);
        }
        private float clock,orbit,layout,refine=-10,age=-1;
        private bool area,shaken;
        private Vector2 end;
        private Transform2D arena;
        private Bars? bars;
        private sealed class Bars:LayeredEffect{
            public Bars(){ShowBars(true);}
            public override bool Step(float dt)=>false;
        }
        internal bool Attacking=>age>=0;
        private Sprite2D Pic(Node parent,string name,int z=0)=>Add(parent,new Sprite2D{
            Name=name+nodes.Count,Centered=false,Visible=false,ZIndex=z,TextureFilter=CanvasItem.TextureFilterEnum.Linear});
        private Blades(BattleEffects h){
            host=h;
            veil=Pic(h.back,"BladeNight");
            field=Add(h.front,new Node2D{Name="BladeField",ZIndex=1});
            copy=Add(field,new BackBufferCopy{Visible=false,CopyMode=BackBufferCopy.CopyModeEnum.Viewport});
            shift=Add(field,new Polygon2D{Name="BladeShift",Visible=false,Material=material});
            slash=Pic(field,"Dimension");impact=Pic(field,"BladeImpact");seam=Pic(field,"BladeSeam");
        }
        private static float S(float a,float b,float t)=>Mathf.SmoothStep(a,b,t);
        private static float Out(float t)=>1-MathF.Pow(1-Math.Clamp(t,0,1),3);
        private static void Paint(Sprite2D s,int id,Vector2 p,float angle=0,float alpha=1,float x=1,float y=1){
            if(alpha<=0){s.Hide();return;}
            var f=art[(false,id)];
            s.Texture=f.Texture;s.Offset=f.Offset;s.Position=p;s.Rotation=angle;
            s.Scale=new Vector2(x,y);s.Modulate=new Color(1,1,1,alpha);s.Show();
        }
        private static int FrameAt(float t)=>Mathf.RoundToInt(t*60);
        private static bool Eligible(NSovereignBladeVfx node)=>Live(node)&&node.Card.Pile is {IsCombatPile:true,Type:not PileType.Exhaust}&&!node.Card.IsDupe;
        private int Count(){
            int d=0;bool any=false;
            foreach(var n in stock)if(Eligible(n)){any=true;d=Math.Max(d,n.Card.DynamicVars.Damage.IntValue);}
            return !any?0:d>=80?5:d>=60?4:d>=40?3:d>=25?2:1;
        }
        private void Bind(NSovereignBladeVfx node){
            bool added=stock.Add(node);
            node.Modulate=Colors.Transparent;
            node.GetNodeOrNull<Control>("%Hitbox")?.Hide();
            if(!Eligible(node))return;
            if(!added)refine=clock;
            Resize(Count());
            Trace($"blade forge damage={node.Card.DynamicVars.Damage.IntValue} count={slots.Count}");
        }
        private float Offset(Slot b)=>Mathf.Lerp(b.From,b.To,S(0,.85f,clock-layout));
        private void Resize(int n){
            if(n==slots.Count)return;
            foreach(var b in slots)b.From=Offset(b);
            layout=clock;
            while(slots.Count>n){
                var b=slots[^1];slots.RemoveAt(slots.Count-1);
                Unfocus(b.Blade.GetNode<Control>("BladeHover"));
                foreach(var p in new[]{b.Blade,b.Trail}){nodes.Remove(p);p.QueueFree();}
            }
            int old=slots.Count,j=0;
            while(slots.Count<n){
                float gap=0,pos=0;int at=0;
                for(int i=0;i<slots.Count;i++){
                    float a=slots[i].From,d=(i+1<slots.Count?slots[i+1].From:slots[0].From+1)-a;
                    if(d>gap){gap=d;pos=a+d/2;at=i+1;}
                }
                var b=new Slot(Pic(host.front,"OrbitBlade"),Pic(field,"BladeTrail")){
                    From=pos,Born=clock+(old==0&&j==0?0:.15f+.12f*j),Delay=j*.022f};
                var hit=new Control{Name="BladeHover",Position=new(-75,-11),Size=new(150,22),MouseFilter=Control.MouseFilterEnum.Pass};
                b.Blade.AddChild(hit);
                hit.MouseEntered+=()=>Hover(hit);
                hit.MouseExited+=()=>Unfocus(hit);
                slots.Insert(at,b);j++;
            }
            if(n==0)return;
            float start=slots.Select((b,i)=>b.From-(float)i/n).Average();
            for(int i=0;i<n;i++)slots[i].To=start+(float)i/n;
            Trace("blade count "+n);
        }
        private Vector2 Position(Slot b,out bool behind){
            float f=Mathf.PosMod(.068f+orbit/21.86f+Offset(b),1)*256;
            int i=(int)f%256;float[] a=path[i],d=path[(i+1)%256];
            behind=f>64&&f<199.68f;
            return new Vector2(Mathf.Lerp(a[0],d[0],f%1),Mathf.Lerp(a[1],d[1],f%1)+2*MathF.Sin(Mathf.Tau*(orbit/4+Offset(b))));
        }
        private void Parent(Slot b,bool behind){
            var parent=behind?host.back:host.front;
            if(b.Blade.GetParent()!=parent)b.Blade.Reparent(parent,false);
        }
        private void Rest(Slot b){
            var p=Position(b,out bool behind);Parent(b,behind);
            float born=clock-b.Born,heat=clock-refine;
            if(born<0)b.Blade.Hide();
            else if(born<.92f&&(heat>born||born<.43f))Paint(b.Blade,FrameAt(born),p);
            else if(heat<.62f)Paint(b.Blade,100+FrameAt(heat),p);
            else Paint(b.Blade,200,p);
        }
        internal void Launch(Creature? target){
            var room=NCombatRoom.Instance;
            if(room==null||slots.Count==0)return;
            Finish();
            Unfocus(hovered);
            area=host.owner.HasPower<SeekingEdgePower>();
            if(!area){
                if(target==null||room.GetCreatureNode(target) is not {} foe)return;
                end=host.front.ToLocal(foe.VfxSpawnPosition);
            }
            // Map preview coordinates to this viewport, independent of zoom.
            var screen=host.front.GetViewportRect();
            var basis=host.front.GetGlobalTransformWithCanvas().AffineInverse();
            arena=basis*new Transform2D(new Vector2(screen.Size.X/1280,0),new Vector2(0,screen.Size.Y/720),screen.Position);
            for(int i=0;i<slots.Count;i++){
                var b=slots[i];b.Start=Position(b,out b.Back);b.Delay=i*.022f;
                b.Blade.GetNode<Control>("BladeHover").Hide();
            }
            age=0;shaken=false;bars=new Bars();
            shift.Polygon=area?[new(576,64),new(1280,64),new(1280,544),new(576,544)]:
                [new(-180,-180),new(180,-180),new(180,180),new(-180,180)];
            material.SetShaderParameter("area",area);
            Trace($"blade launch area={area} count={slots.Count}"+(area?"":$" end={end}"));
        }
        private void Finish(){
            age=-1;Light=0;bars?.Free();bars=null;
            foreach(var p in new CanvasItem[]{copy,shift,veil,slash,impact,seam})p.Hide();
            foreach(var b in slots){b.Trail.Hide();b.Blade.GetNode<Control>("BladeHover").Show();}
        }
        private void Shift(Transform2D tr){
            shift.Transform=tr;copy.Show();shift.Show();
            var basis=shift.GetGlobalTransformWithCanvas();
            material.SetShaderParameter("bx",basis.X);material.SetShaderParameter("by",basis.Y);
            material.SetShaderParameter("cuts",axes);material.SetShaderParameter("amounts",amounts);
        }
        private void Area(float t){
            float dark=S(-.02f,.17f,t)*(1-S(.65f,1.08f,t));
            Paint(veil,600,Vector2.Zero,0,dark);veil.Transform=arena;
            int f=FrameAt(t-.2f);
            if(f>=0&&f<=56){Paint(slash,500+f,Vector2.Zero);slash.Transform=arena;}else slash.Hide();
            if(t<.22f||t>.89f){copy.Hide();shift.Hide();return;}
            for(int i=0;i<10;i++){
                var q=path[256+i];
                axes[i]=new(q[0],q[1],MathF.Cos(q[2]),MathF.Sin(q[2]));
                amounts[i]=new(q[4]*S(q[3],q[3]+.063f,t)*(1-S(.70f,.89f,t))*(1+.34f*S(.545f,.605f,t)),0,0);
            }
            Shift(arena);
        }
        private void Single(float t){
            float u=t-.31f,m=u-.047f;
            float zoom=slots.Count==5?1.13f:1;
            if(u>=0&&u<.72f)Paint(impact,300+FrameAt(u),end,0,1,zoom,zoom);
            else impact.Hide();
            Light=u<0?0:.48f*(1-S(0,.22f,u));
            var axis=(end-slots[Math.Min(1,slots.Count-1)].Start).Normalized();
            float close=S(.205f,.58f,m),open=Out((m+.047f)/.076f);
            Paint(seam,232,end,axis.Angle(),open*(1-close),Math.Max(.001f,open*(1-.42f*close)),1);
            float d=19*Out((m+.008f)/.053f)*(1-S(.139f,.302f,m));
            if(d<=.1f){copy.Hide();shift.Hide();return;}
            axes[0]=new(0,0,axis.X,axis.Y);amounts[0]=new(d,0,0);
            Shift(new Transform2D(0,end));
        }
        private void Move(Slot b,int i,float t){
            var p=b.Start;b.Trail.Hide();
            float home=t-(area?.91f:.68f)-b.Delay;
            if(home>=0){
                p=Position(b,out bool back);Parent(b,back);
                Paint(b.Blade,home<.32f?400+FrameAt(home):200,p);return;
            }
            if(area){
                float v=S(.07f,.175f,t),light=S(0,.095f,t)*(1-S(.115f,.205f,t));
                Paint(b.Blade,210+Mathf.RoundToInt(12*S(0,.09f,t)),p,0,1-v,1+.24f*v,1-.96f*v);
                Paint(b.Trail,233,p,0,light);return;
            }
            var ray=end-p;float d=ray.Length(),a=ray.Angle();var dir=ray.Normalized();
            float lag=slots.Count==1?0:i switch{0=>.012f,1=>0,2=>.022f,3=>.008f,_=>.017f};
            float launch=.199f+lag,hit=.31f+lag*.43f,u=t-hit;
            if(t<launch){
                Paint(b.Blade,210+Mathf.RoundToInt(12*S(.14f,.2f,t)),p-dir*34*S(0,.19f,t),a*S(0,.15f,t));return;
            }
            Parent(b,false);
            float speed=Math.Max(4200,(d-14)*1.45f/(hit-launch));
            float head=u<0?Mathf.Lerp(-34,d-48,MathF.Pow((t-launch)/(hit-launch),1.45f)):d-48+speed*u;
            var tr=host.front.GetGlobalTransformWithCanvas();var screen=host.front.GetViewportRect();
            var origin=tr*end;var step=tr.BasisXform(dir);
            float Edge(float pos,float v,float size)=>Math.Abs(v)<.001f?float.PositiveInfinity:((v>0?size:0)-pos)/v;
            float edge=Math.Min(Edge(origin.X,step.X,screen.Size.X),Edge(origin.Y,step.Y,screen.Size.Y));
            float tip=Math.Min(head+45,d+edge+115),tail=Mathf.Lerp(-75,d+edge+115,S(.018f,.338f,u));
            if(tip>tail)Paint(b.Trail,231,p+dir*tail,a,1-S(.04f,.31f,u),(tip-tail)/800,slots.Count==1?1:.67f);
            if(head<d+edge+100)Paint(b.Blade,230,p+dir*head,a);else b.Blade.Hide();
        }
        public override bool Step(float delta){
            stock.RemoveWhere(n=>!Live(n));
            if(host.death!=null||stock.Count==0)return false;
            float dt=delta*Rate;clock+=dt;
            if(!Attacking)Resize(Count());
            if(slots.Count==0)return true;
            if(Attacking){
                age+=dt;
                float t=area?age-.055f*Math.Clamp((age-.583f)/.059f,0,1):age-.047f*Math.Clamp((age-.329f)/.053f,0,1);
                if(!shaken&&t>=(area?.545f:.31f)){
                    shaken=true;NGame.Instance?.ScreenShake(ShakeStrength.Weak,ShakeDuration.Short);Trace("blade contact");
                }
                if(area)Area(t);else Single(t);
                for(int i=0;i<slots.Count;i++)Move(slots[i],i,t);
                if(t>(area?1.37f:1.12f)){Finish();Trace("blade return");}
            }else{
                if(hovered!=null&&NTargetManager.Instance.IsInSelection)Unfocus(hovered);
                if(hovered==null)orbit+=delta;
                foreach(var b in slots)Rest(b);
            }
            return true;
        }
        public override void Free(){
            bars?.Free();bars=null;
            Unfocus(hovered);
            foreach(var n in stock)if(Live(n)&&host.death==null){n.Modulate=Colors.White;n.GetNodeOrNull<Control>("%Hitbox")?.Show();}
            host.blades=null;Trace("blade cleanup");base.Free();
        }
    }
}
