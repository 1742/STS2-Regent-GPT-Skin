"""The fires beyond the vault and the gold passing through the edge."""
from eddy import *
class Planet(Mantle):
    model=20
    glow=1
    distance=1.
    palette=9
    def relight(self,f):
        cfg=super().relight(f)
        s=lambda a,b:S(a,b,f)
        if f>=197 and self.palette>=9:
            cfg.update(realm=self.palette,sector=3,peakX=.618-.036*s(229,264),
                       gainDusk=s(198,203)*(.24+.22*s(205,233)+.4*s(235,266)-.121*s(263,273)))
        cfg.update(beamTest=self.glow,depthLight=self.distance,emberTime=(f-229)*.039,
                  lift=s(233,261)*(.097+.927*s(242,265))*(1.-.948*s(265,273))+.18*s(274,282))
        return cfg
if __name__=='__main__':
    variants=[('brass',dict(palette=5)),('satellite',dict(palette=9)),('tangent',dict(palette=10)),('cascade',dict(palette=11))]
    rush(Planet,'v196/distance',variants,229,278,[229,240,247,254,260,265,270],width=864,cols=4,small=346)
    variants=[('held',dict(glow=0)),('wind',dict(glow=1)),('smoke',dict(glow=2)),('rain',dict(glow=3))]
    rush(Planet,'v196/light',variants,242,278,[246,255,260,265,270,275],width=864,cols=4,small=344)
