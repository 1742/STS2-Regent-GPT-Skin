using Godot;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private sealed class Bombard:MeteorCast
    {
        private static Dictionary<(bool,int),FrameData>? frames;
        internal static bool Ready=>frames!=null;
        internal static void Load(){
            if(Ready||!Godot.FileAccess.FileExists("res://gpt_regent/bombard.tsv"))return;
            var data=ReadFrames("bombard");
            for(int i=-24;i<=9;i++)
                if(!data.ContainsKey((true,i)))throw new IOException("Missing bombardment flight "+i);
            for(int i=0;i<=57;i++)
                if(!data.ContainsKey((false,i)))throw new IOException("Missing bombardment impact "+i);
            frames=data;
        }
        internal readonly CardPlay Play;
        private readonly Node2D root;
        private readonly Sprite2D streak,impact;
        private Vector2 launch,head;
        private float sign,angle;
        private readonly float windup,flight;
        private readonly NCreature victim;
        private float age,contact=-1,approach;
        internal Bombard(BattleEffects host,NCreature victim,CardPlay play,float wait):base(host){
            Play=play;this.victim=victim;
            windup=wait;flight=Math.Max(.01f,play.Player.Character.AttackAnimDelay);
            root=host.front;
            SetupLight(new Vector3(1,.75f,.45f),new Vector3(1,.56f,.24f));
            streak=Add(root,new Sprite2D{Name="BombardTrail",Centered=false,ZIndex=1,
                TextureFilter=CanvasItem.TextureFilterEnum.Linear});
            impact=Add(root,new Sprite2D{Name="Bombard",Centered=false,ZIndex=1,Visible=false,
                TextureFilter=CanvasItem.TextureFilterEnum.Linear});
            Aim(victim);
            ShowBars(true);
            Step(0);
            Trace("bombardment launch auto="+play.IsAutoPlay+" from="+launch+" angle="+Mathf.RadToDeg(angle));
        }
        private void Aim(NCreature target){
            // The v021 ground seam is 34 units below the impact origin.
            impact.Position=new(root.ToLocal(target.VfxSpawnPosition).X,root.ToLocal(target.GlobalPosition).Y-48);
            sign=impact.Position.X<0?-1:1;
            head=impact.Position+new Vector2(-50*sign,-63);
            var screen=root.GetGlobalTransformWithCanvas();
            var size=root.GetViewportRect().Size;
            var entry=new Vector2(screen.X.X*sign>0?0:size.X,size.Y*.055f);
            var corner=screen.AffineInverse()*entry;
            // Start one radius outside the corner so the rim enters first.
            launch=corner+(corner-head).Normalized()*102;
            angle=((head-launch)*new Vector2(sign,1)).Angle();
        }
        public void Contact(Creature actual){
            if(contact>=0||!Live(root))return;
            if(NCombatRoom.Instance?.GetCreatureNodeIncludingDying(actual) is {} target&&Live(target))Aim(target);
            contact=age;
            Step(0);
            Trace("bombardment contact "+impact.Position+" lead="+age);
        }
        private void Show(Sprite2D sprite,int index){
            var f=frames![(sprite==streak,index)];
            sprite.Texture=f.Texture;sprite.Offset=f.Offset/f.Scale;
            sprite.Scale=new(sign*f.Scale,f.Scale);
            sprite.Rotation=sprite==streak?sign*(angle-f.Angle):0;
        }
        public override bool Step(float delta){
            if(!Live(root)||!Live(streak)||!Live(impact))return false;
            age+=delta*Rate;
            if(contact<0){
                if(age>windup+flight+.6f)return false;
                if(Live(victim))Aim(victim);
                // Spread the approach over both native waits. Only the hit callback
                // can open the seam and start the fracture clock.
                if(approach==0&&delta>0)approach=windup+flight+Math.Min(.05f,2*delta*Rate);
                float q=approach>0?Ramp(age,0,approach):0;
                streak.Position=launch.Lerp(head,.78f*q+.22f*q*q*q);
                // Keep the flash gated on Contact even if the missile waits at the target.
                UpdateLight(258*q,streak.Position,impact.Position);
                Show(streak,Math.Clamp((int)(24*q),0,23)-24);
            }else{
                float u=StrikeClock(270+(age-contact)*1000)-270;
                int index=Mathf.RoundToInt(u*.06f);
                if(index>57)return false;
                UpdateLight(270+u,head,impact.Position);
                impact.Visible=true;
                Show(impact,index);
                streak.Visible=index<=9;
                if(streak.Visible){
                    streak.Position=head;
                    Show(streak,index);
                }
            }
            return true;
        }
    }
}
