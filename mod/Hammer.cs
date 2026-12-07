using Godot;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Vfx.Utilities;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private sealed class Hammer:LayeredEffect
    {
        private static Dictionary<(bool,int),FrameData> frames=new();
        internal static bool Ready=>frames.Count!=0;
        internal static void Load(){
            if(Ready)return;
            var data=ReadFrames("hammer");
            foreach(var (start,last) in new[]{(0,75),(100,196),(200,248)})
                for(int i=start;i<=last;i++)
                    if(!data.ContainsKey((false,i)))throw new IOException("Missing hammer frame "+i);
            frames=data;
        }

        private readonly BattleEffects host;
        private readonly NCreature target;
        private readonly Sprite2D wake,head,impact;
        private readonly Polygon2D sky;
        private Vector2 end;
        private float age;
        private bool locked,struck;
        private Sprite2D Art(string name)=>Add(host.front,new Sprite2D{Name=name,Centered=false,ZIndex=1,Visible=false});
        private void Aim(){
            if(!locked&&Live(target))end=host.front.ToLocal(target.GlobalPosition)-new Vector2(0,17);
        }
        public Hammer(BattleEffects host,NCreature target){
            this.host=host;this.target=target;
            Aim();
            ShowBars(true);
            sky=Add(host.back,new Polygon2D{Name="HammerSky",Polygon=new Vector2[]{new(-5000,-3000),new(5000,-3000),new(5000,3000),new(-5000,3000)},Color=Colors.Transparent});
            wake=Art("HammerWake");head=Art("HammerHead");impact=Art("HammerImpact");
        }
        public void Contact(){
            Aim();locked=true;
            Trace("hammer hit "+end+" age="+age);
        }
        private static void Show(Sprite2D sprite,int id,int last,Vector2 pos,float sign){
            sprite.Visible=id<=last;
            if(!sprite.Visible)return;
            var f=frames[(false,id)];
            sprite.Texture=f.Texture;sprite.Offset=f.Offset/f.Scale;
            sprite.Scale=new Vector2(sign,1)*f.Scale;sprite.Position=pos;
        }
        public override bool Step(float delta){
            age+=delta*1000*Rate;
            Aim();
            float u=age-340;
            if(!struck&&u>=0){
                locked=struck=true;u=0;
                NGame.Instance?.ScreenShake(ShakeStrength.Weak,ShakeDuration.Short);
                Trace("hammer contact "+end+" age="+age);
            }
            if(u>1200)return false;
            float t=age<245?age*410/245:u<0?410+(age-245)*130/95:540+u;
            sky.Color=new Color(.075f,.047f,.13f,.36f*Ramp(t,10,205)*(1-Ramp(u,136,840)));
            Light=u<0?0:1-Ramp(u,18,290);
            // Translate the v007 swing along its original Bezier weights, keeping the head rigid.
            float sign=end.X<0?-1:1;
            float p=MathF.Pow(Ramp(t,410,540),1.55f),q=1-p;
            float lift=1-MathF.Pow(1-Ramp(t,25,158),3);
            var weights=new Vector2(.16f*lift*q*q*(q+3*p)+p*p*(3*q+p),p*p*p);
            var shift=(end-new Vector2(sign*504,-57))*weights;
            int i=u<0?Math.Min(53,Mathf.RoundToInt(t/10)):54+Mathf.RoundToInt(u/25);
            Show(wake,100+i,196,shift,sign);
            Show(head,i,75,shift,sign);
            if(u>=0)Show(impact,200+i-54,248,end,sign);
            return true;
        }
    }
}
