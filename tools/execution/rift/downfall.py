"""Three chambers beyond the edge. The horizon rotates after the blade has come to rest."""
from lapel import *
from ocean import DUSKS
ART=DUSKS+('v182/keys/sounding.png','v195/keys/penumbra.png')
def depth(f,case):
    if case==0:return {}
    s=lambda a,b:S(a,b,f)
    rise=s(205,233)
    late=s(234,268)
    hush=s(261,273)
    return dict(realm=case,sector=[1,1,0,2,2,0,2,2,0][case],season=(f-229)/22.,
            beam=.128+.28*late,
            core=.161*rise+.161*late-.139*hush,
            heatIn=.847*s(198,229)+.116*s(229,262),thickness=.66,
            gainDusk=s(198,203)*(.249+.161*rise+.44*late-.07*hush),
            nightStrength=.714+.088*rise-.139*late,
            peakX=.615-.031*s(229,270),shiftB=.017*s(196,208)+.023*s(211,227)-.043*s(232,276),
            horizon=glide(f,DOLLY)[4] if f>=229 else .741)

class Far(Drift):
    def paint(self,f,actor=None,wet=True,**options):
        cfg=self.config(f,**options)
        return self.cloud(cfg,actor,wet)
    def cloud(self,cfg,actor=None,wet=True):
        s=self.s
        src=s.draw(shader('redsky.frag'),'canopy',dict(furnace=ART[cfg['sector']],city=ART[2],vapor=ART[0]),cfg,'f2')
        if wet and cfg['horizon']<1.04 and cfg['debug']==0:
            cfg['reflectFigure']=.87 if actor is not None else 0.
            src=s.draw(shader('reservoir.frag'),'alive',dict(sky=src,actress=actor or self.empty),cfg,'f2')
        return src

class Chamber(Lapel):
    fieldClass=Far
    case=3
    def relight(self,f):
        opts=super().relight(f)
        if f>=197:
            alt=depth(f,self.case)
            if f<229:alt.pop('horizon',None)
            if f<206:alt.pop('nightStrength',None)
            opts.update(alt)
        return opts

if __name__=='__main__':
    a=flags()
    class Test(Chamber):
        case=a.style
    a.style=3
    render(a,Test)
