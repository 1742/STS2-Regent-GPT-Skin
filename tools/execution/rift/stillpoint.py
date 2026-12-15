"""Retain the contraction directly ahead of the long reach.
Base exposition 1/24s. The black trace locks to the drawn crystal at every projection."""
from variations import *

RETURN={
 175.379:('s',12,(.475,.672,1.149,-.065)),
 176:('s',14,(.475,.662,1.13,-.052)),
 177:('s',16,(.479,.659,1.109,-.032)),
 178:('s',18,(.493,.647,1.087,-.02)),
 179:('l',10,(.477,.657,1.069,-.001)),
 180:('l',12,(.482,.664,1.047,.004)),
 181:('l',16,(.468,.644,1.022,-.029))}
CHAIN['return']=RETURN
CHAIN['arrest']=RETURN|{179:('v',2,(.471,.65,1.07,-.01)),180:('v',6,(.45,.667,1.05,.008)),181:('v',10,(.453,.635,1.027,.002))}
CHAIN['tack']=RETURN|{179:CHAIN['arrest'][179],180:('l',12,(.481,.658,1.058,.008))}
CHAIN['unwind']=RETURN|{180:CHAIN['arrest'][180]}
class Stillpoint(Flywheel):
    assembly='return'
    retain=True
    def breakdown(self,name,n,cam):
        act=super().breakdown(name,n,cam)
        if not self.retain or (name,n) not in (('l',10),('v',2)):return act
        line=LEVER[n] if name=='l' else VIREO[n]
        p,q,d,r,w=line[:5]
        b=self.gem.render(out(cam,p),out(cam,q),depth=d,roll=r,width=w,
                        furniture=(1.89,1.683,1.07))
        return self.s.draw(shader('balance.frag'),'weight',dict(cel=act,blade=b),
              dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],takeNumber=n),'f2')

if __name__=='__main__':
    studycut('v231/arms',['baseline','arrest','return','unwind'],960,Rig=Stillpoint)
