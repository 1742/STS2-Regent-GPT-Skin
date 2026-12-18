using static System.MathF;
namespace AstraStudy;
internal sealed partial class Actor {
    struct Follow {
        internal float value,velocity;
        public void Step(float target,float frequency,float damping,float dt){
            float w=2*PI*frequency;
            velocity+=(w*w*(target-value)-2*w*damping*velocity)*dt;
            value+=velocity*dt;
        }
    }
    readonly Follow[] trail=new Follow[14];
    void ClearLag(){Array.Clear(trail);}
    void StepLag(float dt){
        if(Round<2)return;
        float x=velocity.X-4*velocity.Ribs-1.5f*velocity.Gaze;
        float lift=velocity.Lift+velocity.Y;
        float Push(float v,float max)=>max*Tanh(v/max);
        void Spring(int i,float target,float f,float damping=.71f)=>trail[i].Step(target,f,damping,dt);
        Spring(0,Push(-x*.014f+lift*.008f,13),3.6f);
        Spring(1,trail[0].value*.84f,3);
        Spring(2,trail[1].value*.82f,2.6f);
        Spring(3,trail[2].value*.92f,2.2f);
        Spring(4,Push(-velocity.Fore*.04f-x*.01f,22),3.8f);
        Spring(5,Push(-velocity.Bend*.065f-x*.014f,32),3.9f);
        Spring(6,Push(-velocity.Near*.061f-x*.019f,35),3.5f,.58f);
        Spring(7,Push(-velocity.X*.011f+lift*.006f,9),3.4f);
        Spring(8,trail[7].value,2.55f);
        Spring(9,trail[8].value*.76f,2);
        Spring(10,Push(-velocity.X*.017f+lift*.008f,12),2.8f);
        Spring(11,trail[10].value*.83f,2.25f);
        Spring(12,trail[11].value*.82f,1.8f);
        Spring(13,trail[12].value,1.6f);
    }
    void Lag(){
        if(Round<2)return;
        float fade=Round<7?1:Phase switch{
            "cancel"=>1-Q(Age/Duration,.65f,1.17f),
            "recoil"=>1-Q(Age/Duration,.61f,1.16f),
            "fire"=>1-Q(Age,.81f,1.075f),
            "idle"=>0,
            _=>1
        };
        float S(int i)=>trail[i].value*fade;
        Apply("hair1",S(0));Apply("hair2",S(1));Apply("hair3",S(2));Apply("hair4",S(3));Apply("curl",S(3)*.7f);
        Apply("lock",S(0)*1.22f);Apply("cape",S(4)*.27f);Apply("far_drape",S(4)*.6f);
        Apply("skirt",S(7)*.48f);Apply("hem",S(8)*.6f);
        Apply("left_panel",S(7)*.65f);Apply("right_panel",S(8)*.7f);
        Apply("left_tip",S(8));Apply("right_tip",S(9));Apply("fringe",S(9));
        Apply("tail1",S(10)*.48f);Apply("tail2",S(11)*.6f);Apply("tail3",S(12));Apply("tail4",S(13));
    }
}
