"""Sleeve and face departments share registration only. Drawings are exposed on twos or threes."""
from woodtype import *
import eyeline as portrait

# At 1024 by 576, vertical extent and shadow break of the silver lock in the cutout.
LOCK=[
 (27,-94,-26,-41,.33),(30,-81,-18,-29,.34),(33,-66,-9,-23,.34),
 (36,-48,2,-9,.31),(38,-37,15,1,.29),(39,-31,29,10,.27),
 (42,-21,47,12,.16),(45,-17,59,8,.07),(48,-14,67,4,-.032),
 (51,-14,71,3,-.23),(54,-16,76,3,-.32),(57,-24,72,5,-.52),
 (60,-36,60,-1,-.649),(63,-47,43,-10,-.706),(66,-65,26,-18,-.717),
 (69,-92,7,-29,-.623),(72,-111,-11,-41,-.58),(75,-118,-26,-59,-.571),
 (78,-121,-35,-66,-.51)]
HEAD=[*range(0,37,3),38,*range(39,96,3)]
CAPE=[*range(0,53,2),*range(53,65,2)]
assert len(HEAD)==len(CAPE)==33
def passage(k):
    return tuple(lin(k,[(row[0],row[j]) for row in LOCK]) for j in (1,2,3,4))

class Air:
    def __init__(self,s,r,refine=.0,mag=1.009):
        self.s=s
        self.r=r
        self.refine=refine
        self.cam=dict(center=(.5,.5),scale=mag)
        self.pose=self.gate('halcyon',0,'rest')
    def gate(self,shot,n,place):
        return matte(self.s,self.r.sample(self.s,shot,n,self.refine),target=place,**self.cam)
    def mix(self,idx,late=0,strength=1.,tape=.93,opening=1.,mode='wisp'):
        s=self.s
        n=HEAD[idx] if mode=='wisp' else idx
        v=CAPE[(idx-late)%len(CAPE)]
        face=self.gate(mode,n,'wind')
        cloth=self.gate('draft',v,'cover')
        return s.draw(shader('cloak.frag'),'sleeve',dict(body=face,fabric=cloth,pose=self.pose),
                      dict(lock=passage(n),coat=strength,aperture=opening,mag=self.cam['scale'],tape=tape),'f2')
    def picture(self,i,phase=.0,raw=False,**kw):
        pose=self.mix(i,**kw)
        return paint(self.s,pose,self.cam,i,phase,grade=0. if raw else 1.)
    def silhouette(self,i,phase=.0,raw=False,**kw):
        plate=self.picture(i,phase,raw,**kw)
        self.s.draw(shader('pastel.frag'),'sampled',dict(figure=plate),dict(dim=0. if raw else 1.))
        return self.s.pixels('sampled')
def screen():
    out=new('v214/zephyr')
    s=studio(size(1024))
    with Library() as r:
        aa=Air(s,r)
        plain=[aa.silhouette(i,raw=True) for i in range(33)]
        wind=[aa.silhouette(i,i/33.,late=0) for i in range(33)]
        late=[aa.silhouette(i,i/33.,late=4) for i in range(33)]
        with writer(out/'tailor.mp4',size(1024)) as emit:
            for a in [plain,wind,late]:
                for frame in a:emit(frame);emit(frame)
        with writer(out/'a-b.mp4',(1536,432)) as emit:
            for i in range(66*6):
                emit(np.hstack([fit(wind[(i//2)%33],size(768)),fit(late[(i//3)%33],size(768))]))
    board(out/'detail.jpg',[(i,a) for i,a in enumerate(wind)],253,6)
if __name__=='__main__':screen()
