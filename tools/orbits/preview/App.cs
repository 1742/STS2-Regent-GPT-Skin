using System.Diagnostics;
using System.Drawing.Imaging;
namespace AstraStudy;

internal sealed class Stage : Form {
    readonly Studio studio;
    readonly System.Windows.Forms.Timer timer=new(){Interval=8};
    readonly Stopwatch clock=Stopwatch.StartNew();
    bool keyboard;
    internal Stage(Studio actor){
        studio=actor;Text="Astra   /   普通打击试演";StartPosition=FormStartPosition.CenterScreen;
        DoubleBuffered=true;BackColor=Color.FromArgb(17,19,33);
        ClientSize=new Size(1240,746);MinimumSize=new Size(850,540);KeyPreview=true;
        timer.Tick+=(_,_)=>{if(WindowState!=FormWindowState.Minimized)Invalidate();};
        Shown+=(_,_)=>{clock.Restart();timer.Start();};
        FormClosed+=(_,_)=>timer.Dispose();
        Deactivate+=(_,_)=>{keyboard=false;studio.LetGo(false);Capture=false;};
        MouseDown+=(_,e)=>{
            if(e.Button==MouseButtons.Right){studio.LetGo(false);Capture=false;}
            if(e.Button==MouseButtons.Left&&!studio.Down&&!studio.Toggle(e.Location)){
                Advance();keyboard=false;Capture=true;studio.Grab();
            }
        };
        MouseUp+=(_,e)=>{
            if(e.Button==MouseButtons.Left&&!keyboard){
                Advance();studio.LetGo(ClientRectangle.Contains(e.Location));Capture=false;
            }
        };
        KeyDown+=(_,e)=>{
            switch(e.KeyCode){
                case Keys.D0:case Keys.D1:case Keys.D2:case Keys.D3:case Keys.D4:case Keys.D5:case Keys.D6:studio.Single=e.KeyCode-Keys.D1;break;
                case Keys.Left:studio.ChangeTarget(0);break;
                case Keys.Right:studio.ChangeTarget(1);break;
                case Keys.Up:studio.ChangeTarget(2);break;
                case Keys.Down:studio.ChangeTarget(3);break;
                case Keys.S:studio.Slow=!studio.Slow;break;
                case Keys.Space:
                    if(!studio.Down){Advance();keyboard=true;studio.Grab();}
                    break;
                case Keys.Escape:studio.LetGo(false);Capture=false;break;
                case Keys.R:studio.Reset();Capture=false;break;
            }
            e.Handled=true;
        };
        KeyUp+=(_,e)=>{
            if(e.KeyCode==Keys.Space&&keyboard){Advance();studio.LetGo(true);keyboard=false;}
        };
    }
    // Arrow keys otherwise participate in WinForms focus navigation.
    protected override bool IsInputKey(Keys keyData)=> (keyData&Keys.KeyCode) is Keys.Left or Keys.Right or Keys.Up or Keys.Down || base.IsInputKey(keyData);
    void Advance(){
        float dt=(float)clock.Elapsed.TotalSeconds;clock.Restart();
        if(dt>.0001f)studio.Tick(Math.Min(dt,.12f)*studio.Speed);
    }
    protected override void OnPaint(PaintEventArgs e){
        Advance();studio.Render(e.Graphics,ClientSize.Width,ClientSize.Height);
    }
    [STAThread]
    static void Main(string[] args){
        using var studio=new Studio(AppContext.BaseDirectory);
        if(args.Length==2&&args[0]=="--proof"){
            Proof(studio,args[1]);return;
        }
        ApplicationConfiguration.Initialize();
        using var stage=new Stage(studio);Application.Run(stage);
    }
    static void Proof(Studio s,string dest){
        Directory.CreateDirectory(dest);
        void Frame(string name,int w=1280,int h=720){
            using var image=new Bitmap(w,h);using var g=Graphics.FromImage(image);
            s.Render(g,w,h);image.Save(Path.Combine(dest,name+".png"),ImageFormat.Png);
        }
        void Require(bool v){if(!v)throw new InvalidOperationException("Preview state");}
        void Wait(int frames){for(int i=0;i<frames;i++)s.Tick(1/60f);}
        Frame("idle");
        s.Grab();Wait(43);Frame("aim");
        Require(s.Current.Ready==1&&s.Toggle(Point.Round(new PointF(s.Toggles[1].X+3,26))));
        Require(s.Single==0);Wait(133);Frame("star");
        s.LetGo(false);Wait(6);Frame("return",840,540);
        s.Grab();Wait(5);s.LetGo(true);Wait(10);Frame("fast");
        Wait(10);s.Grab();Wait(13);s.LetGo(true);Wait(15);s.Grab();Wait(12);s.LetGo(false);Wait(59);
        Require(s.Current.Phase=="idle"&&!s.Down);
        s.Reset();Require(s.Toggle(new Point((int)s.Toggles[7].X+10,27))&&s.Slow);
        s.Single=4;s.Grab();Wait(54);Frame("tail");s.LetGo(false);Wait(48);
        s.Single=5;s.Grab();Wait(72);Frame("near");
        Require(s.Current.SightError<1);
        s.ChangeTarget(1);Wait(39);Frame("far");
        Require(s.Current.SightError<1);
        s.ChangeTarget(2);Wait(42);Frame("high");
        Require(s.Current.SightDegrees>13&&s.Current.SightError<1);
        s.ChangeTarget(3);Wait(43);Frame("low");
        Require(s.Current.SightDegrees<-11&&s.Current.SightError<1);
        s.LetGo(true);Wait(6);Frame("press");Wait(66);s.ChangeTarget(0);
        s.Single=-1;s.Grab();Wait(147);s.LetGo(true);Wait(9);Frame("release");
        Wait(70);Require(s.Current.Phase=="idle");
        File.WriteAllText(Path.Combine(dest,"passed.txt"),"Six lanes, near, far, high, low, single, partial cancel, regrab, quick, chain, slow and idle passed.");
    }
}
