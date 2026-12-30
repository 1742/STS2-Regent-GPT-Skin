#if VOID_LORD
using Godot;
using static System.MathF;
namespace GPTRegent;
internal sealed partial class BattleEffects {
    private sealed partial class VoidScene {
        sealed class StrikeInk(Plate sprite){
            internal readonly Plate Layer=sprite;
            internal float Time=100;
            internal string Id="";
            internal Transform2D Map;
            internal Vector2 A,B,C;
            internal bool Bolt;
        }
        readonly List<StrikeInk> contacts=new();
        void StrikeAt(Plot p,Vector2 point){
            p.Fresh=true;
            var stroke=contacts.FirstOrDefault(c=>c.Time>1);
            if(stroke==null){
                if(contacts.Count>=16)stroke=contacts.MaxBy(c=>c.Time)!;
                else contacts.Add(stroke=new(new Plate(book,flashes,"Contact"+contacts.Count,false)));
            }
            stroke.Time=0;
            stroke.Bolt=p.Kind==Shape.Lorenz;
            if(!p.Spin&&p.Kind<=Shape.Singularity){
                stroke.Id="Hit"+p.Name;
                stroke.Map=Align(Pin,Foci[p.Side],point);
            }else{
                stroke.Id=p.Kind==Shape.Voronoi?"Both":"Spark"+((p.Hits-1)%7);
                stroke.Map=new(0,point-new Vector2(120,120));
                if(stroke.Bolt){
                    var (q,r)=LivePlot.Tangent(Mathf.RoundToInt(p.Frame));
                    stroke.A=Arena*q;stroke.C=point;
                    stroke.B=stroke.A+(r-q).Normalized()*Min(82,point.DistanceTo(stroke.A)*.36f);
                }
            }
        }
        void UpdateStrikes(float dt){
            foreach(var hit in contacts){
                if(hit.Time>1)continue;
                var page=book[hit.Id];
                float f=page.Start+hit.Time*(page.Start<0?52:31);
                if(f>0&&page.Start<0)f*=.67f;
                if(f>page.End){
                    hit.Layer.Hide();hit.Time=100;
                }else{
                    hit.Layer.Show(hit.Id,f,hit.Map,1);
                    hit.Time+=dt;
                }
            }
        }
        void Draw(){
            if(shieldAge<.4f){
                float k=S(0,.4f,shieldAge);
                lines.DrawArc(Body,87+53*k,0,Tau,100,new Color(Gold,1-k),1.65f,true);
            }
            if(plot is {} p&&p.Age<.87f){
                float k=S(0,.15f,p.Age)*(1-S(.54f,.87f,p.Age));
                var c=new Color(Red,k);var tip=Tip();
                lines.DrawDashedLine(tip,Palm,c,1.4f,3);
                lines.DrawLine(tip-Vector2.Right*11,tip+Vector2.Right*11,c,2,true);
                lines.DrawLine(tip-Vector2.Down*10,tip+Vector2.Down*10,c,2,true);
                lines.DrawCircle(tip,2,Colors.White);
            }
            foreach(var hit in contacts){
                if(!hit.Bolt||hit.Time>.33f)continue;
                float q=S(0,.09f,hit.Time),a=1-S(.11f,.33f,hit.Time);
                var points=new Vector2[53];
                for(int j=0;j<=52;j++){
                    float t=j/52f*q;
                    points[j]=hit.A.Lerp(hit.B,t).Lerp(hit.B.Lerp(hit.C,t),t);
                }
                lines.DrawPolyline(points,new Color(Ink,a),4.2f,true);
                lines.DrawPolyline(points,new Color(Red,a),1.95f,true);
                lines.DrawCircle(hit.A,4,new Color(Red,a));
            }
        }
    }
}
#endif
