"""Optical bench for the cut, delayed interior and projected stellar field."""
from atelier import *
from orrery import parameters

DUSKS=('v166/keys/forge.png','v166/keys/antipodes.png')
BASIC=dict(sector=0,kind=0,debug=0,bend=3,curl=1.,weight=1.)

def rift(f,kind=0):
    # Global editorial clock. The first glimmer must arrive before the cheek catches.
    s=lambda x,y:S(x,y,f)
    slow=f-174
    aSize=.007+.011*s(175,184)+.075*s(182,207)+.157*s(198,246)
    bSize=.002*s(200,203)+.039*s(204,227)+.223*s(217,263)
    angle=lin(f,[(175,.201),(178,.311),(182,.408),(186,.493),(192,.573),(205,.687),(231,.751),(268,.89)])
    y=lin(f,[(175,.57),(176,.511),(177,.456),(178,.401),(180,.383),(182,.358),(188,.292),(192,.299),
             (205,.384),(230,.417),(260,.451)])
    reach=lin(f,[(175,-1.),(175.88,.214),(176,.44),(177,.538),(178,.592),(179,.719),(180,.806),(181,.875),(182,.941),(183,1.14)])
    first=-1.27+.508*s(183,215)+.047*s(226,259)
    power=s(174,181)*.33+s(181,222)*.67
    time=.0027*slow+.0052*max(-35,slow)-.00227*max(14,slow)
    sheet=parameters(f,kind)
    sheet.update(clockStars=time,shutter=.24+.73*s(130,177)-.133*s(192,232),
                 trailGain=1.22+.42*s(145,177)-.21*s(207,251),
                 pole=(.72-.027*s(174,191)-.068*s(185,260),.855-.116*s(180,204)-.022*s(204,252)))
    return dict(sheet,slashTime=f,aRadius=aSize,bRadius=bSize,reach=reach,riftLift=.087*s(181,229),
        slope=angle,centerY=y,leftEnd=first,rightEnd=1.33-.202*s(180,230),
        distantLeft=.222-.285*s(199,217)-.438*s(206,241)-.238*s(238,264),
        distantRight=.223+.253*s(199,218)+.645*s(208,248),
        shiftB=.018*s(199,214)+.023*s(207,226)-.058*s(234,269),
        nick=s(252,269),peel=s(180,209),peakX=.612,
        nightStrength=1.-.278*s(203,245),lip=power,gainDusk=(.295+.518*s(204,228)+.769*s(232,272))*s(198,202))

class Lab:
    def __init__(self,s,**options):
        self.s=s
        self.opts=dict(BASIC,**options)
    def config(self,f,**options):
        c=dict(self.opts,**options)
        return dict(rift(f,c['kind']),**c)
    def paint(self,f,**options):
        c=self.config(f,**options)
        return self.s.draw(shader('abyss.frag'),'ofield',dict(furnace=DUSKS[c['sector']]),c,'f2')
    def frame(self,f,**options):
        self.paint(f,**options)
        return self.s.pixels('ofield')

def testbeds(view):
    if view=='optics':
        return [dict(bend=i) for i in range(5)]
    if view=='heat':
        return [dict(sector=0,bend=3),dict(sector=1,bend=3)]
    if view=='shells':
        return [dict(kind=i,debug=1) for i in (0,1,2,3)]
    if view=='teaching':
        return [dict(debug=i) for i in (1,2,3,4)]
    return [dict(bend=4)]

def plate(args):
    target=Path(args.folder)
    folder=new(SCRATCH/target.name if target.parent==Path('.') else target)
    w=args.width
    s=Studio(*size(w))
    lab=Lab(s)
    looks=testbeds(args.variant)
    def shot(f,k):
        cfg=dict(looks[k])
        if args.bend is not None:cfg.update(bend=args.bend)
        return lab.frame(f,**cfg)
    test=[]
    for f in args.frames:
        for k in range(len(looks)):test.append(('%s:%s'%(f,k),shot(f,k)))
    board(folder/'board.jpg',test,args.small,args.cols or len(looks))
    if args.motion:
        with writer(folder/'motion.mp4',(w*len(looks),s.size[1])) as put:
            for f in range(args.start,args.end):put(np.hstack([shot(f,k) for k in range(len(looks))]))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder')
    p.add_argument('variant')
    p.add_argument('frames',nargs='+',type=int)
    p.add_argument('--bend',type=int)
    p.add_argument('--motion',action='store_true')
    p.add_argument('--start',type=int,default=162)
    p.add_argument('--end',type=int,default=271)
    p.add_argument('--width',type=int,default=832)
    p.add_argument('--small',type=int,default=416)
    p.add_argument('--cols',type=int)
    plate(p.parse_args())
