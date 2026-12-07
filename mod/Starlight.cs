using Godot;
using System.Globalization;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Vfx.Utilities;
using static GPTRegent.Motions;

namespace GPTRegent;

internal sealed partial class BattleEffects
{
    private sealed class Starlight:LayeredEffect
    {
        private record Point(Vector2 Position,float Angle,float Size,float Alpha);
        private static Dictionary<(bool,int),FrameData> frames=new();
        private static readonly Dictionary<int,Point> path=new();
        internal static bool Ready=>frames.Count>0;
        internal static void Load(){
            if(Ready)return;
            var data=ReadFrames("star");
            foreach(var row in Godot.FileAccess.GetFileAsString("res://gpt_regent/star-path.tsv").Split('\n',StringSplitOptions.RemoveEmptyEntries)){
                var a=row.Split('\t');
                float F(int i)=>float.Parse(a[i],CultureInfo.InvariantCulture);
                path[int.Parse(a[0])]=new(new(F(1),F(2)),F(3),F(4),F(5));
            }
            for(int i=0;i<=34;i++)for(int lane=0;lane<4;lane++){
                int id=lane*100+i;
                if(!data.ContainsKey((false,id))||!path.ContainsKey(id))throw new IOException("Missing star "+id);
            }
            if(!data.ContainsKey((false,500))||Enumerable.Range(400,31).Concat(Enumerable.Range(600,33)).Any(i=>!data.ContainsKey((false,i))))
                throw new IOException("Incomplete star effects");
            frames=data;
        }
        private readonly BattleEffects host;
        private readonly Sprite2D halo;
        private readonly Polygon2D sky;
        private readonly bool missile;
        private float age,last;
        private int launched;
        private sealed class Shot(int lane,Sprite2D trail,Sprite2D head,Sprite2D hit,Vector2 end){
            public readonly int Lane=lane;
            public readonly Sprite2D Trail=trail,Head=head,Hit=hit;
            public Vector2 End=end;
            public float Age;
            public bool Landed;
        }
        private readonly List<Shot> shots=new();
        private Sprite2D Make(Node2D parent,string name,int z=0)=>Add(parent,new Sprite2D{
            Name=name,Centered=false,ZIndex=z,Visible=false,TextureFilter=CanvasItem.TextureFilterEnum.Linear});
        internal Starlight(BattleEffects host,bool missile=false){
            this.host=host;this.missile=missile;
            sky=Add(host.back,new Polygon2D{Name="StarSky",Polygon=new Vector2[]{new(-5000,-3000),new(5000,-3000),new(5000,3000),new(-5000,3000)},Color=Colors.Transparent});
            halo=Make(host.back,"StarDial");
            ShowBars();
        }
        internal void Launch(NCreature victim){
            last=age;
            var end=host.back.ToLocal(victim.VfxSpawnPosition);
            shots.Add(new(launched++%4,Make(host.back,"StarTrail"),Make(host.back,"StarHead"),Make(host.front,"StarHit",1),end));
            Trace($"star launch {launched} end={end} age={age}");
        }
        private static void Show(Sprite2D s,int id){
            var f=frames[(false,id)];
            s.Texture=f.Texture;s.Offset=f.Offset;s.Visible=true;
        }
        public override bool Step(float delta){
            float dt=delta*Rate;
            age+=dt;
            float tail=age-last;
            if(tail>1.05f)return false;
            float fade=1-Ramp(tail,.47f,.85f);
            sky.Color=new Color(.067f,.047f,.15f,.29f*Ramp(age,0,.13f)*fade);
            Show(halo,400+Math.Min(30,(int)(age*40)));
            halo.Modulate=new Color(1,1,1,.84f*Ramp(age,0,.05f)*(1-Ramp(tail,.46f,.72f)));
            Light=0;
            foreach(var s in shots){
                s.Age+=dt;
                // The base attack has a short wind-up. Let the last part of the
                // flight overlap damage rather than delaying the game command.
                float flight=missile ? .23f : .21f;
                float u=s.Age-flight;
                int i=Math.Clamp(Mathf.RoundToInt(u<0?17*s.Age/flight:17+60*u),0,34);
                int id=100*s.Lane+i;
                var p=path[id];
                // Map preview feet (310,490) to the caster and (814,407) to
                // the actual victim. Only the ribbon stretches with distance.
                var map=new Transform2D(new Vector2(s.End.X/504,(s.End.Y+83)/504),Vector2.Down,Vector2.Zero);
                if(i<34){Show(s.Trail,id);s.Trail.Transform=map;}else s.Trail.Hide();
                if(u<0){
                    Show(s.Head,500);
                    s.Head.Position=map*p.Position;
                    s.Head.Rotation=map.BasisXform(Vector2.FromAngle(p.Angle)).Angle();
                    s.Head.Scale=Vector2.One*p.Size;
                    s.Head.Modulate=new Color(1,1,1,p.Alpha);
                }else{
                    s.Head.Hide();
                    if(!s.Landed){
                        s.Landed=true;
                        if(!missile)NGame.Instance?.ScreenShake(ShakeStrength.Weak,ShakeDuration.Short);
                        Trace($"star contact {s.Lane} age={age}");
                    }
                    if(u<.54f){Show(s.Hit,600+Math.Min(32,Mathf.RoundToInt(u*60)));s.Hit.Position=s.End;}
                    else s.Hit.Hide();
                }
                Light=Math.Max(Light,.55f*(1-Ramp(u,0,.25f)));
            }
            return true;
        }
    }
}
