"""Spinning long exposures in perspective. Standalone film tests."""
from atelier import *

def parameters(t,kind=0):
    sheets=[
        (.81, 2.13, 1.07, .0),
        (.68, 2.45, .76, 1.23),
        (.598, 2.25, .95, .74),
        (.91, 1.96, .76, 1.29),
    ]
    inc,a,ds,dep=sheets[kind]
    return dict(pole=(.642,.602),clockStars=.0117*t,shutter=.915,trailGain=1.51,
                sheetTilt=inc,phaseTilt=a,distanceScale=ds,sheetDepth=dep,bank=0.,sheetKind=kind if kind<3 else 1)

def field(s,t,kind=0,**cfg):
    return s.draw(shader('circle.frag'),'orbit',{},dict(parameters(t,kind),**cfg))

def trials(w=720,name='sheets',render=False):
    s=Studio(w,w*9//16)
    SCRATCH.mkdir(exist_ok=True,parents=True)
    plates=[]
    for kind in range(4):
        field(s,1.,kind)
        plates.append((kind,s.pixels('orbit').copy()))
    board(SCRATCH/(name+'.jpg'),plates,w,2)
    if render:
        with writer(SCRATCH/(name+'.mp4'),(2*w,2*s.size[1])) as put:
            for f in range(96):
                strips=[]
                for kind in range(4):
                    field(s,f,kind,shutter=.95*S(0,44,f))
                    strips.append(s.pixels('orbit'))
                put(np.vstack((np.hstack(strips[:2]),np.hstack(strips[2:]))))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('label')
    p.add_argument('--width',type=int,default=736)
    p.add_argument('--motion',action='store_true')
    a=p.parse_args()
    trials(a.width,a.label,a.motion)
