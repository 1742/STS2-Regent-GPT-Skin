using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Powers;

namespace GPTRegent;

internal sealed partial class Motions
{
    private GodotObject? wingChest,wingNeck;

    // Return the visible chest in the common creature layer. Mirroring and
    // scaling of the entire creature are inherited once by both siblings.
    internal (Vector2 position,float pitch) WingPose(){
#if LORD_LOCAL
        if(lord!=null)return lord.Wing;
#endif
#if C1_LOCAL
        if(bones!=null){
            // Forward transform of the bodice in bones.gdshader. p already
            // contains idle, recoil, action blending and pelvis filtering.
            var hip=new Vector2(309,310);
            float angle=p[2]*Rad;
            var chest=hip+(new Vector2(318,208)-hip).Rotated(angle);
            return (bones.Transform*(chest+new Vector2(p[0]-284,p[1]-751)),angle);
        }
#endif
        if(current!=null&&current!="writing"){
            // Use the displayed index, including the accelerated guard ramp.
            var samples=WingTrack(current=="powerBody"?"power":current,SkinSettings.Alternate);
            int i=action.GetMeta("frame").AsInt32()*3;
            return (new Vector2(samples[i],-samples[i+1])*(.205f/16),samples[i+2]*.001f);
        }
        if(live&&actor!=null&&action.Visible){
            var point=actor.Point("chest");
            var axis=actor.Point("chest",100,0)-point;
            return (new Vector2(point.X,-point.Y)*.205f,-MathF.Atan2(axis.Y,axis.X));
        }
        GodotObject Find(string name)=>body.Call("get_skeleton").AsGodotObject().Call("find_bone",name).AsGodotObject();
        static Vector2 Read(GodotObject joint)=>new(joint.Call("get_world_x").AsSingle(),-Math.Abs(joint.Call("get_world_y").AsSingle()));
        var origin=Read(wingChest??=Find("chest"));
        var up=Read(wingNeck??=Find("neck"))-origin;
        // The setup neck sits 10 units forward and 88 above the chest.
        return (body.Transform*origin,new Vector2(10,-88).AngleTo(up));
    }
}

internal sealed partial class BattleEffects
{
    // Read the game's own counter. This includes auto-play, repeated plays,
    // stacking and the sentinel used on the turn Void Form ends.
    private sealed class VoidWings
    {
        private static readonly System.Reflection.FieldInfo? Data=AccessTools.Field(typeof(PowerModel),"_internalData"),
            Played=typeof(VoidFormPower).GetNestedType("Data",System.Reflection.BindingFlags.NonPublic)?.GetField("cardsPlayedThisTurn"),
            Stock=AccessTools.Field(typeof(VoidFormPower),"_vfx");
        private record Frame(ImageTexture Sheet,Rect2 Region,float Fan,Vector2[] Points);
        private static readonly Dictionary<string,List<Frame>> Clips=new();
        private static ImageTexture star=null!;
        private static void Prepare(){
            if(Clips.Count!=0)return;
            if(Data==null||Played==null||Stock==null)throw new IOException("Void Form fields changed");
            var pages=new Dictionary<string,ImageTexture>();
            var clips=new Dictionary<string,List<Frame>>();
            foreach(var line in Godot.FileAccess.GetFileAsString("res://gpt_regent/wing.tsv").Split('\n',StringSplitOptions.RemoveEmptyEntries)){
                var a=line.Split('\t');
                float F(int i)=>float.Parse(a[i],System.Globalization.CultureInfo.InvariantCulture);
                if(!pages.TryGetValue(a[1],out var sheet))pages[a[1]]=sheet=LoadEffectSheet("wing"+a[1]);
                if(!clips.TryGetValue(a[0],out var frames))clips[a[0]]=frames=new();
                var points=Enumerable.Range(0,16).Select(i=>new Vector2(F(5+i*2),F(6+i*2))).ToArray();
                frames.Add(new(sheet,new(F(2),F(3),400,216),F(4),points));
            }
            foreach(var key in new[]{"enter","refresh","open0","open1","idle0","idle1"})
                if(!clips.ContainsKey(key))throw new IOException("Missing wing clip "+key);
            star=LoadEffectSheet("wing-star");
            foreach(var pair in clips)Clips.Add(pair.Key,pair.Value);
        }

        private readonly Creature owner;
        private readonly Node2D node,shadow;
        private CanvasItem? hidden;
        private Frame? frame;
        private float clock,cast=10,charge,from,transition=1;
        private int remaining=-1;
        private bool first,pending;
        private float markings=1;
        internal bool Active=>pending||owner.GetPower<VoidFormPower>()!=null;
        internal VoidWings(Creature owner,Node2D layer,Node2D body){
            Prepare();
            this.owner=owner;
            shadow=layer.GetNode<Node2D>("Shadow");
            node=new Node2D{Name="VoidWings",Visible=false,Scale=Vector2.One*.41f,
                TextureFilter=CanvasItem.TextureFilterEnum.Linear};
            layer.AddChild(node);layer.MoveChild(node,body.GetIndex());
            node.Draw+=Draw;
        }
        internal bool Cast(bool form){
            bool active=owner.GetPower<VoidFormPower>()!=null;
            if(!form&&!active)return false;
            first=!active&&!pending;
            pending=form&&!active;
            cast=0;
            Trace(first?"wings enter":"wings spread");
            return true;
        }
        internal void Hide(bool fallback=false){
            pending=false;remaining=-1;charge=from=0;transition=1;cast=10;first=false;
            node.Hide();
            // Stock AfterRemoved only dims its node. Showing it on normal
            // removal leaves four blue rays behind the untransformed hero.
            if(fallback&&Live(hidden))hidden!.Show();
            hidden=null;
        }
        private static float Smooth(float a,float b,float t)=>Mathf.SmoothStep(a,b,t);
        internal void Step(float dt,float rate,Motions motions,int mantleTick,bool suppress=false){
            var power=owner.GetPower<VoidFormPower>();
            clock+=dt;cast+=dt*rate;
            if(power!=null)pending=false;
            if(power==null&&(!pending||cast>2)){
                if(remaining>=0||pending||hidden!=null)Hide();
                return;
            }
            int n=0;
            if(power!=null){
                if(Data!.GetValue(power) is object data && Played!.GetValue(data) is int used)
                    n=Math.Max(0,power.Amount-used);
                if(Stock!.GetValue(power) is CanvasItem original && Live(original)){
                    if(AppearanceOwner.Managed&&hidden!=original&&!original.HasMeta("gpt_void_rebind")){
                        original.SetMeta("gpt_void_rebind",true);
                        foreach(var follower in original.FindChildren("*","",true,false).OfType<MegaCrit.Sts2.Core.Nodes.Vfx.Utilities.NSpineSpriteBoneFollower>()){
                            follower.TreeEntered+=()=>{
                                for(Node? n=follower.GetParent();n!=null;n=n.GetParent())
                                    if(n is MegaCrit.Sts2.Core.Nodes.Combat.NCreatureVisuals v){
                                        if(v.SpineBody!=null){
                                            follower.SetSpineSprite(v.SpineBody,follower.Get("_boneName").AsString());
                                        }
                                        break;
                                    }
                            };
                        }
                    }
                    hidden=original;
                    if(original.Visible)original.Hide();
                }
            }
            if(suppress){node.Hide();return;}
            if(n!=remaining){
                from=charge;remaining=n;transition=0;
                node.SetMeta("remaining",n);Trace("wings remaining "+n);
            }
            transition=Math.Min(1,transition+dt*rate/(remaining>from?.54f:.34f));
            charge=Mathf.Lerp(from,Math.Min(4,n),Smooth(0,1,transition));
            if(mantleTick<0&&first&&cast<.22f){node.Hide();return;}
            float lit=Math.Min(1,charge);
            float spread=Smooth(.23f,.72f,cast)*(1-Smooth(1.01f,1.69f,cast));
            string key;float u;
            // Meet the folded sequence at full extension. Only the charge
            // markings crossfade. The two membranes never overlap.
            if(mantleTick>=0)spread=Smooth(0,7,mantleTick)*(1-Smooth(53,63,mantleTick));
            markings=mantleTick<0?1:1-spread;
            if(mantleTick<0&&first&&cast<1.70f){key="enter";u=(cast-.22f)/1.48f;}
            else if(spread>0&&lit>=1){key="open1";u=spread;}
            else if(spread>0){
                // Spend the last charge during a cast without snapping the
                // silhouette from the wide to the folded resting position.
                key="open0";u=spread+(1-spread)*lit*.46f;
            }else if(lit>0&&lit<1){key="refresh";u=lit;}
            else{key=lit>0?"idle1":"idle0";u=1-Math.Abs(clock%4.6f/2.3f-1);}
            var frames=Clips[key];
            frame=frames[Math.Clamp((int)MathF.Round(u*(frames.Count-1)),0,frames.Count-1)];
            var (position,pitch)=motions.WingPose();
            node.Position=position;
            // Let the tips yield to the torso without swinging the full span.
            node.Rotation=pitch*.5f;
            // Both dragon transformations already fade the ground shadow.
            node.Modulate=new Color(1,1,1,mantleTick is >=8 and <=52?0:shadow.Modulate.A);
            node.Show();node.QueueRedraw();
        }
        private void Draw(){
            if(frame==null)return;
            node.DrawTextureRectRegion(frame.Sheet,new Rect2(-625,-368.75f,1250,675),frame.Region);
            float night=markings*(first?Smooth(.59f,1.06f,cast):1),lit=Math.Min(1,charge);
            if(night<=0)return;
            for(int side=0;side<2;side++){
                int start=8*side;
                var line=new Color(.85f,.84f,1,night*(.32f+.53f*lit));
                for(int j=1;j<(charge>2?8:5);j++)
                    node.DrawLine(frame.Points[start+j-1],frame.Points[start+j],line,2,true);
                for(int i=0;i<4;i++){
                    float a=Math.Clamp(charge-i,0,1)*night;
                    if(a<=0)break;
                    var p=frame.Points[start+2*i+1];
                    float r=64+4*MathF.Sin(clock*1.4f);
                    node.DrawTextureRect(star,new Rect2(p-Vector2.One*r,Vector2.One*(2*r)),false,new Color(1,1,1,a));
                }
                float edge=125+439*frame.Fan;
                for(int i=0;i<26;i++){
                    float f=(i*.618034f+clock*.24f+side*.17f)%1;
                    float h=i*37%29/29f,v=i*19%31/31f,z=i*13%23/23f;
                    float x=(side==0?3:-30)+(side==0?.91f:-1)*(edge-36+f*87+v*23);
                    float y=127-109*frame.Fan-z*74-f*84;
                    var color=h>.7f?new Color("fff1c5"):new Color("b8a3fe");
                    color.A=night*MathF.Sin(MathF.PI*f)*(.35f+.53f*lit);
                    node.DrawRect(new Rect2(x,y,h*5+1,h*5+1),color);
                }
            }
        }
    }
}
