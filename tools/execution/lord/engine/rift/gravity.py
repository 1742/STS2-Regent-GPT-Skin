"""Time curves for the red horizon. The night and the other sky run continuously."""
from lens_bench import *

def layers(f,kind=0,**opt):
    look=rift(f,kind)
    s=lambda a,b:S(a,b,f)
    # A takes the night first. B is initially a distant sliver, overtaking the right
    # lower rim before the upper one. Left point still black later.
    wide=s(187,244)
    hot=s(199,230)
    core=s(222,259)
    look.update(
        aRadius=.004+.008*s(175,183)+.079*s(183,207)+.077*s(203,231)+.083*s(216,245),
        bRadius=.004*s(199,203)+.056*s(203,230)+.14*s(213,249)+.151*s(239,267),
        distantLeft=.221-.428*s(199,216)-.354*s(212,242)-.168*s(239,266),
        distantRight=.223+.342*s(199,215)+.735*s(203,243),
        leftEnd=-1.39+.529*s(186,206)+.121*s(224,252),
        shiftB=.025*s(196,205)+.032*s(204,227)-.07*s(232,263),
        nightStrength=1.+.124*s(153,182)-.235*s(207,255),
        reachL=-.5, reachR=look['reach'],
        widening=wide,distortion=.075*s(175,182)+.543*s(179,202)+.36*s(192,233),
        heatIn=hot,core=core,pulse=0.,unseal=s(251,272),exposure=.0,
        pole=(.698-.055*wide,.88-.165*s(182,203)-.024*wide),
        model=3,sheetKind=1 if kind==3 else kind,debug=0,
        sector=1,curl=1.,gainDusk=(.327+.482*hot+.418*core+.48*s(246,273))*s(198,201))
    return dict(look,**opt)

class Sky(Lab):
    def __init__(self,s,**opts):
        self.s=s
        self.opts=opts
    def config(self,f,**options):
        return layers(f,**dict(self.opts,**options))
    def paint(self,f,**options):
        c=self.config(f,**options)
        return self.s.draw(shader('physics.frag'),'ofield',dict(furnace=DUSKS[c['sector']]),c,'f2')

def independent(args):
    folder=new(SCRATCH/args.folder if '/' not in args.folder else args.folder)
    s=Studio(*size(args.width))
    lab=Sky(s,sector=args.sector,kind=args.kind)
    if args.look=='bending':
        shows=[dict(model=k) for k in args.models]
    elif args.look=='cross':
        shows=[dict(model=args.models[-1],kind=k) for k in range(4)]
    elif args.look=='worlds':
        shows=[dict(model=args.models[-1],sector=k) for k in range(len(DUSKS))]
    elif args.look=='dark':
        shows=[dict(model=args.models[-1],debug=k) for k in (1,2,4,0)]
    else:shows=[dict(model=args.models[-1])]
    pairs=[]
    for f in args.frames:
        for k,spec in enumerate(shows):
            name=str(f)+'/'+str(spec['model'] if args.look=='bending' else k)
            pairs.append((name,lab.frame(f,**spec)))
    board(folder/'board.jpg',pairs,args.small,args.cols or len(shows))
    if args.motion:
        with writer(folder/'motion.mp4',(s.size[0]*len(shows),s.size[1])) as put:
            for f in range(args.start,args.end):put(np.hstack([lab.frame(f,**spec) for spec in shows]))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder')
    p.add_argument('look')
    p.add_argument('frames',nargs='+',type=int)
    p.add_argument('--kind',type=int,default=0)
    p.add_argument('--models',nargs='+',type=int,default=[0,1,3,5,7])
    p.add_argument('--motion',action='store_true')
    p.add_argument('--sector',type=int,default=1)
    p.add_argument('--start',type=int,default=162)
    p.add_argument('--end',type=int,default=271)
    p.add_argument('--width',type=int,default=928)
    p.add_argument('--small',type=int,default=416)
    p.add_argument('--cols',type=int)
    independent(p.parse_args())
