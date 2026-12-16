"""v309. A single sustained pull from the last glint to the wide skyline."""
import os
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v309')
from continuum import *

def travel(f,first=117,last=170,ramp=5):
    # Integrate a constant velocity with short ease-in and ease-out shoulders.
    t=min(max(f-first,0),last-first)
    d=last-first
    if t<ramp:return .5*t*t/ramp/(d-ramp)
    if d-t<ramp:return 1.-.5*(d-t)**2/ramp/(d-ramp)
    return (t-.5*ramp)/(d-ramp)

class Sail(River):
    ratio=.40
    @classmethod
    def pose(cls,f):
        t=travel(f)
        z=(1-cls.ratio)*(1-.711*t)+cls.ratio*.289**t
        # The chest turns within the source gate as she lowers her arm.
        # Ease the framing from the shoulder to the spine rather than chasing the hair.
        shift=S(131,141,f)
        x=.436-.075*t+.064*z*(1-shift)
        y=.5-.111*t
        return x,y,z,.026*travel(f,136,170)

    @classmethod
    def camera(cls,j):
        return arcCam(*cls.pose(130+j),False)

    @staticmethod
    def water(f):
        return 1.046-.360*travel(f,119,170,5)

    def entry_horizon(self,n):
        f=n+10
        if f<=119:return super().entry_horizon(n)
        if f>=126:return self.water(f)
        return glide(f,[(i,super(Sail,self).entry_horizon(i-10)) for i in (118,119,122)]
                     +[(i,self.water(i)) for i in (126,127)])[0]

    def entry(self,n,rgba):
        if n+10>117:
            x,y,z,_=self.pose(n+10)
            h,w=rgba.shape[:2]
            m=np.float32([[z,0,w*(x-.5*z)],[0,z,h*(y-.5*z)]])
            p=rgba.astype(np.float32)
            p[:,:,:3]*=p[:,:,3:]/255.
            p=cv.warpAffine(p,m,(w,h))
            p[:,:,:3]*=255./np.maximum(p[:,:,3:],1.)
            rgba=cv.convertScaleAbs(p)
        return super().entry(n,rgba)

    def sky(self,j):
        cfg=super().sky(j)
        cfg['horizon']=self.water(130+j)
        return cfg

    def passage(self,f,opts):
        cfg=super().passage(f,opts)
        if 249<=f<268:cfg['horizon']=self.water(f-98)
        return cfg

    def after(self,f):
        if 249<=f<268:
            self.lens0=cam=self.camera(f-228)
            if f<=266:return self.rig('fathom',f-214,cam)
            from north import future
            return self.rig(*future(self.cue,f),cam)
        return super().after(f)

    @classmethod
    def verify(cls):
        poses=np.array([cls.pose(n) for n in range(117,171)])
        assert np.allclose(poses[0],[.5,.5,1.,0.])
        assert np.allclose(poses[-1],glide(268,DOLLY)[:4])
        assert np.all(np.diff(poses[:,2])<0)
        assert np.abs(np.diff(poses,axis=0)).max(axis=0).max()<.024
        assert np.isclose(cls.water(170),.686)

def proof():
    g=Sail(768)
    try:
        frames=[]
        for r in [0.,1.]:
            Sail.ratio=r
            frames.append([cv.resize(a,(512,288)) for i,a in g.flow(115,175)])
        with writer(O/'travel.mp4',(1024,288)) as put:
            for x,y in zip(*frames):put(np.hstack([x,y]))
        board(R/'motion.jpg',[(n,frames[k][n-115]) for n in (120,130,136,141,146,151,156,162,170) for k in (0,1)],448,2)
    finally:
        g.close()

if __name__=='__main__':
    Sail.verify()
    proof()
