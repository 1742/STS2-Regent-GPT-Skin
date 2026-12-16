"""v310. Independent sky projection, local refraction and the v309 dolly."""
import os
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v310')
from recede import *

PROJECTION=('phaseTilt','sheetTilt','sheetDepth','sheetKind','distanceScale','pole')

class FixedSky(Sail.fieldClass):
    def refine(self,frame,cfg):pass

    def cloud(self,cfg,actor=None,wet=True):
        # Last common point before the star, flare and water passes. realFrame
        # advances nonlinearly inside the bridge, so use the actual edit clock.
        frame=self.frame
        if frame>94:
            cfg=cfg.copy()
            for k,v in self.anchor.items():
                if frame>=106 or k=='sheetKind':
                    cfg[k]=v
                else:
                    u=S(94,106,frame)
                    if k=='pole':cfg[k]=tuple((1-u)*x+u*y for x,y in zip(cfg[k],v))
                    else:cfg[k]=(1-u)*cfg[k]+u*v
            self.refine(frame,cfg)
        self.log[frame]={k:cfg[k] for k in PROJECTION+('clockStars','horizon','slope','aRadius','realFrame')}
        return super().cloud(cfg,actor,wet)

class Fixed(Sail):
    fieldClass=FixedSky
    def __init__(self,width):
        super().__init__(width)
        cfg=self.ocean.config(268,**self.passage(268,{}))
        self.ocean.anchor={k:cfg[k] for k in PROJECTION}
        self.ocean.log={}

    def entry(self,n,rgba):
        self.ocean.frame=n+10
        return super().entry(n,rgba)

    def bridge(self,j):
        self.ocean.frame=j+130
        return super().bridge(j)

    def frameAt(self,f,raw=False):
        self.ocean.frame=f-98
        return super().frameAt(f,raw)

    def audit(self,name):
        log=self.ocean.log
        (O/(name+'.json')).write_text(json.dumps(log,indent=1),'utf8')
        for n in range(106,196):
            assert all(log[n][k]==v for k,v in self.ocean.anchor.items()),n
            assert log[n]['clockStars']>log[n-1]['clockStars'],n

class LocalSky(FixedSky):
    def refine(self,frame,cfg):
        # The old clock caught up to a missing insert in 21 exposures. Advance
        # on the edit clock instead, independently of the accelerated opening.
        if frame>=110:cfg['clockStars']=(frame-110)*.006

class Local(Fixed):
    fieldClass=LocalSky
    def profile(self,code):
        code=super().profile(code)
        # Use the gap distance on each side. Conserve a clear view of the
        # orbit centre even at maximum expansion. No warping of the final RGB.
        for old,new in [
            ('vec2 dv=curvature(m);','''float locality=1.-S(.054,.212,max(0.,m.dark));
    float poleRadius=length((uv-pole)*ASP);
    vec2 dv=curvature(m)*locality*S(.059,.149,poleRadius);'''),
            ('float bank=.32-.26*u;', 'float bank=.06;'),
            ('float scale=.76-.18*S(204.,244.,n)+.14*S(257.,290.,n);',
             'float scale=.58+.061*(1.-S(182.,257.,n))+.14*S(257.,290.,n);')]:
            assert code.count(old)==1,old
            code=code.replace(old,new)
        return code

def trial(cls,name):
    g=cls(960)
    try:
        with writer(O/(name+'.mp4'),g.s.size,crf=15) as put:
            for n,a in g.flow(84,195):put(a)
        g.audit(name)
    finally:g.close()

if __name__=='__main__':
    if 'local' in sys.argv:trial(Local,'local')
    else:trial(Fixed,'locked-sky')
