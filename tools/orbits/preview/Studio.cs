using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.Runtime.InteropServices;

namespace AstraStudy;

internal sealed class Studio : IDisposable {
    internal static readonly int[] Ids=[68,69,70,72];
    static readonly string[] Names=["悬丝裁星","叠轨敕落","天倾一线","静听星落"];
    static readonly string[] Motifs=["上手悬星，下手校准。一松指，星自落。","掌上叠起八重轨道，合指下敕。","双手悬住天平，撤下一侧的支撑。","指尖停在颌边，想定后轻轻挑腕。"];
    const int W=516,H=578;
    readonly Actor[] cast;
    readonly Bitmap surface=new(W,H,PixelFormat.Format32bppArgb);
    internal int Single=-1;
    internal bool Slow,Down;
    internal float SinceFire=10;
    internal Actor Current=>cast[Math.Max(Single,0)];
    internal float Speed=>Slow?.25f:1;
    internal Studio(string path) {
        var rig=Rig.Load(path);
        var c=new Canvas(rig,W,H,H/1980f);
        cast=Ids.Select(id=>new Actor(rig,id,8,c)).ToArray();
        foreach(var actor in cast)actor.Draw();
    }
    internal void Grab(){
        if(Down)return;
        Down=true;
        foreach(var a in cast)a.Aim();
    }
    internal void LetGo(bool commit){
        if(!Down)return;
        Down=false;
        if(commit)SinceFire=0;
        foreach(var a in cast){
            if(commit){
                // A quick press can start and end between two paints.
                a.Draw();a.Fire();
            }else a.Cancel();
        }
    }
    internal void Tick(float step){
        foreach(var a in cast)a.Tick(step);
        SinceFire+=step;
    }
    internal void Reset(){
        Down=false;SinceFire=10;Slow=false;
        foreach(var a in cast){a.Reset(8.8f);a.Draw();}
    }
    internal void DisposeResources()=>surface.Dispose();
    public void Dispose()=>DisposeResources();
    void Blit(Actor actor,Graphics g,RectangleF box){
        actor.Draw();var rgba=actor.canvas.Finish();
        for(int i=0;i<rgba.Length;i+=4)(rgba[i],rgba[i+2])=(rgba[i+2],rgba[i]);
        var locked=surface.LockBits(new Rectangle(0,0,W,H),ImageLockMode.WriteOnly,PixelFormat.Format32bppArgb);
        try{Marshal.Copy(rgba,0,locked.Scan0,rgba.Length);}finally{surface.UnlockBits(locked);}
        g.DrawImage(surface,box);
    }
    static readonly Color ivory=Color.FromArgb(240,236,248),gold=Color.FromArgb(249,211,150),
        silver=Color.FromArgb(164,168,202),line=Color.FromArgb(53,57,81),lilac=Color.FromArgb(193,180,244);
    static void Text(Graphics g,string s,float x,float y,float size,Color c,bool middle=false,bool bold=false){
        using var font=new Font("Microsoft YaHei UI",size,bold?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel);
        using var brush=new SolidBrush(c);
        using var format=new StringFormat{Alignment=middle?StringAlignment.Center:StringAlignment.Near,LineAlignment=StringAlignment.Center};
        g.DrawString(s,font,brush,x,y,format);
    }
    internal RectangleF[] Toggles=new RectangleF[6];
    internal bool Toggle(Point p){
        for(int i=0;i<Toggles.Length;i++){
            if(!Toggles[i].Contains(p))continue;
            if(i==5)Slow=!Slow;else Single=i-1;
            return true;
        }
        return false;
    }
    internal void Render(Graphics g,int w,int h){
        if(w<300||h<300)return;
        g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;
        g.SmoothingMode=SmoothingMode.AntiAlias;
        g.InterpolationMode=InterpolationMode.HighQualityBicubic;
        g.Clear(Color.FromArgb(17,19,33));
        float z=Math.Clamp(Math.Min(w/1160f,h/685f),.67f,2.3f);
        float top=86*z,bottom=h-105*z,margin=29*z;
        using var edge=new Pen(line,z);
        using var accent=new Pen(gold,2*z);
        Text(g,"ASTRA",margin,28*z,22*z,gold,false,true);
        Text(g,"普通打击    /    交互试演",margin,57*z,13*z,silver);
        float tw=105*z;
        for(int i=0;i<6;i++){
            float x=w-margin-(6-i)*tw;
            Toggles[i]=new RectangleF(x,14*z,tw,58*z);
            var active=i==5?Slow:Single==i-1;
            string text=i switch{0=>"四列",5=>Slow?"¼ 倍速":"原速",_=>Names[i-1]};
            Text(g,text,x+tw/2,39*z,15*z,active?gold:ivory,true,active);
            if(active)g.DrawLine(accent,x+tw*.18f,65*z,x+tw*.82f,65*z);
        }
        int lanes=Single<0?4:1;
        float span=(w-2*margin)/lanes;
        using var shade=new SolidBrush(Color.FromArgb(122,9,11,24));
        for(int i=0;i<lanes;i++){
            int j=lanes==1?Single:i;var actor=cast[j];
            float x=margin+i*span,mid=x+.5f*span,depth=bottom-top;
            var field=new RectangleF(x+1,top,span-2,depth);
            using var wash=new LinearGradientBrush(field,Color.FromArgb(29,33,55),Color.FromArgb(43,45,71),90);
            g.FillRectangle(wash,field);
            var s=Math.Min(span/W,(depth-69*z)/H);
            var box=new RectangleF(mid-s*W/2,top+48*z+(depth-69*z-H*s)*.5f,W*s,H*s);
            if(lanes==1){
                Text(g,$"v0{actor.Id}   {Names[j]}",x+33*z,top+40*z,21*z,gold,false,true);
                Text(g,Motifs[j],x+33*z,top+78*z,15*z,silver);
            }else{
                Text(g,$"v0{actor.Id}     {Names[j]}",mid,top+32*z,16*z,gold,true,true);
            }
            float floor=box.Y+box.Height*.945f;
            g.FillEllipse(shade,mid-.186f*box.Width,floor-.012f*box.Height,box.Width*.386f,box.Height*.028f);
            Blit(actor,g,box);
            string word=actor.Phase switch{"aim"=>actor.Ready>=.997f?"持姿":"准备","fire"=>actor.Age<.245f?"释放":"收势","cancel"=>"取消",_=>"待机"};
            Text(g,word,mid,bottom-19*z,13*z,actor.Phase=="idle"?silver:ivory,true);
            if(actor.Phase=="aim"||actor.Phase=="cancel")
                g.DrawLine(accent,x+2,bottom-1,x+2+(span-4)*actor.Ready,bottom-1);
        }
        string note=Down?$"瞄准    {Current.Age:0.00} s":SinceFire<1.085f?$"出手    +{SinceFire*1000:000} ms":"按住试演";
        Text(g,note,margin,bottom+30*z,16*z,gold,false,true);
        float lo=margin+223*z,hi=w-margin;
        g.DrawLine(edge,lo,bottom+20*z,hi,bottom+20*z);
        foreach(var mark in new (float t,string s)[]{(0,"确认"),(.150f,"伤害 150 ms"),(17/60f,"接触 283 ms"),(1.085f,"回位")}){
            float x=lo+(hi-lo)*mark.t/1.085f;
            using var tick=new Pen(lilac,z);
            g.DrawLine(tick,x,bottom+15*z,x,bottom+25*z);
            Text(g,mark.s,Math.Min(hi-17*z,x),bottom+41*z,12*z,silver,true);
        }
        if(SinceFire<1.085f)g.DrawLine(accent,lo,bottom+20*z,lo+(hi-lo)*SinceFire/1.085f,bottom+20*z);
        Text(g,"左键或空格按住瞄准，松开出手     右键或 Esc 取消     1–4 单人     0 四列     S 慢放     R 复位",margin,h-24*z,14*z,ivory);
        Text(g,"人物试演  ·  时间标记取自实机",w-margin-190*z,h-24*z,12*z,silver);
    }
}
