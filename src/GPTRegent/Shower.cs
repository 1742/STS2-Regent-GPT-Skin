using Godot;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Vfx.Utilities;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private sealed class Shower:LayeredEffect
    {
        private static Dictionary<(bool,int),FrameData> frames=new();
        internal static bool Ready=>frames.Count!=0;
        internal static void Load(){
            if(Ready)return;
            var loaded=ReadFrames("rain");
            for(int i=0;i<=98;i++)
                if(!loaded.ContainsKey((false,i))||!loaded.ContainsKey((true,i)))
                    throw new IOException("Missing shower frame "+i);
            frames=loaded;
        }

        private readonly Node2D sky;
        private readonly Sprite2D rear,face;
        private readonly float width;
        private float age;

        public Shower(BattleEffects host,NCreature[] enemies){
            // Freeze the field before damage removes any defeated creatures.
            var xs=enemies.Select(n=>host.front.ToLocal(n.VfxSpawnPosition).X).ToArray();
            var center=new Vector2((xs.Min()+xs.Max())/2,enemies.Average(n=>host.front.ToLocal(n.GlobalPosition).Y)-14);
            width=Math.Clamp((xs.Max()-xs.Min()+385)/595,.76f,1.65f);
            sky=Add(host.back,new Node2D{Name="RainSky"});
            sky.Draw+=DrawSky;
            rear=Add(host.back,new Sprite2D{Centered=false,Position=center});
            face=Add(host.front,new Sprite2D{Centered=false,Position=center,ZIndex=1});
            ShowBars();
            Trace($"shower enemies={xs.Length} center={center} width={width}");
            Step(0);
        }
        public override bool Step(float delta){
            float last=age;
            age+=delta*Rate;
            if(age>=1.66f)return false;
            if(last<.448f&&age>=.448f || last<.727f&&age>=.727f)
                NGame.Instance?.ScreenShake(ShakeStrength.Weak,ShakeDuration.Short);
            sky.QueueRedraw();
            int i=Math.Min(98,Mathf.RoundToInt(age*60));
            Show(rear,frames[(false,i)]);
            Show(face,frames[(true,i)]);
            return true;
        }
        private void Show(Sprite2D sprite,FrameData frame){
            sprite.Texture=frame.Texture;
            sprite.Offset=frame.Offset/frame.Scale;
            sprite.Scale=new Vector2(width,1)*frame.Scale;
        }
        private void DrawSky(){
            float night=Ramp(age,.020f,.143f)*(1-Ramp(age,.770f,1.390f));
            if(night<=0)return;
            var size=sky.GetViewportRect().Size;
            var inv=sky.GetGlobalTransformWithCanvas().AffineInverse();
            void Band(float a,float b,Color top,Color bottom){
                sky.DrawPolygon(new[]{inv*new Vector2(0,a),inv*new Vector2(size.X,a),
                    inv*new Vector2(size.X,b),inv*new Vector2(0,b)},new[]{top,top,bottom,bottom});
            }
            var mid=new Color(.20f,.09f,.26f,.79f*night);
            Band(0,size.Y*.39f,new Color(.024f,.05f,.16f,.98f*night),mid);
            Band(size.Y*.39f,size.Y*.72f,mid,Colors.Transparent);
            for(int i=0;i<45;i++){
                var p=new Vector2((i*73%127+.5f)/127,(i*i*13+i*7)%103/302f+.06f)*size;
                sky.DrawCircle(inv*p,i%8==0?2:.85f,new Color(.86f,.95f,1,.6f*night));
            }
        }
    }
}
