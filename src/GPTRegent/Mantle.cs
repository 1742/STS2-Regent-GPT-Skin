using Godot;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    // A block event drives both layers. The live idle rig retains the orrery.
    private sealed class Mantle:Animation
    {
        private static Dictionary<(bool,int),FrameData>? frames;
        internal static bool Ready=>frames!=null;
        internal static void Load(){
            if(Ready||!Godot.FileAccess.FileExists("res://gpt_regent/invincible.tsv"))return;
            try{
                var data=ReadFrames("invincible");
                if(!data.ContainsKey((true,30))||!data.ContainsKey((false,30)))throw new IOException("Incomplete wing layers");
                for(int i=8;i<=52;i++)
                    if(!data.ContainsKey((true,RearIndex(i))))throw new IOException("Missing Void Form wing frame "+i);
                frames=data;
            }catch(Exception e){GD.PushError("[GPTRegent] using standard block for IAmInvincible ",e);}
        }
        private readonly BattleEffects host;
        private readonly Sprite2D rear,front;
        private float age;
        internal int VoidTick{get;private set;}=-1;
        // The normal fold is shared. Only the two joins to the open wings differ.
        private static int RearIndex(int tick)=>tick is <13 or >45 ? 64+tick : tick;
        internal Mantle(BattleEffects host){
            this.host=host;
            Sprite2D Layer(Node2D parent,string name){
                var sprite=new Sprite2D{Name=name,Centered=false,Visible=false};
                nodes.Add(sprite);parent.AddChild(sprite);return sprite;
            }
            rear=Layer(host.back,"MantleBack");
            front=Layer(host.front,"MantleFront");
        }
        internal void Restart(){age=0;}
        public override bool Step(float delta){
            age+=delta*Rate;
            int i=Mathf.RoundToInt(age*60);
            if(host.death!=null||i>=64)return false;
            VoidTick=host.wings?.Active==true?i:-1;
            var (position,pitch)=host.motions.WingPose();
            float angle=pitch*.5f;
            void Draw(Sprite2D sprite,bool back){
                int index=back&&VoidTick>=0?RearIndex(i):i;
                if(!frames!.TryGetValue((back,index),out var frame)){sprite.Hide();return;}
                sprite.Texture=frame.Texture;
                sprite.Position=position/Scale+frame.Offset.Rotated(angle);
                sprite.Rotation=angle;
                sprite.Scale=Vector2.One*frame.Scale;
                sprite.Show();
            }
            Draw(rear,true);Draw(front,false);
            float cover=Mathf.SmoothStep(0,.108f,age)*(1-Mathf.SmoothStep(.773f,1.021f,age));
            float flash=(age-.492f)/.077f;
            Light=cover*(.21f+.45f*MathF.Exp(-flash*flash));
            return true;
        }
    }
}
