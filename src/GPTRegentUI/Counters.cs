using Godot;
using MegaCrit.Sts2.Core.Nodes.Combat;

namespace GPTRegentUI;

// v002 C. Coordinates follow the 720p study, while the game's HUD uses 1080p.
internal sealed class Counters
{
    private const float Unit=1.5f;
    private static readonly Vector2 StarCenter=new(-42,36);
    private static readonly Color Ink=new("241d37"),Gold=new("ffda88"),Ice=new("effbff"),Empty=new("ff9996");
    private static ImageTexture? atlas;
    private readonly Node2D layer=new(){Name="GPTCounters",TextureFilter=CanvasItem.TextureFilterEnum.LinearWithMipmaps};
    private readonly Label energy;
    private readonly RichTextLabel stars;
    private readonly Font font;
    private float time;

    internal static void Refresh(Node parent,bool active){
        foreach(var root in parent.GetChildren().OfType<NEnergyCounter>()){
            if(active&&root.SceneFilePath.EndsWith("/regent_energy_counter.tscn",StringComparison.Ordinal))Attach(root);
            else if(!active&&root.GetNodeOrNull<Node>("GPTCounters") is {} old){
                root.RemoveChild(old);
                old.QueueFree();
            }
        }
    }

    internal static void Attach(NEnergyCounter root){
        if(!GPTRegent.AppearanceOwner.Active() || !SkinSettings.Enabled(SkinSettings.Hud) || !GodotObject.IsInstanceValid(root)||!root.IsInsideTree()||root.HasNode("GPTCounters"))return;
        try{
            if(atlas==null){
                using var stream=typeof(Counters).Assembly.GetManifestResourceStream("GPTRegent.Counters.png")!;
                using var data=new MemoryStream();
                stream.CopyTo(data);
                using var image=new Image();
                if(image.LoadPngFromBuffer(data.ToArray())!=Error.Ok)throw new IOException("Counter atlas");
                image.FixAlphaEdges();
                image.GenerateMipmaps();
                atlas=ImageTexture.CreateFromImage(image);
            }
            _=new Counters(root);
        }catch(Exception e){GD.PushError("[GPTRegentUI] counters ",e);}
    }

    private Counters(NEnergyCounter root){
        var star=root.GetChildren().OfType<NStarCounter>().Single();
        energy=root.GetNode<Label>("Label");
        stars=star.GetNode<RichTextLabel>("MarginContainer/CountLabel");
        font=energy.GetThemeFont("font");
        var art=new CanvasItem[]{root.GetNode<CanvasItem>("Layers"),root.GetNode<CanvasItem>("EnergyVfxBack"),
            root.GetNode<CanvasItem>("EnergyVfxFront"),star.GetNode<CanvasItem>("Icon"),energy,stars};
        layer.Position=root.Size/2;
        // Move the native hit areas with the art, leaving the game's slide tween intact.
        var pivot=root.PivotOffset;
        var scale=root.Scale;
        var starPos=star.Position;
        var shown=art.Where(item=>item.Visible).ToArray();
        root.PivotOffset=layer.Position;
        root.Scale=Vector2.One*1.22f;
        var container=root.GetParent<Control>();
        if(!container.HasMeta("gpt_counter_offset")){
            container.Position+=new Vector2(20*Unit,0);
            container.SetMeta("gpt_counter_offset",true);
        }
        root.AddChild(layer);
        // Leave both native controls, count interpolation, hover tips and combat signals alive.
        star.Position+=layer.Position+StarCenter*Unit-star.GetTransform()*(star.Size/2);
        // RefreshLabel resets the stock layer tint whenever combat state changes.
        var moved=star.Position;
        foreach(var item in art)item.Hide();
        layer.TreeExiting+=()=>{
            if(GodotObject.IsInstanceValid(container)&&container.HasMeta("gpt_counter_offset")){
                container.Position-=new Vector2(20*Unit,0);
                container.RemoveMeta("gpt_counter_offset");
            }
            if(!GodotObject.IsInstanceValid(root)||root.IsQueuedForDeletion())return;
            if(root.Scale==Vector2.One*1.22f)root.Scale=scale;
            if(root.PivotOffset==layer.Position)root.PivotOffset=pivot;
            if(GodotObject.IsInstanceValid(star)&&star.Position==moved)star.Position=starPos;
            foreach(var item in shown)if(GodotObject.IsInstanceValid(item))item.Show();
        };
        layer.Draw+=Draw;
        var tree=root.GetTree();
        void Tick(){
            if(!layer.IsVisibleInTree())return;
            time=(time+(float)layer.GetProcessDeltaTime())%24f;
            layer.QueueRedraw();
        }
        tree.ProcessFrame+=Tick;
        layer.TreeExiting+=()=>{tree.ProcessFrame-=Tick;layer.Draw-=Draw;};
        GD.Print("[GPTRegentUI] v012 counters ",root.GetPath());
    }

    private void Tile(int id,Vector2 p,float angle=0,float scale=1,float brightness=1){
        float size=id>=16 ? 18 : 96;
        layer.DrawSetTransform(p*Unit,angle,Vector2.One*(Unit*scale));
        layer.DrawTextureRectRegion(atlas!,new Rect2(-size/2,-size/2,size,size),
            new Rect2(id%16*128,id/16*128,128,128),new Color(brightness,brightness,brightness));
    }

    private void Dial(bool small,bool empty){
        var p=small?StarCenter:Vector2.Zero;
        float scale=small ? .7f : 1,angle=Mathf.Tau*time/(small?-8:12);
        float light=empty ? .55f : 1;
        Tile(10,p,0,scale,light);
        Tile(small?1:0,p,angle,scale,light);
        Tile(small?7:6,p,0,scale,light);
        Tile(small?9:8,p,angle,scale,light);
        if(!small){
            var earth=new Vector2(0,-32).Rotated(angle);
            Tile(16+(int)(time*128/12)%128,earth,angle,1,light);
        }
    }

    private void Number(string text,Vector2 center,float size,float width,Color color){
        const int px=64;
        var bounds=font.GetStringSize(text,HorizontalAlignment.Left,-1,px);
        float scale=Math.Min(size/px,width/Math.Max(1,bounds.X));
        var baseline=new Vector2(-bounds.X/2,(font.GetAscent(px)-font.GetDescent(px))/2);
        layer.DrawSetTransform(center*Unit,0,Vector2.One*(Unit*scale));
        // Keep a dark border of uniform screen width even on the smaller maximum.
        for(int j=0;j<12;j++){
            var offset=Vector2.Right.Rotated(j*Mathf.Tau/12)*(1.8f/scale);
            layer.DrawStringOutline(font,baseline+offset,text,HorizontalAlignment.Left,-1,px,3,Ink);
            layer.DrawString(font,baseline+offset,text,HorizontalAlignment.Left,-1,px,Ink);
        }
        layer.DrawStringOutline(font,baseline,text,HorizontalAlignment.Left,-1,px,5,color);
        layer.DrawString(font,baseline,text,HorizontalAlignment.Left,-1,px,color);
    }

    private void Draw(){
        string value=energy.Text,count=stars.GetParsedText().Trim();
        int slash=value.IndexOf('/');
        string current=slash<0?value:value[..slash];
        Dial(false,current=="0");
        Dial(true,count=="0");
        Number(current,new Vector2(-5,-2),current.Length>1?23:31,23,current=="0"?Empty:Gold);
        if(slash>=0)Number(value[slash..],new Vector2(12,3),14,16,Colors.FloralWhite);
        Number(count,StarCenter+Vector2.Up,count.Length>2?15:21,33,count=="0"?Empty:Ice);
        layer.DrawSetTransform(Vector2.Zero,0,Vector2.One);
    }
}
