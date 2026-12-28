using Godot;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    // v001 contains two complete outfits. Split banks keep the figure and
    // orrery together but share the dome and impacts between both outfits.
    private static Dictionary<(bool,int),FrameData>? writing;
    private static Dictionary<(bool,int),FrameData>? dome;
    private static int writingStep=1;
    internal static bool SplitWriting=>dome!=null;
    // Duration and frame metadata stay in 60 Hz ticks even on sparse banks.
    internal const int WritingCount=111;
    private static void LoadWriting(){
        if(writing!=null||!Godot.FileAccess.FileExists("res://gpt_regent/cosmic.tsv"))return;
        try{
            var data=ReadFrames("cosmic");
            var layers=Godot.FileAccess.FileExists("res://gpt_regent/dome.tsv")?ReadFrames("dome"):null;
            int step=layers==null?1:data.Keys.Where(k=>k.Item2>0).Min(k=>k.Item2);
            if(step is <1 or >3 || data.Count!=2*((WritingCount+step-1)/step))
                throw new IOException("Invalid writing cadence");
            for(int i=0;i<WritingCount;i+=step)
                if(!data.ContainsKey((false,i))||!data.ContainsKey((true,i)))
                    throw new IOException("Incomplete Cosmic Indifference frame "+i);
            if(layers!=null && (layers.Keys.Any(k=>k.Item2<0||k.Item2>=WritingCount||k.Item2%step!=0)
                || !layers.ContainsKey((true,36)) || !layers.ContainsKey((false,36))))
                throw new IOException("Incomplete writing FX");
            writingStep=step;
            dome=layers;
            writing=data;
        }catch(Exception e){GD.PushError("[GPTRegent] using standard guard for Cosmic Indifference ",e);}
    }
    internal static void ShowWriting(Sprite2D sprite,float time){
        int i=Math.Clamp((int)(time*60),0,WritingCount-1)/writingStep*writingStep;
        var f=writing![(SkinSettings.Alternate,i)];
        var texture=f.Texture;
        sprite.Texture=texture;
        sprite.RegionRect=new Rect2(Vector2.Zero,texture.GetSize());
        sprite.Scale=Vector2.One*(Scale*f.Scale);
        sprite.Offset=f.Offset/f.Scale;
        sprite.SetMeta("frame",i);
        if(dome is not {} layers)return;
        DrawLayer("WritingRear",true);
        DrawLayer("WritingFront",false);
        void DrawLayer(string name,bool rear){
            var child=sprite.GetNodeOrNull<Sprite2D>(name);
            if(!layers.TryGetValue((rear,i),out var layer)){
                child?.Hide();
                return;
            }
            if(child==null){
                child=new Sprite2D{Name=name,Centered=false,ShowBehindParent=rear};
                sprite.AddChild(child);
            }
            // A Sprite2D's children inherit its scale, but not its texture offset.
            child.Scale=Vector2.One*(layer.Scale/f.Scale);
            child.Offset=layer.Offset/layer.Scale;
            child.Texture=layer.Texture;
            child.Show();
        }
    }
    internal static void ClearWritingLayers(Sprite2D sprite){
        if(dome==null)return;
        foreach(var name in new[]{"WritingRear","WritingFront"}){
            if(sprite.GetNodeOrNull<Sprite2D>(name) is not {} layer)continue;
            layer.Hide();
            layer.Texture=null;
        }
    }
}
