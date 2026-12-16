"""Lens 4. Physical contact measured on the finished prop. Pull out beyond the waterline."""
from reverse import *
from ocean import world

# F174–182 use the final projected centerline at the fully dressed edge, including the two gaps.
def crossing(edge,blade):
    a,b=map(np.array,blade)
    slope=edge['gradient']
    offset=edge['offset']
    q=a[1]+slope*(a[0]-.5)-offset
    r=b[1]+slope*(b[0]-.5)-offset
    if abs(r)<1.5e-3:
        offset=b[1]+slope*(b[0]-.5)
        t=1.
    else:t=q/(q-r)
    if not 0.<=t<=1.:raise ValueError((a,b,t))
    hit=a+(b-a)*t
    edge.update(hilt=tuple(a),point=tuple(b),offset=offset,front=hit[0])
    return hit

def glide(f,table):
    # Cubic curves with monotone tangents, including constant segments at either end.
    p=np.asarray(table,dtype=float)
    x=p[:,0]
    y=p[:,1:]
    k=int(np.searchsorted(x,f))
    if k==0:return tuple(y[0])
    if k==len(x):return tuple(y[-1])
    h=np.diff(x)[:,None]
    d=np.diff(y,axis=0)/h
    den=(d[:-1]+d[1:])
    ddy=2*d[:-1]*d[1:]/np.where(np.abs(den)<1.e-10,1.,den)
    m=np.vstack([d[0],np.where(d[:-1]*d[1:]>0,ddy,0.),d[-1]])
    u=(f-x[k-1])/(x[k]-x[k-1])
    b=u*u*(3.-2.*u)
    return tuple((1.-b)*y[k-1]+b*y[k]+u*(1.-u)*h[k-1]*((1.-u)*m[k-1]-u*m[k]))

DOLLY=[
   (229,.171,.808,1.538,-.079,1.521),
   (231,.183,.682,1.164,-.061,1.264),
   (234,.217,.555,.856,-.048,1.039),
   (238,.255,.468,.656,-.034,.883),
   (242,.285,.437,.563,-.016,.787),
   (246,.315,.418,.486,-.002,.742),
   (253,.346,.403,.386,.012,.711),
   (261,.359,.393,.312,.023,.699),
   (268,.361,.389,.289,.026,.702),
   (273,.358,.39,.292,.024,.707),
   (276,.355,.393,.304,.02,.711),
   (281,.345,.406,.362,.008,.728),
   (289,.309,.423,.465,-.018,.746),
   (293,.291,.425,.52,-.025,.746)
]

def progress(f):
    if f<=229:return f
    return glide(f,[(229,229),(241,240),(254,250),(266,259),(274,265),(285,274),(293,279)])[0]

class Drift(Ocean):
    def config(self,f,**options):
        cfg=world(progress(f),**dict(self.opts,**options))
        cfg['realFrame']=f
        return cfg

class Moor(Reverse):
    fieldClass=Drift
    ending='downdraught'
    def __init__(self,res,refine=0.,style=3,route='horizon',angle=1):
        super().__init__(res,refine,style,route,angle)
        self.marks={}
    def horizon(self,f):
        act,steel,op=super().horizon(f)
        if 174<=f<=182:
            before=op['front']
            hit=crossing(op,self.tracked())
            self.marks[f]=(before,*hit,*op['hilt'],*op['point'],op['gradient'],op['offset'])
        return act,steel,op
    def after(self,f):
        cam=arcCam(*glide(f,DOLLY)[:4],False)
        if f<=266:return self.rig('fathom',f-214,cam)
        return self.rig(self.ending,f-267,cam)
    def relight(self,f):
        t=progress(f)
        cfg=super().relight(t)
        if f>=229:
            pull=1.-S(228,246,t)
            cfg.update(horizon=glide(f,DOLLY)[4],
                       pole=(.641+.154*pull,.643+.24*pull),
                       shock=0.,ringT=.079*(f-275))
        return cfg
    def passage(self,f,opts):
        cfg=super().passage(f,opts)
        if self.route=='horizon' and 174<=f<=182:
            cfg.update(reachR=opts['front'],slope=opts['gradient'],centerY=opts['offset'])
        return cfg
    def shade(self,f,act,bg,cfg):
        return super().shade(progress(f),act,bg,cfg)

if __name__=='__main__':
    render(flags(),Moor)
