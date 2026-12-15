"""Reverse-angle drawings for the end of the swing (source cel 1024 x 576).

The knuckles turn before the forearm. Four registration marks are independent:
the top and bottom of the wrist at the cuff, the exposed end of the grip, and
the gem in the guard. The pommel and the four folded fingers share the latter axis.
"""
from cinema import np,cv,lin,ROOT

# Measured inside the original brush silhouette. Flat holds are two exposures.
PINS={
 0:(607.7,149.6,610.2,158.7,645.,145.1,666.5,131.9),
 1:(607.6,149.6,610.3,158.7,645.,145.1,666.5,131.9),
 2:(610.7,157.7,612.3,166.3,646.2,155.1,669.1,141.2),
 3:(610.6,157.9,611.8,166.2,646.4,155.2,669.,141.4),
 4:(611.2,164.3,612.6,174.7,646.4,161.5,671.,151.5),
 5:(611.1,164.2,612.1,174.5,646.3,161.4,671.,151.5),
 6:(614.8,188.3,613.2,197.3,646.7,193.5,669.6,181.5),
 7:(614.7,188.4,613.1,197.,646.6,193.2,669.3,181.6),
 8:(615.2,212.3,612.3,220.3,646.1,221.3,668.7,212.9),
 9:(614.9,212.,612.4,220.2,645.7,221.1,668.4,212.9),
 10:(613.1,232.6,609.8,242.,641.3,246.8,666.,244.5),
 11:(613.,232.4,609.4,242.1,641.1,246.5,666.,244.4),
 12:(611.4,248.3,608.1,257.2,636.1,271.2,662.,270.9),
 13:(611.7,248.6,608.2,257.2,636.4,271.2,662.,271.2),
 14:(607.6,262.8,602.2,269.5,630.9,285.1,654.6,289.6),
 15:(607.7,262.7,602.1,269.6,630.8,285.1,654.9,289.6),
 16:(605.4,269.8,599.4,276.,624.4,295.4,648.5,305.9),
 17:(605.3,270.,599.3,276.4,624.4,295.3,648.7,305.7),
 18:(600.4,276.5,593.2,282.6,618.3,306.,639.5,321.8),
 19:(600.2,276.6,593.1,282.5,618.3,306.2,639.6,321.8),
 20:(600.3,276.5,593.3,282.6,618.4,306.2,639.5,321.5),
 22:(600.4,276.5,593.1,282.2,618.5,306.,639.5,321.6),
 24:(601.,276.,593.2,282.,618.1,305.4,639.8,321.7),
 26:(601.4,275.5,593.1,281.,618.2,304.6,640.,320.8),
 28:(601.4,274.8,593.,280.6,618.2,304.,640.,320.6),
 30:(601.3,274.1,592.8,280.,618.1,303.7,640.,320.1),
 32:(601.3,273.8,592.7,279.6,618.,303.2,640.,319.5),
 34:(601.2,273.3,592.7,279.3,618.,302.7,640.,319.),
 36:(601.1,272.7,592.6,278.5,618.,301.7,640.,317.8),
 38:(601.,271.3,592.4,277.8,617.9,301.,640.,316.7),
 40:(601.,271.,592.4,277.5,617.8,300.5,640.,316.4),
 44:(601.,270.1,592.3,276.7,617.8,299.3,640.,315.2),
 48:(601.1,269.7,592.5,276.3,617.6,299.,640.,315.),
 52:(601.2,269.5,592.6,276.2,617.8,298.9,640.,314.7),
 55:(601.,269.6,592.7,276.2,617.8,298.8,640.,314.7)
}

def marks(n):
    vals=[lin(n,[(t,pts[i]) for t,pts in PINS.items()]) for i in range(8)]
    return np.asarray(vals).reshape(-1,2)

END={0:(805.,68.),2:(810.,80.),4:(815.7,90.9),6:(838.7,126.1),
     8:(859.5,174.7),10:(869.6,234.9),12:(863.2,308.5),14:(846.7,370.9),
     16:(828.,417.3),18:(797.,468.),22:(797.4,467.8),30:(797.1,465.9),
     36:(797.,464.),42:(797.5,462.7),50:(797.6,461.8),55:(797.6,461.5)}

def edge(n,rev=0):
    if rev>=122 and 6<=n<20:
        # The arm was animated on twos. The crystal carries its own inertia.
        # Advance the wrist on the held frame, without interpolating the shoulder.
        d=-.5 if rev==122 else -1.12 if rev==123 else -.79
        t=max(4.,n+d)
        seg=min(16,2*int(t/2.))
        if t>=18.:return np.array(END[18])
        a,b,c,g=[np.array(END[min(18,i)]) for i in (seg-2,seg,seg+2,seg+4)]
        u=(t-seg)*.5
        return .5*((2.*b)+(-a+c)*u+(2.*a-5.*b+4.*c-g)*u**2+(-a+3.*b-3.*c+g)*u**3)
    t=n-n%2 if n<18 else n
    return np.array([lin(t,[(k,x[i]) for k,x in END.items()]) for i in range(2)])

def knots(n,rev=0):
    a,b,h,g=marks(n)
    if rev>=119:g=edge(n,rev)
    x=g-h
    x/=np.linalg.norm(x)
    basis=np.array([x,[-x[1],x[0]]])
    return (a-h)@basis.T,(b-h)@basis.T,h,basis

K=7
ORIGIN=np.array([72.,48.])
class Platen:
    def __init__(self):
        self.page=np.zeros((96*K,112*K,4),'uint8')
    def pixels(self,data):
        return np.rint((np.asarray(data)+ORIGIN)*K-.5).astype('int32')
    def shape(self,rgb,*contour):
        cv.fillPoly(self.page,[self.pixels(contour)],tuple(bytes.fromhex(rgb))+(255,))
    def line(self,rgb,w,*path):
        cv.polylines(self.page,[self.pixels(path)],False,tuple(bytes.fromhex(rgb))+(255,),max(1,int(.5+K*w)))
    def mist(self,points):
        shape=np.zeros(self.page.shape[:2],'uint8')
        cv.fillPoly(shape,[self.pixels(points)],255)
        return shape

def curve(p,q,r):
    t=np.linspace(0.,1.,10)[:,None]
    return (1.-t)**2*p+2.*t*(1.-t)*q+t*t*r

def metal(c,end):
    c.shape('422757',(-28.,-3.4),(end,-3.6),(end+2.6,0),(end,3.27),(-28.,3.56))
    c.shape('784d93',(-28.,-2.97),(end,-3.19),(end,.12),(-28.,-.23))
    c.shape('623879',(-28.,-.07),(end,-.46),(end,1.47),(-28.,2.38))
    for x in range(-25,int(end-1),7):
        c.line('513064',.31,(x-1.,-2.),(x+2.5,1.15),(x+2.5,2.24))
    c.line('aa70b2',.42,(-26.,-2.69),(end,-2.53))
    c.shape('935947',(-30,-4.1),(-26.1,-4.1),(-26.1,4.4),(-30,4.4))
    c.shape('ecac55',(-29.6,-3.97),(-26.49,-3.97),(-26.49,2.26),(-29.6,2.16))
    c.line('fff4b6',.77,(-29.5,-3.57),(-26.5,-3.57))
    c.shape('765eab',(-42.5,.27),(-35.3,-7.7),(-29.6,-4.1),(-29.6,4.24),(-35.2,7.3))
    c.shape('ceb1ec',(-42.3,.25),(-35.3,-7.31),(-29.6,-4.),(-29.6,.02),(-35.3,6.95))
    c.shape('a386d0',(-42.12,.25),(-34.54,-.42),(-29.61,.05),(-35.24,6.96))
    c.shape('f8eaff',(-42.4,.15),(-35.28,-7.46),(-34.51,-.36))
    c.line('ffeaf4',.39,(-41.3,.54),(-34.94,6.62))

def fist(c,a,b,n,revision):
    # Attach the wrist to the measured cuff. Bend the palm a little as
    # the wrist rolls over, keeping the full length of each phalanx.
    u=b-a
    vec=np.array([u[1],-u[0]])/np.linalg.norm(u)
    a=a-vec*1.42
    b=b-vec*1.32
    t=1. if revision==116 else .867
    roll=1.-min(1.,abs(n-10.)/12.)
    a=a-.09*u
    b=b+.061*u
    k= -10.36-.94*roll if revision==116 else -9.35-1.34*roll
    s= -.21-.67*roll
    knuckle= np.array([-8.3 if revision==116 else -6.6,k])
    p= a+vec*9.
    wrist=curve(a,p,knuckle)
    y=5.4*t
    base=curve((-19.1,2.58*t),b+vec*8.,b)
    # Visible little finger, ring, middle, then index. The thumb folds behind the grip.
    outline=[*wrist,*curve(knuckle,(-5.,k-.73),(-3.28,k+1.52)),
         *curve((-3.28,k+1.52),(2.39,-2.64),(.12,.54)),
         *curve((.12,.54),(-.72,5.81*t),(-4.61,y-.19)),(-5.33,y-.68),
         *curve((-5.33,y-.68),(-8.31,y+2.37),(-10.68,y-.14)),
         *curve((-10.68,y-.14),(-14.,y+1.27),(-15.36,y-.68)),
         *curve((-15.36,y-.68),(-18.41,y-.73),(-19.1,2.58*t)),*base]
    c.shape('fbe1dc',*outline)
    c.shape('e9acae',*base[::-1],(-17.,1.72),(-19.41,-2.86),b+vec*6.-.23*u)
    c.shape('f1babb',*outline[29:-10],(-18.23,1.03),(-15.09,2.5),(-11.3,2.7),(-6.21,3.53),(-2.42,2.46))
    c.line('9b627d',.42 if revision==116 else .32,*outline)
    c.line('ffefdc',.83,*wrist[2:],(-5.2,k+.31))
    for j,(x,low) in enumerate(((-5.33,-4.1),(-10.68,-2.9),(-15.36,-2.))):
        h=y-.56+(j%2)*.6
        pts=curve((x-.77,low+s),(x+1.43,h-3.32),(x,h))
        c.line('ce8d94',.681,*pts[2:])
        c.line('804360',.43 if revision==116 else .31,*pts[4:])
    c.line('f7cfcd',.52,(-19.,-3.),(-13.43,-2.7))

SLEEVE={
    0:(586.,151.,605.9,145.,608.1,172.7,588.,179.6),
    2:(589.7,157.,608.5,151.8,607.8,179.7,589.6,185.5),
    4:(591.,163.5,611.8,159.1,610.6,185.7,591.8,190.9),
    6:(593.,185.2,615.9,183.4,612.,209.8,591.,209.9),
    8:(598.,200.2,616.7,208.5,607.7,232.,589.,228.1),
    10:(598.9,219.,615.2,227.7,606.2,251.3,585.5,242.7),
    12:(595.3,233.2,614.,244.1,601.2,270.,581.7,258.3),
    14:(594.,244.9,610.,258.4,593.4,282.,577.2,270.),
    16:(592.3,251.1,608.,264.,590.3,288.,574.5,274.7),
    18:(589.1,257.2,604.8,272.4,584.,293.4,570.,276.),
    22:(589.2,257.1,605.,272.,584.2,293.5,570.,276.1),
    29:(590.2,255.5,605.3,270.3,583.1,290.7,570.7,275.),
    34:(590.,254.,605.1,268.9,582.5,289.5,570.,274.),
    39:(590.,252.5,604.6,267.3,582.,288.5,570.,272.2),
    47:(590.,250.,604.9,265.4,582.,286.7,570.,271.),
    55:(590.,249.7,604.9,265.,582.,286.,570.,270.7)
}

def sleeve(c,n,p,x):
    t=n-n%2 if n<18 else n
    points=[lin(t,[(j,m[i]) for j,m in SLEEVE.items()]) for i in range(8)]
    a,b,d,e=(np.asarray(points).reshape(-1,2)-p)@x.T
    cuff=[*curve(a,a*.52+b*.48+(0.,-.36),b),
          *curve(b,b*.46+d*.54+(1.27,0.),d),
          *curve(d,d*.53+e*.47+(.17,-1.18),e),
          *curve(e,e*.52+a*.48+(2.14,-.38),a)]
    c.shape('f7e8e2',*cuff)
    c.shape('ebd7dd',*cuff[18:34],.22*a+.37*b+.41*d)
    c.line('fff2df',.69,*cuff[:10])
    c.line('d7b9c1',.46,*cuff[10:31])
    c.line('f8f0e9',.52,*cuff[31:])
    return (b,d)

def paint(s,actor,cam,n,rev):
    a,b,p,x=knots(n,rev)
    c=Platen()
    metal(c,14. if rev>=118 else 10.)
    if rev>=116:fist(c,a,b,n,116 if rev>=118 else rev)
    if rev>=124:a,b=sleeve(c,n,p,x)
    pix=cv.resize(c.page,(336,288),interpolation=cv.INTER_AREA)
    art=s.load(ROOT/'assets/vfx/sovereign/orbit/v001/sprite-large.png')
    return s.draw('pommel.frag','grasp',dict(negative=actor,redraw=s.update('newhand',pix),icon=art),
        dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],wrist=(*a,*b),
             hilt=(*p,*x[0]),tick=n,rev=rev,span=np.linalg.norm(edge(n,rev)-p)),'f2')
