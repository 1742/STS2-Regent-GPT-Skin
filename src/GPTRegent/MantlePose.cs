using Godot;

namespace GPTRegent;

internal sealed partial class Motions
{
#if !C1_LOCAL
    private GodotObject? wingChest,wingNeck;
#endif

    // Return the visible chest in the common creature layer. Mirroring and
    // scaling of the entire creature are inherited once by both siblings.
    internal (Vector2 position,float pitch) WingPose(){
#if C1_LOCAL
        if(bones!=null){
            // Forward transform of the bodice in bones.gdshader. p already
            // contains idle, recoil, action blending and pelvis filtering.
            var hip=new Vector2(309,310);
            float angle=p[2]*Rad;
            var chest=hip+(new Vector2(318,208)-hip).Rotated(angle);
            return (bones.Transform*(chest+new Vector2(p[0]-284,p[1]-751)),angle);
        }
        return (Vector2.Zero,0);
#else
        if(current!=null&&current!="writing"){
            // Use the displayed index, including the accelerated guard ramp.
            var samples=WingTrack(current=="powerBody"?"power":current,true);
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
#endif
    }
}
