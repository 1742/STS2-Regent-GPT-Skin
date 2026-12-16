"""Distant rotating sheet and interior separated from the lakeshore by a veil of cold air."""
from north import *
class Rapids(North):
    model=11
    scaleTest=1
    def relight(self,f):
        cfg=super().relight(f)
        cfg.update(model=self.model)
        if self.scaleTest==0:return cfg
        s=lambda a,b:S(a,b,f)
        turn=s(173,191)
        fall=s(198,232)
        late=s(234,258)
        near=1.-s(229,246)
        strength=self.scaleTest
        # The blade creates a blind spot on the stars, then imparts a tangential pull.
        az=.128*s(174,181)+.508*s(182,210)+.356*s(197,239)-.15*s(246,292)
        cfg.update(distortion=az,curl=.981,sheetTilt=.661+.217*turn-.093*late,
                   phaseTilt=2.161-.106*turn+.042*fall,
                   sheetDepth=.69-.067*late,distanceScale=.735+.159*turn)
        if f<206:
            cfg.update(pole=(.763-.091*s(167,206),.793-.132*s(170,206)),
                       trailGain=.88+.327*s(152,167)-.11*s(166,174)+.348*s(177,198),
                       nightStrength=.844+.104*s(143,166)-.079*s(168,175)+.109*s(175,195))
        if f>=229:
            # Keep an uninterrupted drift into the distant side of the basin.
            pull=near
            cfg.update(pole=(.716+.141*pull-.025*late,.617+.191*pull+.003*late),
                       nightStrength=.844+.062*s(226,239)-.043*late,
                       trailGain=1.47+.167*near+.157*late,
                       shutter=.989,centerY=.417+.105*near+.019*late)
            cfg['aRadius']*=.885-.081*late
            cfg['bRadius']*=.834-.068*late
            cfg['horizon']-=.016*late
            if strength==2:
                cfg.update(pole=(.695+.168*pull,.689+.171*pull-.069*late),
                     sheetTilt=.667+.021*late,sheetDepth=.14,phaseTilt=2.31-.193*late)
                cfg['aRadius']*=1.086
                cfg['bRadius']*=1.071
            if strength==3:
                cfg.update(pole=(.73+.148*pull,.607+.137*pull),
                           sheetTilt=.583+.073*late,sheetDepth=.42,
                           phaseTilt=2.766-.229*late)
            if strength==4:
                cfg.update(pole=(.697+.156*pull,.587+.173*pull),
                           sheetTilt=.73+.074*late,sheetDepth=.216,
                           phaseTilt=1.31+.071*late)
        return cfg
if __name__=='__main__':
    a=flags()
    class Test(Rapids):
        model=a.style
    a.style=3
    render(a,Test)
