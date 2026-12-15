"""Bring the hilt round through the fastest seven changes of angle. Measured in the raw gate."""
from moor import *
# Original cel center, final tip, optical depth, roll, transverse scale, center of the palm,
# dress lengths for the grip, its radius and the width of the guard.
TURN={
   22:((729,247),(716,-29),1.10,-.052,1.32,(730,302),(1.68,1.68,1.11)),
   24:((774,265),(834,7),1.124,-.113,1.358,(759,324),(1.83,1.78,1.105)),
   26:((815,294),(991,43),1.147,-.024,1.328,(1*765,358),(1.842,1.68,1.05))}
TAIL={
    2:((797,322),(1031,204),1.21,.17,1.28,(744,348),(1.782,1.60,1.09)),
    4:((780,334),(1058,317),1.108,.124,1.394,(713,336),(1.98,1.6,1.113)),
    6:((727,306),(1014,399),1.062,-.142,1.396,(672,288),(1.743,1.58,1.032)),
    8:((712,302),(974,437),1.054,-.314,1.386,(666,285),(1.72,1.59,1.046)),
    11:((711,301),(967,442),1.07,-.322,1.34,(652,275),(1.708,1.52,1.054)),
    13:((697,289),(947,448),1.08,-.24,1.29,(648,272),(1.664,1.45,1.063))}

class Vault(Moor):
    def redraw(self,n,act,cam,line,reverse):
        p,q,d,r,w,h,furniture=line
        axis=np.subtract(q,p)
        axis=axis/np.linalg.norm(axis)
        b=self.gem.render(out(cam,p),out(cam,q),depth=d,roll=r,width=w,furniture=furniture)
        self.prop=tr(cam,p),tr(cam,q)
        return self.s.draw(shader('fist.frag'),'vault',dict(cel=act,blade=b),
                  dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],pivot=p,
                       axis=tuple(axis),hand=h,n=n,back=int(reverse)),'f2')
    def rig(self,name,n,cam):
        if name=='solstice' and n in TURN:
            self.cel=(name,n,cam)
            self.lens0=cam
            return self.redraw(n,Stage.rig(self,name,n,cam),cam,TURN[n],True)
        return super().rig(name,n,cam)
    def arcBlade(self,act,cam,n,*args):
        self.lens0=cam
        self.cel=('tidal',n,cam)
        return self.redraw(n,act,cam,TAIL[n],False)
    def tracked(self):
        if getattr(self,'prop',None) is not None:return self.prop
        return super().tracked()
    def horizon(self,f):
        self.prop=None
        return super().horizon(f)
    def subject(self,f):
        self.prop=None
        return super().subject(f)

if __name__=='__main__':
    render(flags(),Vault)
