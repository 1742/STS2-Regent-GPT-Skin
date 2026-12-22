"""Match the glimmer as the dark slot is about to open. The same 23 frames of acting."""
from mist import *
from cornea import LOOK

class Ember(Plume):
    drops=2
    spatter=1.087
    style=2
    def shade(self,f,act,bg,cfg):
        src=super().shade(f,act,bg,cfg)
        if self.style==0 or f<206 or f>=248:return src
        approved=self.empty
        tilt=0.
        iris=(.5,.5)
        cam=self.lens0
        if f<229:
            k=ORDER[f].source
            x,y,t=LOOK[min(len(LOOK)-1,k//2)]
            iris=tr(cam,(x,y))
            tilt=math.radians(t)
            approved=self.s.update('approved',self.negative(f))
        return self.s.draw(shader('incandescent.frag'),'sparkle',dict(image=src,actress=act,approved=approved),
                  dict(key0=cfg['epicenter'],at=f,iris=iris,tilt=tilt,mag=cam['scale'],roll=cam['roll'],style=self.style),'f2')
if __name__=='__main__':
    r=Ember(size(1312),.88)
    pairs=[]
    try:
        p=new('v199/iris')
        with writer(p/'glint.mp4',r.s.size) as to:
            for f in range(203,249):
                if f in (209,213,217,223,228,229,234):
                    pairs.append((str(f)+'/master',r.negative(f)))
                    for i in (0,1):
                        r.style=i
                        pairs.append((str(f)+'/'+str(i),r.frameAt(f)))
                r.style=2
                img=r.frameAt(f)
                if f in (209,213,217,223,228,229,234):pairs.append((str(f)+'/2',img))
                to(img)
        board(p/'strip.jpg',pairs,341,4)
    finally:r.close()
