#if C1_LOCAL
using Godot;
using System.Text;
using System.Text.Json;
namespace GPTRegent;

internal sealed partial class Motions {
    const float bodyScale=.4018f;
    const bool fit=true;
    static readonly Vector2 lift=new(0,-7.5f);
    float idleAge,hurtAge;

    // Shared across battles. Only decode the cropped attachments actually played.
    static class Bundle {
        internal static readonly Dictionary<string,float[][]> Tracks;
        internal static readonly Dictionary<string,Vector4> Regions=new();
        internal static readonly Dictionary<string,byte[]> Png=new();
        internal static readonly Dictionary<string,ImageTexture> Images=new();
        internal static readonly Shader Shader;
        static Bundle(){
            using var stream=typeof(Motions).Assembly.GetManifestResourceStream("GPTRegent.C1.bin")!;
            using var reader=new BinaryReader(stream);
            byte[] Blob()=>reader.ReadBytes(reader.ReadInt32());
            Tracks=JsonSerializer.Deserialize<Dictionary<string,float[][]>>(Blob())!;
            Shader=new Shader{Code=Encoding.UTF8.GetString(Blob())};
            while(stream.Position<stream.Length){
                string name=Encoding.UTF8.GetString(Blob());
                var box=new Vector4(reader.ReadInt32(),reader.ReadInt32(),reader.ReadInt32(),reader.ReadInt32());
                if(box.Z>0)Regions.Add(name,box);
                Png.Add(name,Blob());
            }
        }
    }
    static Dictionary<string,float[][]> tracks=>Bundle.Tracks;
    static Dictionary<string,Vector4> regions=>Bundle.Regions;
    static ImageTexture Part(string name){
        if(Bundle.Images.TryGetValue(name,out var tex))return tex;
#if WARDROBE
        if(WardrobeAtlas.Has("A"+name)){
            tex=WardrobeAtlas.Texture("A"+name);
            Bundle.Images.Add(name,tex);
            Bundle.Png.Remove(name);
            return tex;
        }
#endif
        using var im=new Image();
        if(im.LoadPngFromBuffer(Bundle.Png[name])!=Error.Ok)throw new IOException(name);
        im.Convert(Image.Format.Rgba8);
        im.FixAlphaEdges();
        im.GenerateMipmaps();
        tex=ImageTexture.CreateFromImage(im);
        Bundle.Images.Add(name,tex);
        Bundle.Png.Remove(name);
        return tex;
    }
    internal Node2D Artwork=>
#if LORD_LOCAL
        lord?.Node??
#endif
        bones??body;
    // Room previews need no combat actor, GPU command queue or gameplay listeners.
    private Motions(Node2D layer,bool defeat=false){
        Load();
        body=layer.GetNode<Node2D>("Body");
        palm=defeat?body:body.Call("get_skeleton").AsGodotObject().Call("find_bone","orb_anchor").AsGodotObject();
        orb=Sprite("Orrery");action=Sprite("Action");
        layer.AddChild(orb);layer.AddChild(action);action.Hide();
    }
    internal static void AttachRoomC1(Node2D layer,Node2D body,bool preview){
        var tree=layer.GetTree();
        var model=new Motions(layer);
        bool wasLord=false;
        void Tick(){
            float dt=(float)layer.GetProcessDeltaTime();
            if(preview&&!SkinSettings.Alternate){
                model.bones?.Hide();
                body.Modulate=Colors.White;
                // The Spine preview has no baked orrery. Snap to its palm on
                // entry so switching from Astra never drags the orb across.
                model.Step(wasLord?dt:0,1);
                wasLord=true;
                return;
            }
            wasLord=false;
            body.Modulate=Colors.Transparent;
            model.clock=(model.clock+dt)%Duration("orb");
            Show(model.orb,"orb",model.clock);
            model.orb.Show();
            model.Mix(dt,false,1);
        }
        Tick();
        tree.ProcessFrame+=Tick;
        layer.TreeExiting+=()=>tree.ProcessFrame-=Tick;
    }
    internal static void RoomDeathC1(Node2D layer){
        layer.AddChild(new Node2D{Name="Body"});
        var model=new Motions(layer,true);
        var death=CreateDeath(layer);
        float duration=Duration("death");
#if LORD_PACKED
        if(!SkinSettings.Alternate)model.lord=new LordRig(model,layer);
        else
#endif
        model.SetupBones();
        void Frame(float t){
            model.DeathC1(death,t/duration);
            if(t>=duration)death.Hide();
        }
        Frame(0);
        layer.CreateTween().TweenMethod(Callable.From<float>(Frame),0f,duration,duration);
    }
    internal static ImageTexture ShadowC1=>Part("shadow");
#if LORD_PACKED
    internal static Texture2D LordShadow=>LordRig.Floor;
#endif
    internal void EnableC1(){
        Mix(0,false,1);
        strikeActor!.C1InstrumentOnly=skillActor!.C1InstrumentOnly=true;
        // Spine draws attachments on child canvas items. Keep its clock running.
        bones!.Modulate=body.Modulate;
        body.Modulate=Colors.Transparent;
        TintC1(0);
    }
    internal void TintC1(float light){
#if LORD_LOCAL
        if(lord!=null)lord.Node.SelfModulate=new Color(1+light*.16f,1+light*.10f,1+light*.17f,1);
#endif
        if(bones==null)return;
        // Keep the fade set by the dragon effects independent of the flash.
        bones.Modulate=new Color(1+light*.16f,1+light*.10f,1+light*.17f,bones.Modulate.A);
    }
    private bool resumedWriting;
    private float ResumeWritingIdle(float time){
        // StepC1 was suspended while the paper and hands were baked. Discard
        // any residual aim or card offsets from before the writing pose.
        resumedWriting=true;
#if LORD_LOCAL
        if(lord!=null){
            lord.ResumeWritingIdle(8.2f+time);
            return 8.2f+time;
        }
#endif
        idleAge=time;
        prior="";
        weight=entryWeight=delay=filteredX=filteredY=0;
        Array.Clear(poseNow);
        return time;
    }
    internal void StepC1(float dt,bool hurt,float rate){
        if(current=="writing")return;
        // The completion tick was already included by Motions.Step. Zero dt
        // also places Lord's orb at the new anchor without a previous-pose lag.
        if(resumedWriting){dt=0;resumedWriting=false;}
#if LORD_LOCAL
        if(lord!=null){lastDeath=0;lord.Step(dt,hurt,rate);return;}
#endif
        if(bones==null)return;
        lastDeath=0;
        Mix(dt,hurt,rate);
    }
    internal void DeathC1(Sprite2D sprite,float fraction){
#if LORD_LOCAL
        if(lord!=null){
            float time=5.4f*fraction;
            sprite.Texture=null;
            lord.Step(Math.Clamp(time-lastDeath,0,.08f),false,1,time);
            lastDeath=time;
            return;
        }
#endif
        if(bones==null)return;
        float t=5.4f*fraction;
        Mix(Math.Clamp(t-lastDeath,0,.08f),false,1,sprite,t);
        lastDeath=t;
        if(fraction>=1)bones.Hide();
    }
}
#endif
