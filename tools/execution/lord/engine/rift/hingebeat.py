"""Hand-to-hand match cut and staggered contacts, locked to the first upward beam on her face."""
from firstcut import *
CUEPACK={
    'snap':(0,[]),
    'cusp':(2,[]),
    'linger':(1,[174.414,175.38,179.46]),
    'follow':(2,[174.382,175.379]),
    'hesitate':(0,[173.52,174.38,176.46,179.46]),
    'wind':(1,[173.47,174.46]),
}
ALTPOSE={
    173:(7,(670,99),(.653,.331,1.315,.023)),
    174:(9,(665,145),(.646,.394,1.231,.002)),
    175:(11,(665,179),(.642,.457,1.159,-.055)),
    176:(13,(667,203),(.643,.479,1.125,-.052)),
    179:(20,(647,251),(.664,.574,1.067,-.019))}
REST=[1,2,4,6,7,8,9,10,10,11,11,12,12,13,14,14]
EASE=[(190,.372,.581,.687,-.012),(194,.337,.541,.512,.008),
      (198,.303,.525,.389,.014),(203,.308,.543,.315,.019),(205,.314,.548,.303,.019)]

def times(method):
    count,linger=CUEPACK[method]
    start=170+count
    chain=sorted([*range(170,190),*linger])
    n=16-count-len(linger)
    steps=[190+j*15./(n-1) for j in range(n)]
    frames=dict(enumerate(chain+steps,start))
    assert max(frames)==205
    return frames

def forecast(a,offset,slope,x):
    g,p=a
    y=g[1]+(p[1]-g[1])*(x-g[0])/(p[0]-g[0])
    return y+slope*(x-.5)

class Ease(Cut):
    beat='linger'
    spark=1
    v=False
    def shot(self,f,raw=False):
        if f<170 or f>=206:return super().frameAt(f,raw)
        clock=times(self.beat)
        if f not in clock:return self.negative(f,raw)
        self.kerf=None
        return self.scene(clock[f],raw)
    frameAt=shot
    def horizon(self,f):
        self.prop=None
        self.kerf=None
        if f>=190.:
            g=round(f-190)
            # Duplicated cels are removed only here, not from the acceleration.
            cam=lens(f,EASE)
            act=self.rig('fathom',REST[g],cam)
            opt=dict(standard(),front=1.15,halfStroke=-1.,recoil=.015,
                offset=.288+.095*S(190,205,f),gradient=.478+.221*S(190,205,f),
                thick=.034+.081*S(190,205,f))
            return act,self.empty,opt
        if int(f)==f:
            act,b,opt=super().horizon(int(f))
        else:
            m=int(f)
            n,hand,place=ALTPOSE[m]
            cam=arcCam(*place,False)
            cam['center']=tuple(np.array(cam['center'])*2.-np.array(tr(cam,hand)))
            g,p,d,r,w=SWORD[n-1 if n!=20 else 18]
            SWORD[n]=(g,p,d,r,w)
            if n==20:SWORD[n]=((647,251),(553,11),d,r,w)
            if not hasattr(self,'styleGem'):self.styleGem=Gem(self.s,cel=True)
            self.method=2
            gem=self.gem
            self.gem=self.styleGem
            try:act=self.rig('solstice',n,cam)
            finally:self.gem=gem
            opt=standard()
            b=self.empty
            if f>=174:
                opt.update(offset=lin(f,[(174,.3218),(175,.287),(176,.283),(178,.311),(180,.34)]),
                    gradient=lin(f,[(174,.221),(176,.206),(179,.32),(182,.407)]),
                    thick=.005+.008*S(174,182,f),recoil=.009*S(175,182,f),halfStroke=-1.)
        if 174<=f<=182:
            original=opt['front']
            if self.beat!='snap':
                if f==174:
                    opt['gradient']=.243
                    opt['offset']=forecast(self.tracked(),0.,.243,.169)
                if int(f)!=f:
                    x=lin(f,[(174,.169),(175,.36),(176,.462),(177,.52),(179,.579),(180,.66)])
                    if f>179:x=.608
                    opt.update(self.alternate(n,opt['gradient'],x))
            hit=crossing(opt,self.tracked())
            self.kerf=dict(grip=opt['hilt'],hit=tuple(hit),edge=hit[0],axisY=opt['offset'],rise=opt['gradient'])
            self.marks[f]=(original,*hit,*opt['hilt'],*opt['point'],opt['gradient'],opt['offset'])
        elif f<174.:
            pos=tr(self.lens0,{170:(759,117),171:(708,106),172:(689,107),173:(665,99)}[int(f)])
            self.kerf=dict(grip=pos,hit=(.5,.6),edge=-1.,axisY=.35,rise=.21)
        return act,b,opt
    def alternate(self,n,k,x):return dict(offset=forecast(self.tracked(),0.,k,x))
    def shade(self,f,act,bg,cfg):
        lit=super().shade(f,act,bg,cfg)
        if self.beat!='snap' and 170<=f<=182 and self.kerf is not None:
            return self.s.draw(shader('kerf.frag'),'kerf',dict(lit=lit,figure=act),
                  dict(self.kerf,moment=f,pressure=cfg['aRadius'],blink=self.spark),'f2')
        return lit

def timing(folder,beats,width=992,sharp=.706):
    p=new(folder)
    r=Ease(size(width),sharp,3,'horizon')
    pair=[]
    try:
        with ExitStack() as batch:
            outlets=[batch.enter_context(writer(p/(name+'.mp4'),r.s.size)) for name in beats]
            for f in range(155,216):
                for j,m in enumerate(beats):
                    r.beat=m
                    r.spark=1 if m in ('cusp','wind') else 2
                    img=r.frameAt(f)
                    outlets[j](img)
                    if f in (170,171,172,175,177,179,182,185,191,200):
                        pair.append((str(f)+'/'+str(j),img))
        board(p/'strip.jpg',pair,304,len(beats))
        return p
    finally:r.close()
if __name__=='__main__':
    timing('v190/beat',['snap','cusp','linger','follow'])
