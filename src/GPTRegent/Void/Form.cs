#if VOID_LORD
using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Models.Powers;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Combat.History.Entries;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Nodes.Vfx;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Multiplayer.Game;
using MegaCrit.Sts2.Core.Runs;

namespace GPTRegent;

internal sealed partial class BattleEffects {
    private VoidScene? form;
    private readonly bool allowForm=SkinSettings.Enabled(SkinSettings.SecondForm);
    private static readonly System.Reflection.FieldInfo? stockWings=AccessTools.Field(typeof(VoidFormPower),"_vfx");
    private CanvasItem? hiddenWings;
    private bool entered,failed;
    internal static bool InForm(Creature hero)=>Active.TryGetValue(hero,out var h)&&h.form!=null;
    private bool TryForm(CardPlayStartedEntry play){
        if(form!=null){form.Cast(play);return true;}
        if(!useEffects||!allowForm||failed||
            play.CardPlay.Card is not (VoidForm or Genesis or TheSealedThrone or SwordSage)||
            owner.CombatState?.Players.Count!=1||
            RunManager.Instance.NetService.Type!=NetGameType.Singleplayer)return false;
        entered=true;
        return BeginForm();
    }
    private bool BeginForm(){
        try{
            var actor=NCombatRoom.Instance!.GetCreatureNode(owner)!;
            form=new VoidScene(this);
            form.Attach(actor);
            transformed?.Release();
            motions.Clear();
            foreach(var fx in playing)fx.Free();
            playing.Clear();
            Blades.Restore(actor);
            Trace("E2 begin");
            return true;
        }catch(Exception e){FailForm(e);return false;}
    }
    private void FailForm(Exception e){
        failed=true;EndForm();GD.PushError("[GPTRegent] E2 ",e);
    }
    private void EndForm(){
        if(Live(hiddenWings)&&owner.GetPower<VoidFormPower>() is {} power &&
            stockWings?.GetValue(power)==hiddenWings)hiddenWings!.Show();
        hiddenWings=null;
        var old=form;form=null;
        if(old!=null){old.Free();Trace("E2 end");}
    }
    private bool UpdateForm(){
        if(!entered||failed||death!=null)return false;
        if(!CombatManager.Instance.IsInProgress){
            entered=false;EndForm();return false;
        }
        if(form==null&&!BeginForm())return false;
        try{
            float dt=(float)layer.GetProcessDeltaTime();
            if(owner.GetPower<VoidFormPower>() is {} power &&
                stockWings?.GetValue(power) is CanvasItem stock && Live(stock) && stock.Visible){
                hiddenWings=stock;
                stock.Hide();
            }
            form!.Step(dt,Rate);
            return true;
        }catch(Exception e){FailForm(e);return false;}
    }

    private sealed class VoidAssets {
        static byte[] Read(string name){
            using var stream=typeof(BattleEffects).Assembly.GetManifestResourceStream("GPTRegent.Void."+name)
                ??throw new IOException(name);
            var b=new byte[stream.Length];stream.ReadExactly(b);return b;
        }
        static ImageTexture Png(string name){
            using var img=new Image();
            if(img.LoadPngFromBuffer(Read(name))!=Error.Ok)throw new IOException(name);
            img.GenerateMipmaps();return ImageTexture.CreateFromImage(img);
        }
        static Shader Load(string name)=>new(){Code=System.Text.Encoding.UTF8.GetString(Read(name))};
        internal readonly ImageTexture Actor=Png("e2.png"),Paper=Png("paper.png"),Proof=Png("proof.png"),Poses;
        internal readonly Shader Spread=Load("spread.gdshader"),Rig=Load("actor.gdshader");
        internal readonly ArrayMesh Mesh=new();
        internal readonly Vector2[] Tip=new Vector2[541];
        internal VoidAssets(){
            var bytes=Read("field.bin");
            using var image=Image.CreateFromData(33*49,541,false,Image.Format.Rgf,bytes);
            var samples=System.Runtime.InteropServices.MemoryMarshal.Cast<byte,Vector2>(bytes);
            for(int i=0;i<Tip.Length;i++)Tip[i]=samples[i*33*49+21*33+31]*(205f/1513);
            Poses=ImageTexture.CreateFromImage(image);
            var vertices=new Vector3[33*49];var uv=new Vector2[vertices.Length];var indices=new List<int>();
            for(int y=0;y<=48;y++)for(int x=0;x<=32;x++){
                int i=y*33+x;
                vertices[i]=new Vector3(x*32-506,y*32-1525,0)*(205f/1513);
                uv[i]=new(x/32f,y/48f);
                if(x<32&&y<48)indices.AddRange([i,i+1,i+33,i+1,i+34,i+33]);
            }
            using var data=new Godot.Collections.Array();
            data.Resize((int)Godot.Mesh.ArrayType.Max);
            data[(int)Godot.Mesh.ArrayType.Vertex]=vertices;
            data[(int)Godot.Mesh.ArrayType.TexUV]=uv;
            data[(int)Godot.Mesh.ArrayType.Index]=indices.ToArray();
            Mesh.AddSurfaceFromArrays(Godot.Mesh.PrimitiveType.Triangles,data);
        }
    }

    private sealed partial class VoidScene {
        static VoidAssets? cache;
        readonly VoidAssets assets=cache??=new VoidAssets();
        readonly BattleEffects host;
        readonly ShaderMaterial rig=new(),spread=new();
        readonly Node2D root=new(){Name="VoidLord",Scale=Vector2.One*Scale};
        readonly MeshInstance2D figure=new(){Name="E2",TextureFilter=CanvasItem.TextureFilterEnum.LinearWithMipmaps};
        readonly Sprite2D paper=new(){Name="VoidDraft",Centered=false};

        readonly Node2D lines=new(){Name="Geometry"};
        readonly Dictionary<CanvasItem,Color> original=new();
        readonly Dictionary<NSovereignBladeVfx,(Color color,bool hit)> swords=new();
        internal void HideBlade(NSovereignBladeVfx sword){
            var hit=sword.GetNodeOrNull<Control>("%Hitbox");
            swords.TryAdd(sword,(sword.Modulate,hit?.Visible==true));
            sword.Modulate=Colors.Transparent;hit?.Hide();
        }
#if COMBAT_TEST
        readonly Random random=new(618);
#else
        readonly Random random=new();
#endif
        static readonly string[] Inks=["28faff ff128e 8730e9","9b36ff acff00 8420f4","ffeb00 2350ff 1945ef",
            "ffffff ff1229 eb031d","ad53ff ffcc52 7e34dc","00f4ff ff284b ffc800","ffffff 000000 000000","ff235e a3ff00 8543ff"];
        float age,clock,next=4,burst,hurt;
        int palette;
        internal VoidScene(BattleEffects host){this.host=host;}
        internal void Attach(NCreature actor){
            rig.Shader=assets.Rig;rig.SetShaderParameter("poses",assets.Poses);
            spread.Shader=assets.Spread;spread.SetShaderParameter("proof",assets.Proof);
            paper.Texture=assets.Paper;paper.Material=spread;

            var parent=actor.GetParent();
            var first=parent.GetChildren().OfType<NCreature>().Min(n=>n.GetIndex());
            parent.AddChild(paper);parent.MoveChild(paper,first);
            figure.Texture=assets.Actor;figure.Mesh=assets.Mesh;figure.Material=rig;
            foreach(var child in host.layer.GetChildren().OfType<CanvasItem>())
                if(child.Name!="Shadow")original[child]=child.Modulate;
            host.layer.AddChild(root);BindInk();root.AddChild(figure);root.AddChild(lines);
            lines.Draw+=Draw;
            Tint(0);
            Step(0,1);
        }
        internal void Free(){
            lines.Draw-=Draw;
            FadeCard(0);
            foreach(var (sword,state) in swords)if(Live(sword)){
                sword.Modulate=state.color;
                if(state.hit)sword.GetNodeOrNull<Control>("%Hitbox")?.Show();
            }
            foreach(var (node,color) in original)if(GodotObject.IsInstanceValid(node))node.Modulate=color;
            if(GodotObject.IsInstanceValid(root))root.QueueFree();
            if(GodotObject.IsInstanceValid(paper))paper.QueueFree();
        }
        void Tint(int index){
            var ink=Inks[index].Split(' ');
            rig.SetShaderParameter("ink_a",new Color(ink[0]));
            rig.SetShaderParameter("ink_b",new Color(ink[1]));
            rig.SetShaderParameter("ink_c",new Color(ink[2]));
        }
        internal void Hurt(){hurt=.32f;}
        static float S(float a,float b,float x)=>Mathf.SmoothStep(a,b,x);
        internal void Step(float dt,float rate){
            float step=dt*rate;
            float before=age;
            age+=step;clock+=dt;
            var size=paper.GetViewport().GetVisibleRect().Size;
            var scale=size*1.04f/assets.Paper.GetSize();
            paper.GlobalTransform=paper.GetCanvasTransform().AffineInverse()*new Transform2D(Vector2.Right*scale.X,Vector2.Down*scale.Y,-size*.02f);
            float t=age*30,swap=S(5,15,t);
            if(before<.55f){
                foreach(var (node,color) in original)if(Live(node))node.Modulate=new Color(color,color.A*(1-swap));
                figure.Modulate=new Color(1,1,1,swap);
            }
            if(t<62){
                var origin=root.GetGlobalTransformWithCanvas()*Palm;
                spread.SetShaderParameter("origin",(origin/size+Vector2.One*.02f)/1.04f*new Vector2(1280,720));
                spread.SetShaderParameter("tick",t);
            }else if(paper.Material!=null)paper.Material=null;
            if(clock>=next){
                next=clock+3+random.NextSingle()*5;burst=.48f;
                palette=random.Next(Inks.Length);Tint(palette);
                Trace("E2 desync "+palette);
            }
            burst=Math.Max(0,burst-dt);hurt=Math.Max(0,hurt-step);
            if(palette==7&&burst>0)Tint((int)(burst*16)%6);
            float split=Math.Max(MathF.Sin(Mathf.Pi*burst/.48f),S(2,8,t)*(1-S(13,21,t)));
            figure.Position=new(-11*MathF.Sin(Mathf.Pi*hurt/.32f),0);
            rig.SetShaderParameter("frame",clock*15%360);
            rig.SetShaderParameter("lift",S(1,11,t)*(1-S(15,38,t)));
            rig.SetShaderParameter("gesture",HandFrame());
            rig.SetShaderParameter("split",Math.Max(split,hurt*2));
            rig.SetShaderParameter("seed",MathF.Floor(clock*27));

            Advance(dt*Math.Min(1.32f,MathF.Sqrt(rate)));
        }
    }
}
#endif
