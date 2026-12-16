"""Cut paper and copper type. All frames are individual exposures at 24 fps."""
from cinema import Studio,ROOT,HERE,SRC,WORK,read,writer,board,still,np,cv,ffrun
from pathlib import Path
import argparse,re,csv
from contextlib import ExitStack
from plateset import Rushes

def shape(path):
    data=re.findall(r'[MLQZ]|-?\d+\.?\d*',path)
    out=[]
    def point():
        return np.array([float(data.pop(0)),float(data.pop(0))])
    while data:
        op=data.pop(0)
        if op in 'ML':out.append(point())
        elif op=='Q':
            a,b,c=out[-1],point(),point()
            out.extend([(1.-x)**2*a+2*x*(1-x)*b+x*x*c for x in np.arange(1,13)/12.])
        elif op=='Z':break
        else:raise ValueError(op)
    return np.rint((np.asarray(out)+(14,61))*8).astype(np.int32)

def facsimile():
    """Neutral local proxy. The actual subject is sampled via a separate UV plate."""
    code=(HERE.parent/'rock-beetle.mjs').read_text('utf-8')
    path=re.search(r"outline='([^']+)'",code)[1]
    alpha=np.zeros((1024,1024),np.uint8)
    cv.fillPoly(alpha,[shape(path)],255,lineType=cv.LINE_AA)
    value=np.full_like(alpha,43)
    def panel(points,v):
        cv.fillPoly(value,[shape(points)],v,lineType=cv.LINE_AA)
    panel('M39 -20 L49 -39 L67 -42 L84 -31 L92 -28 L73 -13 L63 -8 L43 -15 Z',164)
    panel('M46 -28 L53 -39 L67 -41 L83 -30 L66 -24 L62 -30 L53 -27 Z',229)
    panel('M67 -14 L92 -27 L86 -20 L89 -18 L68 -10 Z',101)
    panel('M10 0 L24 -22 L39 -21 L25 -14 L20 -3 Z',142)
    panel('M53 20 L78 5 L92 -4 L83 9 L64 18 Z',117)
    panel('M25 -21 L24 0 L13 7 L20 0 Z',232)
    for n in range(6):
        x=46+n*3
        panel(f'M{x} -19 L{x+2} -19 L{x+5} -14 L{x+4} -14 Z',55)
    for radius,v in [(52,243),(31,19),(12,237)]:
        cv.circle(value,(255,643),radius,v,-1,cv.LINE_AA)
    subject=np.dstack((value,value,value,alpha))
    return cv.resize(subject,(512,512),interpolation=cv.INTER_AREA)

DESIGNS=dict(eye='v014/prints/still.png',start='v013/prints/downbeat.png',wrist='v014/prints/fall.png',
          point='v013/prints/breach.png',tide='v014/prints/billow.png',rip='v015/prints/riven.png',
          hush='v015/prints/soundless.png')
# Each editor's list selects and orders drawings, with pauses built into the poses.
PROOFS={
    1:list(range(50)),
    2:[0,1,2,3,4,5,6,7,8,9,10,11,12,12,13,13,14,15,16,17,18,19,20,21,22,23,24,25,
       26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49],
}
WRIST=[0,0,1,4,6,8,10,16]
def incision(variant,f):
    """Changes of both exposure and lens within the eight gesture frames."""
    if variant<17:return 'incise',WRIST[f-4]
    if variant==18 and f in (8,9):return 'incise',4+2*(f-8)
    return 'staccato',[0,1,4,6,8,10,16,21][f-4]
APPROACH={
    3:[0,1,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36],
    4:[0,1,2,4,6,10,14,18,22,26,30,32,34,36],
    5:[0,1,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,35,37],
    6:[0,1,2,3,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,35],
}
def advance(edition):
    return 'transfer' if edition>=5 else 'turnprint'
APPROACH[7]=APPROACH[6]
APPROACH[8]=APPROACH[6]
APPROACH[9]=APPROACH[6]
APPROACH[10]=APPROACH[6]
APPROACH[11]=APPROACH[6]
APPROACH[12]=APPROACH[6]
for no in range(13,27):
    APPROACH[no]=APPROACH[6]
DECREE=[0,2,6,9,10,12,14,17,21]
def edict_frame(variant,t):
    if variant>=13:return [0,2,4,6,10,12,14,17,21][t]
    return DECREE[t]
for variant,frames in APPROACH.items():
    PROOFS[variant]=PROOFS[2][:41]+list(range(39,39+len(frames)))

def drawing(f):
    if f<4:return 'eye'
    if f<8:return 'start'
    if f<12:return 'wrist'
    if f<16:return 'point'
    if f<22:return 'tide'
    if f<31:return 'mirror'
    if f<39:return 'rip'
    return 'hush'

class Inks:
    def __init__(self,s,variant=1,refine=0.):
        self.s=s
        self.proxy=facsimile()
        self.target=s.tex(self.proxy)
        self.variant=variant
        self.rush=Rushes(s,refine)
        self.paper=PROOFS[variant]
        self.art=dict(D=DESIGNS['eye'],F=DESIGNS['start'],G=DESIGNS['wrist'],
                  L=DESIGNS['point'],B=DESIGNS['tide'],R=DESIGNS['rip'],H=DESIGNS['hush'])
        if variant>=9:
            self.art.update(cityPlate='v055/prints/armillary.png')
        if variant>=14:
            self.art.update(fissure='v058/prints/pierce.png')
    def frame(self,k,mode=0):
        f=self.paper[k]
        work=dict(self.art)
        u=0
        if self.variant>=3 and (f>=39 or 4<=f<12):
            action,n=incision(self.variant,f) if f<12 else (advance(self.variant),APPROACH[self.variant][f-39])
            tex,_=self.rush.seek(action,n)
            work.update(moving=tex['cleanTex'])
            u=n
        if self.variant>=9 and 24<=k<=32:
            u=edict_frame(self.variant,k-24)
            tex,_=self.rush.seek('edict',u)
            work.update(moving=tex['cleanTex'])
        self.s.draw('ink.frag','press',dict(subject=self.target,**work),
                    dict(f=float(f),take=float(self.variant),index=float(k),mode=mode,cel=float(u)))
        return self.s.pixels('press',4 if mode==1 else 3)

def proof(a):
    out=Path(a.dest)
    out.mkdir(parents=True,exist_ok=False)
    s=Studio(a.width,a.width*9//16)
    run=Inks(s,a.variant,a.refine)
    still(out/'subject.png',run.proxy)
    stills=[]
    with ExitStack() as stack:
        log=stack.enter_context((out/'cut.csv').open('w',encoding='utf-8',newline=''))
        w=csv.writer(log)
        w.writerow(['frame','drawing','exposure'])
        if not a.stills:
            emit=stack.enter_context(writer(out/'show.mp4',s.size,crf=10))
        for k,f in enumerate(run.paper):
            frame=run.frame(k)
            w.writerow([k,drawing(f),f])
            if not a.stills:emit(frame)
            stills.append((k,cv.resize(frame,(360,203),interpolation=cv.INTER_AREA)))
            if a.plates and 12<=f<=39:
                still(out/'flat'/f'{k:02}.png',run.frame(k,mode=2))
                still(out/'map'/f'{k:02}.png',run.frame(k,mode=1))
            still(out/'frames'/f'{k:02}.png',frame)
    board(out/'all.jpg',stills,245,6)
    if not a.stills:
        ffrun('-i',out/'show.mp4','-vf','setpts=4*PTS','-r','24','-c:v','libx264','-crf','11',out/'slow.mp4')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest')
    p.add_argument('--variant',type=int,default=1)
    p.add_argument('--width',type=int,default=960)
    p.add_argument('--refine',type=float,default=0.)
    p.add_argument('--plates',action='store_true')
    p.add_argument('--stills',action='store_true')
    proof(p.parse_args())
