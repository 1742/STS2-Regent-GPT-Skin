"""The return of light. Compare the curtain, the dangerous reflection and the cross-raking flash."""
from rapids import *
class Flare(Far):
    def cloud(self,cfg,actor=None,wet=True):
        s=self.s
        src=super().cloud(cfg,actor,False)
        f=cfg['realFrame']
        if cfg['debug']!=0:return src
        if f>=229:
            src=s.draw(shader("flare.frag"),"caustic",dict(background=src),cfg,'f2')
        if wet and cfg['horizon']<1.04:
            cfg['reflectFigure']=.847 if actor is not None else 0.
            src=s.draw(shader('reservoir.frag'),'alive',dict(sky=src,actress=actor or self.empty),cfg,'f2')
        return src

def warm(f,route=2):
    s=lambda a,b:S(a,b,f)
    return dict(route=route,atmosphere=.316*s(228,247)+.676*s(239,269),
         intake=s(265,274)*(1.-s(274,277)),returning=s(272,277),
         touch=s(274,277)*(1.-s(277,281)),
         leak=s(252,266),chamber=s(252,276),
         spire=s(274,278)*(1.-.21*s(280,288)),burst=s(275,281)*(1.-.755*s(282,290)),
         tail=s(280,289),wind=.797+.389*s(251,270),
         shock=s(276,279)*(1.-s(289,294)),ringT=.067*(f-276))

class Cataract(Rapids):
    fieldClass=Flare
    model=11
    scaleTest=4
    release=2
    def relight(self,f):
        cfg=super().relight(f)
        if f>=229:cfg.update(warm(f,self.release))
        return cfg

if __name__=='__main__':
    from rushes import rush
    rush(Cataract,'v185/light',[(name,dict(release=i+1)) for i,name in enumerate(['curtain','echo','shear'])],
         243,294,[258,270,274,275,276,277,281,287,293],width=928,small=388)
