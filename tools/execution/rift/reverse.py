"""Keep the vanishing point behind her. The air holds the figure above her own shadow."""
from picture import *
def clocked(n,samples):
    return tuple(lin(n,[(x[0],x[j]) for x in samples]) for j in range(1,len(samples[0])))

TRACK={
    'fathom':[(0,696,284,947,442),(4,697,288,947,443),(6,688,291,935,444),(9,684,304,925,443),
            (12,668,315,893,440),(15,664,321,879,438),(18,651,329,845,450),(21,645,329,825,462),
            (24,641,328,799,470),(27,641,327,793,472),(30,642,323,791,466),(33,642,321,793,466),
            (39,643,316,795,461),(42,643,314,793,458),(48,644,310,795,456),(54,645,308,795,454)],
    'downdraught':[(0,646,309,795,454),(3,644,313,796,475),(6,651,316,796,492),
            (9,650,318,799,502),(12,654,321,799,503),(15,656,319,801,505),(18,659,319,805,511),
            (21,660,319,806,511),(24,661,319,809,514),(27,662,319,810,515),(33,663,318,811,516)]
}
AFTER=[
   [(229,.284,.442,.681,-.04),(234,.298,.443,.648,-.031),(243,.327,.442,.524,-.013),
    (252,.354,.436,.426,.01),(261,.365,.439,.313,.013),(265,.372,.438,.306,.012),
    (271,.369,.45,.332,.011),(276,.369,.456,.402,.018),(279,.368,.462,.46,.028)],
   [(229,.156,.906,1.616,-.084),(231,.167,.744,1.185,-.062),(235,.225,.554,.763,-.043),
    (239,.267,.513,.626,-.031),(246,.324,.471,.447,-.008),(253,.343,.433,.328,.011),
    (261,.378,.429,.252,.028),(265,.375,.441,.266,.028),(271,.369,.458,.382,.018),
    (276,.355,.461,.479,.011),(279,.348,.47,.568,.01)],
   [(229,.233,.496,.639,-.051),(234,.257,.494,.618,-.041),(242,.301,.463,.562,-.014),
    (248,.338,.415,.436,.012),(257,.367,.381,.359,.021),(265,.358,.376,.352,.012),
    (270,.354,.391,.404,-.02),(276,.345,.439,.457,-.021),(279,.338,.461,.543,-.024)]
]

class Reverse(Camera):
    def __init__(self,res,refine=0.,style=1,route='horizon',angle=0):
        super().__init__(res,refine,style,route)
        self.angle=angle
        self.cel=None
    def rig(self,name,n,cam):
        self.cel=(name,n,cam)
        self.lens0=cam
        return super().rig(name,n,cam)
    def relight(self,f):
        if self.grade<3:return super().relight(f)
        opts=weather(f,1)
        s=lambda a,b:S(a,b,f)
        low=s(171,201)
        mid=s(199,226)
        late=s(225,263)
        power=s(255,270)
        horizon=.738+.371*(1.-s(181,200))-.018*late
        if f>=229:
            if self.angle==1:horizon=.719+.417*(1.-s(228,241))
            if self.angle==2:horizon=.727+.087*(1.-s(229,246))
            if self.angle==0:horizon=.728+.071*(1.-s(229,249))
        opts.update(horizon=horizon,
            kind=0 if self.grade!=4 else 3,
            sheetKind=1,sheetTilt=.735+.046*low,phaseTilt=2.29-.277*low-.092*late,
            sheetDepth=.72-.131*late,distanceScale=.891,
            pole=(.816-.131*s(167,209)-.039*late,.884-.214*s(170,208)-.033*late),
            nightStrength=.827+.125*s(146,168)-.253*s(168,179)+.306*s(178,193)-.161*mid-.083*late,
            trailGain=.96+.13*s(143,165)-.134*s(167,177)+.347*s(174,201)-.274*late,
            distortion=.13*s(174,186)+.471*s(181,207)+.317*s(202,234),
            shutter=.189+.823*s(132,177)-.19*s(207,232),
            model=6,sector=1 if self.grade!=4 else 0,
            core=.46*late+.27*power,heatIn=.796*mid+.18*late,
            gainDusk=s(198,202)*(.329+.251*mid+.201*late+.349*power),
            aRadius=.004+.008*s(174,182)+.081*s(181,206)+.058*s(202,231)+.101*s(215,246),
            bRadius=.006*s(199,205)+.044*s(204,232)+.144*s(228,252)+.147*s(243,265))
        if f>=229 and self.angle==1:
            zoom=1.-s(228,243)
            opts.update(pole=(.641+.259*zoom,.636+.289*zoom),
                centerY=.411+.13*zoom+.027*late,
                aRadius=opts['aRadius']*(1.+.446*zoom),
                bRadius=opts['bRadius']*(1.+.46*zoom))
        return opts
    def subject(self,f):
        self.cel=None
        return super().subject(f)
    def after(self,f):
        cam=lens(f,AFTER[self.angle])
        if f<260:
            n=round(lin(f,[(229,15),(241,27),(250,37),(257,47),(260,53)]))
            return self.rig('fathom',n,cam)
        n=round(lin(f,[(260,0),(264,3),(268,8),(274,15),(279,22)]))
        return self.rig('downdraught',n,cam)
    def tracked(self):
        if self.cel is None:return None
        name,n,cam=self.cel
        if name in TRACK:
            a=clocked(n,TRACK[name]);return tr(cam,a[:2]),tr(cam,a[2:])
        if name=='solstice' and n in SWORD:
            a,b=SWORD[n][:2];return tr(cam,a),tr(cam,b)
    def shade(self,f,act,bg,cfg):
        color=super().shade(f,act,bg,cfg)
        if f<170 or 206<=f<229:return color
        blade=self.tracked()
        g,t=blade if blade else ((.58,.44),(.71,.116))
        sm=S(182,203,f)
        scale=self.lens0.get('scale',.967)
        local=dict(pivot=g,point=t,hasPin=int(blade is not None),f=f,mag=scale,
                   source=cfg['epicenter'],mouth=cfg['horizon'])
        return self.s.draw(shader('syzygy.frag'),'incidence',dict(previous=color,figure=act,sky=bg),local,'f2')

if __name__=='__main__':
    args=flags()
    def branch(*v):return Reverse(*v,angle=(args.style-3)%3)
    render(args,branch)
