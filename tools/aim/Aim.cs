using Godot;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Entities.Creatures;
using System.Globalization;

namespace GPTRegent;
internal sealed partial class Motions {
    static ImageTexture[] art=Array.Empty<ImageTexture>();
    static Vector2[] anchors=Array.Empty<Vector2>();
    static readonly bool High=System.Environment.GetEnvironmentVariable("GPT_AIM_STYLE")=="high";
    static void LoadAim(){
        if(art.Length>0||!SkinSettings.Alternate)return;
        var folder=Path.GetFullPath(High?"../../reach-live/high/":"../../reach-live/extend/"); GD.Print("[reach] ",folder);
        anchors=File.ReadAllLines(folder+"anchors.txt").Select(line=>{
            var a=line.Split(' ');
            return new Vector2(float.Parse(a[0],CultureInfo.InvariantCulture)-360,float.Parse(a[1],CultureInfo.InvariantCulture)-925)*.41f;
        }).ToArray();
        art=Enumerable.Range(0,147).Select(i=>{
            using var im=Image.LoadFromFile(folder+i+".png");
            if(im==null||im.IsEmpty())throw new IOException("Missing pose "+i);
            return ImageTexture.CreateFromImage(im);
        }).ToArray();
    }
    NCardPlay? dragging;
    StrikeRegent? selected;
    float lift,hold,grace,startLift;
    bool firing;
    void DrawPose(int i){
        action.Texture=art[i];action.RegionRect=new Rect2(0,0,800,960);
        action.Scale=Vector2.One*.41f;action.Offset=new Vector2(-360,-925);
        action.SetMeta("frame",i);
    }
    internal void Aim(Creature owner,float dt){
        if(!SkinSettings.Alternate||current!=null||!owner.IsAlive)return;
        var hand=NCombatRoom.Instance?.Ui?.Hand;
        var play=hand?.InCardPlay==true?hand.GetChildren().OfType<NCardPlay>().FirstOrDefault(n=>!n.IsQueuedForDeletion()):null;
        if(play!=null && play!=dragging && play.Holder?.CardNode?.Model is StrikeRegent card && card.Owner.Creature==owner){
            dragging=play;selected=card;grace=0;
            GD.Print("[aim] start");
            play.Finished+=ok=>{
                if(dragging!=play)return;
                dragging=null;grace=ok?.18f:0;
                GD.Print("[aim] finished ",ok," lift=",lift);
            };
        }
        if(dragging!=null&&play!=dragging)dragging=null;
        grace=Math.Max(0,grace-dt);
        bool raised=dragging!=null||grace>0;
        if(!raised&&lift==0)return;
        lift=Math.Clamp(lift+(raised?dt/(High?.40f:.36f):-dt/.32f),0,1);
        if(lift<=0){
            selected=null;hold=0;
            action.Hide();body.Show();
            State.Call("get_current",0).AsGodotObject().Call("set_track_time",8.8f);
            body.Call("update_skeleton",0f);
            GD.Print("[aim] returned");return;
        }
        hold=lift==1?hold+dt:0;
        int index=lift==1?75+(int)(hold*24)%72:Mathf.RoundToInt(lift*15);
        action.SetMeta("clip","aim");DrawPose(index);
        body.Hide();action.Show();orb.Show();orb.Position=anchors[index];
    }
    internal void Commit(StrikeRegent card){
        var from=selected==card?lift:0;
        Play("attack",true);
        firing=true;startLift=from;
        GD.Print("[aim] commit ",from);
        DrawPose(Mathf.RoundToInt(15*from));
        orb.Position=anchors[Mathf.RoundToInt(15*from)];orb.Show();
    }
    void ResetAim(){
        selected=null;dragging=null;firing=false;hold=lift=grace=0;
    }
    void Fire(float t){
        float up=110*(1-startLift),close=132+up*.31f;
        float pose=15*startLift+(up>0?15*(1-startLift)*Ramp(t,0,up):0)
            +9*Ramp(t,up,close)+5*Ramp(t,close,270)+Math.Max(0,t-270)/20;
        int i=Math.Min(74,Mathf.RoundToInt(pose));
        DrawPose(i);orb.Visible=i<=15;
        if(i<=15){orb.Position=anchors[i];Show(orb,"orb",clock);}
    }
}
