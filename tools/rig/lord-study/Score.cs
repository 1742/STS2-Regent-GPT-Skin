using System.IO.Compression;
using System.Text.Json;
namespace AstraStudy;

// Sample the same actor, cues and clock as tools/orbits/preview.py. Keep the
// instrument isolated so it can follow the new wrist without baking the body.
internal sealed partial class Actor {
    static string Root="build/lord-attack-c1/";
    static void Save(string path,byte[] rgba){
        using var file=File.Create(Root+path);
        using var zip=new ZLibStream(file,CompressionLevel.Fastest);
        zip.Write(rgba);
    }
    static void Main(string[] args){
        bool skill=args.Contains("--skill");
        if(skill)Root="build/lord-skill-c1/";
        bool rapid=args.Contains("--rapid");
        if(rapid)Root="build/lord-arena-c1/"+(skill?"skill/":"attack/");
        Directory.CreateDirectory(Root+"score");
        foreach(var name in new[]{"rig.json","atlas.rgba"}){
            using var stream=File.OpenRead("assets/character/lord/motions/orbits/"+name+".gz");
            using var gz=new GZipStream(stream,CompressionMode.Decompress);
            using var copy=File.Create(Root+"score/"+name);
            gz.CopyTo(copy);
        }
        var rig=Rig.Load(Root+"score");
        const int w=860,h=940;
        var canvas=new Canvas(rig,w,h,h/1980f);
        var actor=skill?new Actor(rig,80,1,canvas):new Actor(rig,69,27,canvas);
        var track=new List<object>();
        var cues=rapid?JsonSerializer.Deserialize<Dictionary<int,string>>(File.ReadAllText("build/lord-arena-c1/cues.json"))!:new();
        if(rapid)actor.Reset(19+(skill?9:0));
        for(int frame=0;frame<(rapid?480:180);frame++){
            if(frame>0)actor.Tick(1f/60);
            if(rapid){
                if(frame%2==0 && cues.TryGetValue(frame/2,out var code)){
                    if(actor.Phase=="idle"){actor.Reset(19+(skill?9:0)+frame/60f);actor.PrimeOrb();}
                    actor.Cue(code);
                    if(!skill && code=="a" && frame==322)actor.Cue("d");
                }
                actor.Solve();
            }else{
                if(frame==15)actor.Cue("a");
                if(frame==87)actor.Cue("f");
                actor.Draw();
                Save($"score/{frame}.body",canvas.Finish());
            }
            canvas.Clear();
            if(skill)actor.Instrument();
            else actor.Constellation();
            if(!rapid || frame%2==0)Save($"score/{frame}.orb",canvas.Finish());
            var pose=new Dictionary<string,float[]>();
            var clock=actor.Time%24*30;
            int i=(int)clock%720,k=(i+1)%720;
            float IdleAt(int j)=>Mix(rig.native[i][j],rig.native[k][j],clock-(int)clock);
            for(int n=0;n<rig.names.Length;n++){
                var b=actor.bones[n];
                var parent=rig.parents[n];
                var angle=b.rotation-(parent<0?0:actor.bones[parent].rotation);
                pose[rig.names[n]]=[b.offset.X-IdleAt(n*3),b.offset.Y-IdleAt(n*3+1),angle-IdleAt(n*3+2)];
            }
            var hand=actor.Point("far_hand");
            track.Add(new{actor.Time,actor.Phase,actor.Settle,actor.Pulse,actor.Ready,actor.Lid,pose,
                far=actor.FarFingers(),near=actor.Settle>.19f?(skill?actor.NearFingers():"extended"):"near_hand",
                wrist=new[]{hand.X,hand.Y},orb=new[]{actor.Orb.X,actor.Orb.Y}});
        }
        File.WriteAllText(Root+"score.json",JsonSerializer.Serialize(track));
    }
}
