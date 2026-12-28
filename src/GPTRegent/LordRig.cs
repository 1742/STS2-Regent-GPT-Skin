#if LORD_LOCAL
using Godot;
using System.IO.Compression;
using System.Text.Json;
using AstraStudy;

namespace AstraStudy {
    internal sealed partial class Actor {
        // Same local offsets as the reference Score.cs, sampled after Solve.
        internal Vector3 LordDelta(string name){
            int n=rig.Indices[name],parent=rig.parents[n];
            float f=Time%24*30;
            int i=(int)f%720,j=(i+1)%720;
            float Rest(int k)=>Mix(rig.native[i][k],rig.native[j][k],f-(int)f);
            var b=bones[n];
            return new(b.offset.X-Rest(n*3),b.offset.Y-Rest(n*3+1),
                b.rotation-(parent<0?0:bones[parent].rotation)-Rest(n*3+2));
        }
        internal string LordFar=>FarFingers();
        internal string LordNear=>Settle>.19f?(Id==80?NearFingers():"extended"):"near_hand";
    }
}

namespace GPTRegent {
internal sealed partial class Motions {
    LordRig? lord;
    internal void EnableLord(Node2D layer){
        lord=new LordRig(this,layer);
        action.SetMeta("lord_live",true);
        strikeActor!.C1InstrumentOnly=skillActor!.C1InstrumentOnly=true;
        body.Modulate=Colors.Transparent;
        lord.Step(0,false,1);
    }

    // Local channels are in Spine units (+Y up). Project only after forward
    // kinematics so the boot constraints and the seven tail links survive mixing.
    sealed class LordRig {
        sealed record MeshPart(int slot,string name,float[] uv,int[] indices,float[] weights){
            internal readonly Vector2[] Points=new Vector2[uv.Length/2];
            internal readonly Vector2[] UV=Enumerable.Range(0,uv.Length/2).Select(i=>new Vector2(uv[i*2],uv[i*2+1])).ToArray();
        }
        sealed record Track(int fps,int[][] keys,byte[] channels){
            internal readonly float[] Frames=System.Runtime.InteropServices.MemoryMarshal.Cast<byte,float>(channels).ToArray();
            internal int[] Sample(float t,float[] dest){
                float u=Math.Clamp(t*fps,0,keys.Length-1);
                int i=(int)u,a=i*dest.Length,b=Math.Min(i+1,keys.Length-1)*dest.Length;
                for(int j=0;j<dest.Length;j++)dest[j]=Mathf.Lerp(Frames[a+j],Frames[b+j],u-i);
                return keys[(int)MathF.Round(u)];
            }
        }
        sealed record RigData(string[] joints,int[] parents,string[] slots,MeshPart[] meshes,Dictionary<string,Track> clips);
        static readonly RigData data;
        static readonly Dictionary<string,int> joints=new(),slots=new();
        static readonly Dictionary<(int,string),int> parts=new();
        static readonly Dictionary<string,Texture2D> images=new();
#if LORD_PACKED
        internal static Texture2D Floor=>Frame("floor");
#endif
        static readonly Color[] white=[Colors.White];
        static readonly string[] tail=["tail1","tail2","tail3","tail4","tail5","tail6","tail7","tail_tip"];
        static LordRig(){
            using var file=typeof(Motions).Assembly.GetManifestResourceStream("GPTRegent.Lord.bin")!;
            using var reader=new BinaryReader(new GZipStream(file,CompressionMode.Decompress));
            byte[] Read()=>reader.ReadBytes(reader.ReadInt32());
            data=JsonSerializer.Deserialize<RigData>(Read())!;
#if LORD_PACKED
            images["atlas"]=ResourceLoader.Load<Texture2D>("res://gpt_regent/regent-study.png")
                ??throw new IOException("Missing Lord atlas");
#endif
            for(int i=0;i<data.joints.Length;i++)joints[data.joints[i]]=i;
            for(int i=0;i<data.slots.Length;i++)slots[data.slots[i]]=i;
            for(int i=0;i<data.meshes.Length;i++)parts[(data.meshes[i].slot,data.meshes[i].name)]=i;
#if !WARDROBE
            while(true){
                var key=System.Text.Encoding.UTF8.GetString(Read());
                if(key.Length==0)break;
                using var im=new Image();
                if(im.LoadPngFromBuffer(Read())!=Error.Ok)throw new IOException("Lord "+key);
                im.Convert(Image.Format.Rgba8);im.FixAlphaEdges();im.GenerateMipmaps();
                images[key]=ImageTexture.CreateFromImage(im);
            }
#endif
        }

#if WARDROBE
        // Keep the atlas resident and upload a bounded window of transient frames.
        private static readonly Queue<string> recent=new();
        private static Texture2D Frame(string name){
            if(images.TryGetValue(name,out var texture))return texture;
            texture=WardrobeAtlas.Texture("L"+name);
            if(recent.Count==12)images.Remove(recent.Dequeue());
            recent.Enqueue(name);
            images.Add(name,texture);
            return texture;
        }
#else
        private static Texture2D Frame(string name)=>images[name];
#endif
        const float Scale=.205f;
        readonly Motions owner;
        internal readonly Node2D Node;
        readonly Transform2D[] world=new Transform2D[data.joints.Length];
        readonly float[] idle=new float[data.joints.Length*5],offset=new float[data.joints.Length*5],
            previous=new float[data.joints.Length*5],target=new float[data.joints.Length*5];
        readonly int[] display=new int[data.slots.Length*2];
        readonly Sprite2D mantle=new(){Name="LordMantle",Scale=Vector2.One*Scale*4,Offset=new(0,-4)};
        readonly ShaderMaterial dissolve=new(){Shader=new Shader{Code="""
            shader_type canvas_item;
            uniform float age;
            varying vec2 pos;
            varying vec4 tint;
            void vertex(){ pos=VERTEX*.5+vec2(442.,974.); tint=COLOR; }
            void fragment(){
                vec4 ink=tint*texture(TEXTURE,UV,-.8);
                float grain=fract(sin(dot(floor(pos/6.),vec2(12.9898,78.233)))*43758.5453);
                float t=age-2.96-1.19*clamp((865.-pos.y)/762.+.22*(grain-.5),0.,1.);
                ink.rgb=mix(ink.rgb,vec3(1.),smoothstep(-.12,-.015,t));
                ink.a*=1.-smoothstep(-.018,.03,t);
                COLOR=ink;
            }
            """}};
        float time=14.3f,hurtTime,elapsed,priorAge,guard,death=-1;
        string last="";
        Vector2 palm;
        internal LordRig(Motions m,Node2D layer){
            owner=m;
            Node=new Node2D{Name="LordBones",Scale=Vector2.One*Scale,Modulate=m.body.Modulate,
                TextureFilter=CanvasItem.TextureFilterEnum.LinearWithMipmaps,Material=Skin.Detail};
            layer.AddChild(Node);layer.MoveChild(Node,m.body.GetIndex()+1);
            layer.AddChild(mantle);layer.MoveChild(mantle,Node.GetIndex());mantle.Hide();
            Node.Draw+=Draw;
            GD.Print("[lord] loaded ",data.joints.Length," joints, ",data.meshes.Length," meshes");
        }
        static float Ease(float t,float a,float b)=>Q((t-a)/(b-a));
        static Vector2 Screen(Vector2 p)=>new(p.X,-p.Y);
        Vector2 Pt(string name,float x=0,float y=0)=>world[joints[name]]*new Vector2(x,y);
        Vector2 At(string name)=>Screen(Pt(name))*Scale;
        internal (Vector2,float) Wing=>(At("chest"),-world[joints["chest"]].X.Angle());
        void Attach(string slot,string name){
            int index=slots[slot];
            display[index]=parts[(index,name)];
        }
        void Draw()=>DrawFigure(Node);
        internal void DrawFigure(Node2D target){
            DrawMeshes(target.GetCanvasItem());
            if(guard>0){
                var hand=world[joints["far_hand"]];
                target.DrawSetTransformMatrix(new Transform2D(Screen(hand.X),-Screen(hand.Y),Screen(hand.Origin)));
                target.DrawTexture(Frame("hand"+Mathf.RoundToInt(guard*24)),new Vector2(-85,-200));
                target.DrawSetTransformMatrix(Transform2D.Identity);
            }
        }
        internal void DrawMeshes(Rid rid){
            var atlas=images["atlas"].GetRid();
            for(int i=data.slots.Length;i<display.Length;i++){
                int k=display[display[i]];
                if(k<0)continue;
                var mesh=data.meshes[k];var w=mesh.weights;
                int p=0;
                for(int j=0;j<mesh.Points.Length;j++){
                    int count=(int)w[p++];
                    Vector2 v=default;
                    for(int n=0;n<count;n++){
                        var bone=world[(int)w[p++]];
                        v+=(bone*new Vector2(w[p++],w[p++]))*w[p++];
                    }
                    mesh.Points[j]=Screen(v);
                }
                RenderingServer.CanvasItemAddTriangleArray(rid,mesh.indices,mesh.Points,white,mesh.UV,texture:atlas);
            }
        }
        // Store elapsed seconds, not render frames. Sample the lag at the same
        // offsets as attack.mjs even across a change of actor or a fast play.
        readonly record struct Motion(float Time,Vector2 Hip,Vector4 Tail,float Lift);
        readonly Motion[] history=new Motion[128];
        int cursor;
        float seconds;
        Motion Lag(int ticks){
            float stamp=seconds-ticks/60f;
            var cur=history[cursor];
            for(int i=1;i<history.Length;i++){
                var before=history[(cursor-i)&127];
                if(before.Time<=stamp){
                    float k=Ramp(stamp,before.Time,cur.Time);
                    return new(stamp,before.Hip.Lerp(cur.Hip,k),before.Tail.Lerp(cur.Tail,k),Mathf.Lerp(before.Lift,cur.Lift,k));
                }
                cur=before;
            }
            return cur;
        }
        static readonly string[] upper="spine chest neck head lock cape near_upper near_elbow near_hand far_upper far_elbow far_hand hair1 hair2 hair3 hair4 curl fringe left_panel right_panel left_tip right_tip upper_skirt hem skirt".Split(' ');
        void ActorPose(Actor actor,bool skill){
            void Move(string n,Vector2 d){int j=5*joints[n];target[j]=d.X;target[j+1]=d.Y;}
            void Turn(string n,float a)=>target[5*joints[n]+2]=Mathf.DegToRad(a);
            var h=actor.LordDelta("hip");
            var hip=new Vector2(h.X*.86f,h.Y*.91f);
            Move("hip",hip);
            foreach(string name in upper){
                var b=actor.LordDelta(name);
                Turn(name,b.Z+h.Z*(name=="spine"?1:name is "skirt" or "upper_skirt" or "left_panel" or "right_panel"?.58f:0));
                if(name is "spine" or "chest" or "near_upper" or "far_upper" or "near_hand" or "near_elbow")Move(name,new(b.X,b.Y));
            }
            float arm=actor.LordDelta("far_upper").Z;
            float lift=skill?Math.Max(0,arm)*.38f:Math.Max(0,arm-22)*.56f;
            var bends=new Vector4(actor.LordDelta("tail1").Z,actor.LordDelta("tail2").Z,actor.LordDelta("tail3").Z,actor.LordDelta("tail4").Z);
            history[cursor]=new(seconds,hip,bends,lift);
            float carry=.72f*lift+.2f*Lag(1).Lift+.08f*Lag(2).Lift;
            float loose=.25f*carry+.38f*Lag(2).Lift+.26f*Lag(4).Lift+.11f*Lag(6).Lift;
            Turn("cape_pin",.27f*carry);Turn("cape_inner",.19f*loose);Turn("cape_crest",carry);Turn("cape_hem",.9f*loose);
            int wrap=5*joints["cape_wrap"];
            float raised=Ease(arm,4,43);
            target[wrap+3]=.32f*(raised-1);target[wrap+4]=.6f*(raised-1);
            void Leg(string leg,string foot,float ratio){
                var d=new Vector2(hip.X*ratio-.24f*hip.Y,.38f*hip.Y);
                Move(leg,d-hip);Move(foot,-d);
            }
            Leg("near_leg","near_foot",.48f);Leg("far_leg","far_foot",.33f);
            void Fold(string n,int lag,float amount){
                var d=Lag(lag).Hip;
                Move(n,new(amount*d.X-hip.X,.28f*d.Y-.88f*hip.Y+Math.Abs(d.X-hip.X)*.12f));
            }
            Fold("rear_folds",7,.75f);Fold("front_folds",4,.73f);Fold("hem",6,.57f);Fold("skirt",3,.66f);
            float prev=0;
            for(int i=0;i<7;i++){
                var past=Lag(2+2*i);float t=i/6f;
                float turn=past.Tail.Dot(new Vector4(1,t,t*t,t*t*t))*1.3f+(.05f+.12f*t)*(past.Hip.X-hip.X)-.036f*hip.X;
                Turn(tail[i],turn-prev);prev=turn;
            }
            string near=actor.LordNear,far=actor.LordFar;
            Attach("far_hand",far=="far_hand"?far:"cast_"+far);
            Attach("near_hand",near=="near_hand"?near:"cast_"+near);
            if(actor.Settle>.12f){
                Attach("cape_wrap","cape_wrap");Attach("cape","cape_lift");
                foreach(string n in open)Attach(n,"open_"+n);
                Attach("far_upper","cast_far_upper");
                int k=slots["far_upper"]+data.slots.Length;
                (display[k-1],display[k])=(display[k],display[k-1]);
            }
        }
        static readonly string[] open=["lock","bodice","near_upper","near_sleeve","near_cuff"];

        internal void ResumeWritingIdle(float phase){
            time=phase;
            last="";
            Array.Clear(offset);
            Array.Clear(history);
        }
        internal void Step(float dt,bool hurt,float rate,float dying=-1){
            bool dead=dying>=0;
            if(dead!=(death>=0))Node.Material=dead?dissolve:Skin.Detail;
            death=dying;
            Node.Visible=dying<4.21f;
            if(dead)dissolve.SetShaderParameter("age",dying);
            time=(time+dt)%24;
            seconds+=dt*rate;
            cursor=(cursor+1)&127;
            history[cursor]=new(seconds,default,default,0);
            var actor=owner.actor;
            bool acting=!dead&&!hurt&&owner.current==null&&owner.live&&actor!=null&&owner.action.Visible;
            string mode=dead?"death":hurt?"hurt":acting?actor==owner.skillActor?"skill":"attack":
                owner.current=="powerBody"?"power":owner.current??"idle";
            float t=dead?dying:hurt?hurtTime:acting?actor!.Age:owner.current!=null?owner.age:0;
            hurtTime=hurt?hurtTime+dt*rate:0;
            if(mode=="guard")t=.40f*Ramp(t,0,GuardPeak)+Math.Max(0,t-GuardPeak);
            if(mode!=last||(!acting&&t<priorAge)){
                Array.Copy(offset,previous,offset.Length);
                elapsed=0;last=mode;
            }
            priorAge=t;
            var keys=data.clips["idle_loop"].Sample(time,idle);
            keys.CopyTo(display,0);
            if(acting||mode=="idle"){
                Array.Clear(target);
                if(acting)ActorPose(actor!,mode=="skill");
            }else{
                var clip=data.clips[mode];
                var frame=clip.Sample(t,target);
                // The palm must catch the shield in .16s. Don't accelerate the
                // tip by 2.5x along with the hand. Recover time on the return.
                if(mode=="guard"){
                    float a=owner.age;
                    float u=(a+.24f*Ease(a,.31f,.98f))*clip.fps;
                    int i=Math.Min((int)u,clip.keys.Length-2);
                    for(int j=0;j<7;j++){
                        int k=5*joints[tail[j]]+2;
                        target[k]=Mathf.Lerp(clip.Frames[i*target.Length+k],clip.Frames[(i+1)*target.Length+k],Math.Min(1,u-i));
                    }
                }
                for(int j=0;j<frame.Length;j++)if(frame[j]!=-2)display[j]=frame[j];
                if(!dead){
                    float fade=Ease((clip.keys.Length-1)/(float)clip.fps-t,0,.12f);
                    for(int j=0;j<target.Length;j++)target[j]*=fade;
                }
            }
            // Never snapshot the idle pose. Only crossfade the contribution above it.
            elapsed+=dt*rate;
            float weight=Ease(elapsed,0,hurt?.045f:.125f);
            for(int j=0;j<target.Length;j++)offset[j]=Mathf.Lerp(previous[j],target[j],weight);
            for(int i=0;i<world.Length;i++){
                int k=5*i;int parent=data.parents[i];
                float a=idle[k+2]+offset[k+2];
                var x=Vector2.FromAngle(a);
                var local=new Transform2D(x*(idle[k+3]+offset[k+3]),new Vector2(-x.Y,x.X)*(idle[k+4]+offset[k+4]),
                    new Vector2(idle[k]+offset[k],idle[k+1]+offset[k+1]));
                world[i]=parent<0?local:world[parent]*local;
            }
            guard=mode=="guard"&&display[slots["far_hand"]]<0?Ease(t,.06f,.32f)*(1-Ease(t,.65f,1.09f)):0;
            Node.QueueRedraw();
            Props(dt,mode,t,acting);
#if COMBAT_TEST
            Report(mode,dt);
#endif
        }
        void Props(float dt,string mode,float t,bool acting){
            var action=owner.action;var orb=owner.orb;
            mantle.Hide();
            var wrist=At("far_hand");
            var home=At("orb_anchor")+new Vector2(0,-32.53f+1.29f*MathF.Sin(time*MathF.PI/2));
            float lag=mode=="dispatch"?.016f:.075f;
            palm=dt==0?home:palm.Lerp(home,1-MathF.Exp(-dt/lag));
            if(acting){
                var actor=owner.actor!;
                var src=actor.Point("far_hand");
                var dst=wrist;
                if(mode=="skill"){
                    var axis=Vector2.FromAngle(actor.LordNear=="quill"?Mathf.DegToRad(-97):0)*115;
                    var tip=Pt("near_hand",axis.X,axis.Y);
                    var hand=Pt("far_hand",100,16);
                    var focus=((tip+hand)/2+new Vector2(116,0)).Lerp(hand+new Vector2(30,110),actor.Pulse);
                    dst=home.Lerp(Screen(focus)*Scale,actor.Ready);
                    src=actor.Orb;
                }
                var shift=dst-new Vector2(src.X,-src.Y)*Scale;
                action.Offset=new Vector2(-actor.canvas.Origin.X,-actor.canvas.Origin.Y)+shift/action.Scale;
                orb.Hide();return;
            }
            action.Texture=null;
            if(mode=="death"&&t>=4.06f){orb.Hide();return;}
            orb.Show();orb.RegionEnabled=true;
            Show(orb,"orb",time%Duration("orb"));
            orb.Position=palm;
            if(mode=="power"){
                float detach=Ease(t,.08f,.38f)*(1-Ease(t,1.2f,1.68f));
                float fan=Ease(t,.23f,.72f)*(1-Ease(t,1.01f,1.69f));
                float open=Ease(t,.21f,.66f)*(1-Ease(t,1.03f,1.61f));
                orb.Position=palm.Lerp(At("chest")+new Vector2(121,-117-78*open)*.41f,detach)
                    +new Vector2(24*.41f*MathF.Sin(MathF.PI*detach),0);
                orb.Scale*=1+.08f*fan;
                if(owner.current=="power"&&t>.21f&&t<1.57f){
                    mantle.Position=At("chest");
                    mantle.Texture=Frame("power"+Mathf.RoundToInt(t*30));
                    mantle.Modulate=new Color(1,1,1,Ease(t,.21f,.37f)*(1-Ease(t,1.27f,1.57f)));
                    mantle.Show();
                }
            }else if(mode=="guard"){
                float k=Ease(t,.015f,.30f)*(1-Ease(t,.72f,1.16f));
                orb.Position=palm.Lerp(wrist+new Vector2(91,-32)*.41f,k)+new Vector2(19,-18)*(.41f*MathF.Sin(MathF.PI*k));
                orb.RegionEnabled=false;orb.Texture=Frame("guard"+Math.Min(36,Mathf.RoundToInt(t*30)));
                // Guard uses the full-resolution orbit render. Idle is baked at 168 px.
                var size=orb.Texture.GetSize();
                orb.Offset=-size*.5f;
                orb.Scale=Vector2.One*(168f/size.X)*.41f*(1+.78f*Ease(t,.08f,.39f)*(1-Ease(t,.69f,1.15f)));
            }else if(mode=="death"){
                float k=Ease(t,.26f,.79f);
                orb.Position=palm.Lerp(new Vector2(177-32*Ease(t,.48f,2.78f),-612-121*Ease(t,.4f,2.63f)-18*Ease(t,2.63f,4f))*.41f,k);
                orb.Scale*=(1-Ease(t,3.66f,4.06f))*(1-.27f*Ease(t,3,3.67f));
            }
        }
#if COMBAT_TEST
        static readonly string[] markers="hip near_thigh near_leg near_foot far_thigh far_leg far_foot tail1 tail2 tail3 tail4 tail5 tail6 tail7 tail_tip chest".Split(' ');
        readonly Vector2[] points=new Vector2[markers.Length];
        Vector2 firstNear,firstFar,priorTip,priorHip;
        float largest,bootError,stretch;
        void Report(string mode,float dt){
            var hip=At("hip");var tip=At("tail_tip");
            if(dt==0||priorTip==default){firstNear=At("near_foot");firstFar=At("far_foot");priorTip=tip;priorHip=hip;}
            float error=0;
            for(int i=0;i<7;i++)error=Math.Max(error,Math.Abs(Pt(tail[i]).DistanceTo(Pt(tail[i+1]))-83.40431f));
            stretch=Math.Max(stretch,error);
            float boot=Math.Max(firstNear.DistanceTo(At("near_foot")),firstFar.DistanceTo(At("far_foot")));
            if(mode!="hurt"&&mode!="death"&&elapsed>.14f)bootError=Math.Max(bootError,boot);
            float step=priorTip.DistanceTo(tip);
            largest=Math.Max(largest,step);
            Node.SetMeta("lord_bounds",new Vector3(bootError,stretch,largest));
            Node.SetMeta("lord_pose",new Vector4(hip.X,hip.Y,tip.X,tip.Y));
            Node.SetMeta("lord_chest",Wing.Item1);
            for(int k=0;k<markers.Length;k++)points[k]=At(markers[k]);
            Node.SetMeta("lord_points",points);
            Node.SetMeta("lord_clock",time);
            Node.SetMeta("lord_step",new Vector4(boot,error,priorHip.DistanceTo(hip),step));
            priorTip=tip;priorHip=hip;
        }
#endif
    }
}
}
#endif
