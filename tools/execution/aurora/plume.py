"""Dragon follow-through. Independent drawn curves on the 1024 layout.
The pivot follows the far side of the pelvis. Projected points further down
the chain have their own beats. Z folds become shorter plate spacing. Coordinates
precede the camera move and stay independent of the screen extent and actor matte.
"""
from cels import *
from scipy.interpolate import CubicSpline, PchipInterpolator

# Exposure, half width, five projection stations plus tip, in animation field.
# Front: weight slips behind the elevated open skirt on the left.
INTRO=[
 [0,21,490,261,410,296,345,339,312,392,309,451,357,492],
 [3,22,495,268,419,306,348,349,308,402,303,465,346,511],
 [5,24,497,281,420,322,349,367,299,414,287,481,326,539],
 [7,27,501,310,421,354,335,397,279,450,252,521,293,599],
 [9,32,520,353,437,401,342,438,250,494,199,570,216,663],
 [11,37,537,412,435,477,327,523,202,585,134,656,129,767],
 [13,42,552,473,470,545,364,627,205,710,73,787,54,922],
 [15,52,564,564,485,654,382,739,209,896,98,970,32,1101],
]
# Exit at the bottom of the frame and fold the same lateral pendulum around
# the axis of the over-the-head cut. The silhouette is hidden at maximum yaw.
ARC=[
 [57,51,482,605,363,721,267,876,172,993,102,1093,80,1208],
 [59,46,480,505,354,598,235,720,167,878,121,1024,138,1126],
 [61,43,460,477,340,542,222,644,132,752,98,904,134,1044],
 [62,42,455,453,333,497,206,578,117,712,79,833,108,974],
 [65,42,455,453,324,493,196,568,88,685,52,778,63,920],
 [67,42,455,453,326,498,190,567,84,680,41,767,44,901],
 [69,41,462,465,334,502,222,559,95,655,32,752,16,862],
 [71,39,471,463,345,502,230,572,131,663,62,756,34,810],
 [73,37,476,446,359,492,275,540,205,601,167,689,168,741],
 [75,31,465,339,375,318,285,281,222,218,195,146,203,101],
 [77,29,449,317,404,256,364,207,349,158,372,122,407,111],
 [79,25,480,332,462,374,455,389,459,411,482,416,509,415],
 [81,27,518,330,574,387,595,447,573,507,524,536,457,546],
 [83,28,519,330,582,382,622,441,617,502,566,552,502,565],
 [84,28,528,348,605,403,662,461,671,526,633,580,549,609],
 [85,29,522,356,604,406,684,473,708,542,684,612,619,662],
 [87,30,510,391,604,436,696,487,752,555,748,635,703,715],
 [89,33,503,411,616,449,699,501,769,565,794,652,768,751],
 [92,35,487,421,602,456,715,502,812,572,853,667,849,774],
 [98,37,480,434,604,473,732,524,845,582,915,666,926,771],
 [102,38,456,471,588,501,734,543,854,621,931,698,951,797],
 [104,38,437,505,576,533,704,561,836,615,941,702,967,806],
 [106,39,432,518,570,528,694,533,855,574,953,658,1004,778],
 [108,38,451,475,565,510,702,519,828,538,937,602,1005,713],
 [110,37,459,465,566,491,689,516,797,535,902,579,986,656],
 [111,37,460,462,569,496,683,522,787,550,895,587,974,638]
]
# Far field. Camera pulls independently. Weight arrives at the tip twelve
# exposures after the waist, opposite the leading edge of the white drape.
SETTLE=[
 [112,28,509,301,596,330,683,361,751,388,827,424,889,473],
 [114,24,510,268,588,297,669,333,724,374,773,415,814,474],
 [116,22,510,262,591,297,661,344,705,390,732,448,740,506],
 [119,22,510,262,587,299,647,353,681,409,686,476,663,526],
 [122,22,510,262,586,303,643,361,669,426,651,488,598,526],
 [125,22,510,262,592,305,645,364,660,432,632,493,563,518],
 [128,22,510,262,594,305,649,366,663,432,625,493,547,508]
]
def trailing():
    # Alternate in which tip follows train instead of checking its momentum
    return [[t,w,x,y,x+(a-x)*.55,y+(b-y)*1.51,x+(c-x)*.31,y+(d-y)*1.38,
             x+(e-x)*-.15,y+(f-y)*1.52,x+(g-x)*-.82,y+(h-y)*1.24,
             x+(j-x)*-.25-201,y+(k-y)*1.05-10]
            for t,w,x,y,a,b,c,d,e,f,g,h,j,k in SETTLE]
@lru_cache(None)
def paths(stock):
    keys=dict(front=INTRO,arc=ARC,rear=SETTLE,follow=trailing())[stock]
    a=np.array(keys,dtype=np.float64)
    return PchipInterpolator(a[:,0],a[:,1:])

def path(t,test='rear'):
    mode=test=='planted'
    if mode:test='rear'
    if t<16:q=paths('front')(t)
    elif t<57:return None
    elif t<112:
        # Some camera turns were deliberately animated on twos.
        n=t-1 if t in (70,72,74,76,78,80) else t
        q=paths('arc')(n)
    else:q=paths(test)(t)
    p=q[1:].reshape(-1,2)
    if mode:
        lower=lin(t,[(0,15),(7,17),(11,10),(59,10),(66,5),(73,6),(75,0),(84,7),(96,9),
                     (103,30),(110,42),(111,46),(112,32),(114,27),(116,22),(128,20)])
        p[:,1]+=lower*np.array([1.,.88,.56,.22,.025,0.])
        if t>=112:
            # Tuck under the right rear pleat and give the tip a slight return.
            p[:,0]+=S(112,119,t)*np.array([0.,-6.,-4.,-4.,0.,0.])
            p[5]+=[16*S(124,128,t),-9*S(121,128,t)]
    return q[0],p,1. if t<=78 else -1.

def curve(points,n=16):
    a,b,c,d=np.asarray(points);s=np.linspace(0,1,n)[:,None]
    return (1-s)**3*a+3*s*(1-s)**2*b+3*s*s*(1-s)*c+s**3*d

class Tail:
    def __init__(self,rad,pts,sign):
        self.r=rad;self.sign=sign
        lengths=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
        self.length=lengths[-1]
        self.line=CubicSpline(lengths/self.length,pts,bc_type='natural')
        self.size=PchipInterpolator([0,.13,.29,.44,.61,.755,.859,.921,.98,1.],
                                    [1.,1.,.941,.884,.758,.591,.411,.278,.079,.002])
    def at(self,v,z):
        u=np.clip(np.asarray(v),0.,1.)
        aim=self.line(u,1)
        out=aim[...,::-1]*np.array([-self.sign,self.sign])
        out/=np.maximum(np.linalg.norm(out,axis=-1,keepdims=True),.001)
        return self.line(u)+out*np.expand_dims(self.r*self.size(u)*np.asarray(z),-1)
    def paint(self,m,surface,style=1):
        f=self.r*np.linalg.norm(m[:,0])/22.
        def poly(q,c,width=0,closed=False):
            points=project(q,m)
            if width>0:cv.polylines(surface,[points],closed,(*c,255),max(1,round(width*f)),cv.LINE_AA)
            else:cv.fillPoly(surface,[points],(*c,255),cv.LINE_AA)
        # Sickle-shaped fins under the scale row.
        for i,u in enumerate([.148,.274,.408,.545,.68,.8]):
            l=min(.113,self.r/self.length*(1.82 if i<4 else 1.52))
            A,B,C,D=self.at(u,.72),self.at(u+l*.15,1.49),self.at(u+l*.82,1.91),self.at(u+1.10*l,1.894)
            E,F,G=self.at(u+l*.84,1.55),self.at(u+l*.79,1.13),self.at(u+l*.85,.72)
            wing=np.vstack([curve([A,B,C,D]),curve([D,E,F,G])])
            poly(wing,(103,75,116));poly(wing,(59,41,81),.85,True)
            poly(np.vstack([curve([A,B,C,D]),curve([D,.9*C+.1*F,.46*B+.54*F,A])]),(141,112,152))
        u=np.linspace(0,1,228)
        shell=np.vstack([self.at(u,-1),self.at(u[::-1],1)])
        poly(shell,(224,211,234))
        if style:
            # A single illuminated plane and a dusk-facing plane wrap the tail.
            edge=.27+.215*np.cos(u*6.5)
            poly(np.vstack([self.at(u,-1),self.at(u[::-1],-edge[::-1])]),(184,163,202))
            poly(np.vstack([self.at(u,.68),self.at(u[::-1],1)]),(204,186,220))
            k=[.109,.226,.345,.464,.581,.691,.794,.887,.946]
            for i,j in enumerate(k):
                # The upper plate overhangs the next shingle. The seam turns
                # with the tangent, shortening down the receding part of the tail.
                e=min(.037,.72*self.r/self.length*self.size(j))
                a,b,c,d=self.at(j,-.998),self.at(j+e*.87,-.37),self.at(j+e,.11),self.at(j-.02*e,.99)
                h=self.at(j+e*1.29,-.31)
                poly([a,b,c,d,self.at(j+e*1.38,.11),h],(169,145,189))
                poly([a,b,c,d],(143,120,169),.55)
                if i+1<len(k):
                    step=k[i+1]-j
                    poly([c,self.at(j+step*.051,.975),self.at(j+step*.48,.46)],(240,228,247))
            v=u[u>.85]
            poly(np.vstack([self.at(v,1),self.at(v[::-1],np.linspace(-.6,1,len(v)))]),(166,142,188))
        poly(shell,(89,64,111),.92,True)

def layer(size,r,test='rear',style=1):
    geom=path(r['t'],test)
    if not geom:return None
    m=affine(r,size)
    q=project(geom[1],m)
    pad=int(geom[0]*2.5*np.linalg.norm(m[:,0])+6)
    x,y=np.maximum(q.min(0)-pad,0)
    w,h=np.minimum(q.max(0)+pad,size)-[x,y]
    if w<1 or h<1:return None
    m[:,2]-=[x,y]
    k=4 if size[0]<=1280 else 3
    paint=np.zeros((h*k,w*k,4),'uint8')
    Tail(*geom).paint(m*k,paint,style)
    plate=np.zeros((*size[::-1],4),'uint8')
    plate[y:y+h,x:x+w]=cv.resize(paint,(w,h),interpolation=cv.INTER_AREA)
    return plate
def joined(rgb,r,test='rear',style=1):
    behind=layer(rgb.shape[1::-1],r,test,style)
    if behind is not None:return over(behind,rgb)
    return rgb

def dragon(size,r):
    # Fine pass, the tail passes behind the skirt. The standing pose has a
    # higher belt than in the turn. Lower the base relative to that belt.
    t=r['t']
    return layer(size,r,'planted',1)
