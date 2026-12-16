"""The rift is an environment. Star paths, the dark mouth, distant light, mist and reflection."""
from gravity import *

def world(f,**opts):
    step=lambda a,b:S(a,b,f)
    def V(*pts):return lin(f,pts)
    cfg=layers(f,int(opts.pop('kind',0)))
    steep=step(188,247)
    tail=step(216,265)
    first=step(197,203)
    sh=step(248,269)
    cfg.update(horizon=1.195-.439*step(181,200)-.018*step(205,246)-.024*step(248,274),
               model=7,forceFrame=f-174,temperature=0.,thickness=.59,beam=1.,
               pressure=step(174,202)*(1.-step(235,268)),
               wind=step(175,206)*.42+.326*step(218,251),
               firstGlow=first,shock=step(261,265)*(1.-step(277,282)),ringT=(f-263)*.067,
               tide=(f-185)*.026,wakePulse=step(186,194)*(1.-step(207,215)),
               thunder=0.,boil=sh,reflectFigure=0.,foreshore=.67,
               peakX=.624-.039*tail,veil=.2,frost=.62,
               leftEnd=-1.344+.539*step(182,211)+.081*step(210,264),
               slope=V((174,.221),(176,.206),(179,.32),(182,.407),(188,.526),(197,.633),
                       (205,.693),(227,.712),(247,.775),(267,.869),(277,.883)),
               centerY=V((174,.322),(175,.287),(176,.283),(178,.311),(180,.34),(182,.357),
                         (188,.291),(194,.324),(205,.381),(229,.417),(254,.422),(273,.438)),
               reachL=-.65,reachR=V((173,-.8),(174,.135),(175,.361),(176,.466),(177,.524),(178,.556),
                         (179,.579),(180,.69),(181,.815),(182,.941),(183,1.19)),
               pole=(.741-.087*step(169,206)-.014*tail,.837-.168*step(177,205)-.021*tail),
               trailGain=.93+.334*step(147,175)+.145*step(188,209)-.372*step(232,267),
               nightStrength=.9+.21*step(151,177)-.085*step(182,199)-.109*step(230,258),
               distortion=.17*step(174,186)+.528*step(180,203)+.274*step(192,241),
               gainDusk=(.29+.279*step(201,223)+.432*step(224,255)+.481*step(250,275))*step(197,203),
               sector=1)
    cfg.update(opts)
    angle=math.atan(-cfg['slope']*9./16.)
    x=(cfg['peakX']-.5)*16./9.
    y=.004+.038*cfg['heatIn']-.022*cfg['core']
    cfg['epicenter']=(.5+(x*math.cos(angle)-y*math.sin(angle))*9./16.,
                      cfg['centerY']+x*math.sin(angle)+y*math.cos(angle))
    cfg['foreshore']=cfg['horizon']+.039
    return cfg

class Ocean(Sky):
    def __init__(self,s,**opts):
        self.s=s
        self.empty=s.tex(np.zeros((1,1,4),np.uint8))
        self.opts=opts
    def config(self,f,**options):
        return world(f,**dict(self.opts,**options))
    def paint(self,f,actor=None,wet=True,**options):
        s=self.s
        cfg=self.config(f,**options)
        src=s.draw(shader('redsky.frag'),'canopy',dict(furnace=DUSKS[cfg['sector']]),cfg,'f2')
        if wet and cfg['horizon']<1.04 and cfg['debug']==0:
            cfg['reflectFigure']=.87 if actor is not None else 0.
            src=s.draw(shader('reservoir.frag'),'alive',dict(sky=src,actress=actor or self.empty),cfg,'f2')
        return src
    def frame(self,f,**options):
        src=self.paint(f,**options)
        self.s.draw('finish.frag','ofield',dict(source=src),
                    dict(exposure=1.,amount=.287,vignette=.339,fringe=.00137,clock=f,bleach=0.))
        return self.s.pixels('ofield')

def lookdev(args,views,Build=Ocean):
    folder=new(SCRATCH/args.folder if '/' not in args.folder else args.folder)
    s=Studio(*size(args.width))
    lab=Build(s,kind=args.kind,sector=args.sector,model=args.model)
    tests=views[args.look]
    pairs=[]
    for f in args.frames:
        for k,opts in enumerate(tests):
            pairs.append((str(f)+'/'+str(k),lab.frame(f,**opts)))
    board(folder/'board.jpg',pairs,args.small,args.cols or len(tests))
    if args.motion:
        with writer(folder/'motion.mp4',(s.size[0]*len(tests),s.size[1])) as put:
            for f in range(args.start,args.end):
                put(np.hstack([lab.frame(f,**opts) for opts in tests]))

def commands():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder')
    p.add_argument('look')
    p.add_argument('frames',nargs='+',type=int)
    p.add_argument('--kind',type=int,default=0)
    p.add_argument('--model',type=int,default=7)
    p.add_argument('--motion',action='store_true')
    p.add_argument('--sector',type=int,default=1)
    p.add_argument('--start',type=int,default=156)
    p.add_argument('--end',type=int,default=280)
    p.add_argument('--width',type=int,default=960)
    p.add_argument('--small',type=int,default=416)
    p.add_argument('--cols',type=int)
    return p.parse_args()

if __name__=='__main__':
    lookdev(commands(),dict(worlds=[dict(sector=i) for i in (0,1)],full=[{}],
                             models=[dict(model=i) for i in (3,5,6,7)],
                             views=[dict(kind=i) for i in (0,1,2,3)],
                             split=[dict(debug=i) for i in (1,2,4,7,0)]))
