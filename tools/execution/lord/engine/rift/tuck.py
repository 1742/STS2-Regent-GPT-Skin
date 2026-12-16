"""Small in-between drawings at the second crystal seam. Coordinates in the photographed 1024 gate.
Contour strokes are cubic Beziers, rasterized at 5x then resolved as premultiplied coverage.
Use animated drawings on either side of an occlusion, never dissolve across a bright foreground."""
from loom import *

def curve(points):
    a=np.array(points,np.float32).reshape(-1,2)
    t=np.linspace(0,1,32,dtype=np.float32)[:,None]
    r=1.-t
    out=[a[0:1]]
    for i in range(1,len(a),3):
        p,q,u,v=a[i-1:i+3]
        out.append(p*r**3+q*3.*r*r*t+u*3.*r*t*t+v*t**3)
    return np.vstack(out)
def shape(points):
    return np.array(points,np.float32).reshape(-1,2)
class Feather:
    def __init__(self,a,base):
        self.dest=a
        self.base=base
        self.scale=a.shape[1]/1024
        self.aa=5
        self.x,self.y=round(249*self.scale),round(352*self.scale)
        self.work=a[self.y:,self.x:round(610*self.scale),:].astype(np.float32)
        self.silver=(220,202,230,255)
    def mask(self,points,blur0=.0):
        h,w=self.work.shape[:2]
        cut=np.zeros((h*self.aa,w*self.aa),np.uint8)
        pts=np.rint(((points*self.scale-(self.x,self.y))*self.aa-.5)).astype('int32')
        cv.fillPoly(cut,[pts],255)
        m=cv.resize(cut,(w,h),interpolation=cv.INTER_AREA).astype(np.float32)/255.
        return (blur(m,self.scale*blur0) if blur0>.0 else m)[:,:,None]
    def put(self,points,color,soft=.0):
        a=self.mask(points,soft)
        self.work=self.work*(1.-a)+np.float32(color)*a
    def empty(self,p,b=.0):
        self.put(shape(p),(0,0,0,0),b)
    def silver_line(self,points,c=None):
        self.put(curve(points),self.silver if c is None else c)
    def crystal(self,x0,x1):
        h,w=self.work.shape[:2]
        saved=self.base[self.y:self.y+h,self.x:self.x+w].astype(np.float32)
        X=(np.arange(w)+self.x)/self.scale
        Y=(np.arange(h)+self.y)/self.scale
        window=np.clip(np.minimum(X-x0,x1-X)/5.,.0,1.)
        y0=570.6-.271*X
        gate=np.clip((28.-np.abs(Y[:,None]-y0))/6.,.0,1.)
        gate*=np.clip((498.-X)/15.,0.,1.)
        opacity=gate*window
        self.work=(saved+self.work*(1.-saved[:,:,3:4]/255.))*opacity[:,:,None]+self.work*(1.-opacity[:,:,None])
    def resolve(self):
        h,w=self.work.shape[:2]
        self.dest[self.y:self.y+h,self.x:self.x+w]=np.uint8(np.clip(self.work+.5,0,255))
        return self.dest
def mend(a,still,i):
    if i<11 or i>19:return a
    f=Feather(a,still)
    if i==12:
        f.empty([371,484,424,477,399,480],.11)
    if i==13:
        f.empty([379,484,437,469,465,469,475,483,475,518,429,496,408,493,393,494])
        f.silver_line([384,500,399,480,414,436,483,500.2,483,500,483,503.5,483,505.9,
                       439,478,404,472,384,500])
        f.silver_line([377,509,391,489,409,477,461,518,428,504,403,504,377,509])
    if i==14:
        f.empty([390,497,426,484,475,490,475,533,425,509,405,505])
        f.silver_line([399,507,423,483,437,487,481,520.2,481,520.4,481,523.7,481,524.9,
                       446,511,432,496,399,507])
        f.empty([410,506,418,505,423,507,432,508,428,515,419,510])
        f.silver_line([375,523,386,497,408,496,449,532,418,517,393,514,375,523])
    if i==15:
        f.empty([306,462,315,453,340,459,355,459,359,477,302,486])
        f.silver_line([304,394,308,433,343,437,369,461,351,469,306,441,304,394])
        f.empty([408,521,437,507,459,512,466,527,465,553,411,522])
        f.silver_line([419,525,435,505,450,522,470,534,470,534,470,539,470,540,446,530,427,521,419,525])
        f.empty([336,505,402,511,416,522,435,538,492,562,481,594,332,582])
        f.silver_line([357,540,406,480,424,544,482,586,421,599,410,504,357,540])
    if i==16:
        f.empty([268,393,308,398,313,420,342,449,337,485,277,491])
        f.silver_line([299,420,304,442,333,452,351,461,337,469,303,450,299,420])
        f.empty([315,516,422,515,469,518,482,548,481,562,464,564,444,561,428,549,446,584,315,598])
        f.silver_line([410,548,435,523,449,544,484,554,485,554,485,557,485,558,454,556,436,533,410,548])
        f.silver_line([366,548,401,513,427,547,466,591,417,593,403,532,366,548])
    if i==17:
        f.empty([278,429,293,422,311,448,332,470,315,484,280,498])
        f.silver_line([295,449,303,462,327,473,341,475,326,479,305,468,295,449])
        f.empty([298,497,350,492,412,498,451,510,424,537,347,536,314,536])
        f.silver_line([302,495,357,507,426,501,470,484,417,510,369,521,302,495])
        f.silver_line([336,483,385,475,413,481,472,476,450,499,411,507,336,483])
        f.empty([323,549,465,540,505,558,505,590,340,586])
        f.silver_line([419,570,448,540,469,568,511,562.7,511,563,511,565,511,566,454,577,448,556,419,570])
        f.silver_line([380,575,401,554,422,555,449,585,406,592,402,566,380,575])
        f.silver_line([333,455,350,468,362,470,389,466,338,496,327,473,333,455])
    if i==18:
        f.empty([279,501,314,483,375,491,412,483,436,505,370,531,356,556,279,561])
        f.silver_line([306,489,342,532,404,511,459,484,418,523,349,546,306,489])
        f.silver_line([310,466,354,457,406,429,491,460,451,509,405,524,362,502,340,490,318,486,310,466])
        f.silver_line([367,522,416,485,468,489,491,477,475,496,415,520,367,522])
    if i==19:
        f.empty([297,525,332,531,328,552,297,552])
        f.silver_line([313,534,334,545,354,555,401,541,376,551,336,565,313,534])
        f.silver_line([284,428,299,447,293,480,346,483,302,506,288,472,284,428])
        f.silver_line([327,449,334,463,342,465,367,472,356,484,331,474,327,449])
        f.silver_line([293,476,319,476,341,474,365,468,373,486,369,506,357,508,335,511,310,504,293,476])
        f.silver_line([304,488,319,508,355,491,373,496,401,505,441,510,482,497,406,545,334,531,304,488])
    f.crystal(256,493)
    return f.resolve()
def bevel(a,base,i):
    if i<10 or i>34:return a
    # Common near crystal exposure. Repaint moving occlusions UNDER its bottom point.
    k=a.shape[1]/1024.
    x0,x1=int(462*k),int(551*k)
    y0,y1=int(398*k),int(478*k)
    x=(np.arange(x0,x1)+.5)/k
    y=(np.arange(y0,y1)[:,None]+.5)/k
    ref=base[y0:y1,x0:x1].astype(np.float32)
    dst=a[y0:y1,x0:x1].astype(np.float32)
    w0=np.clip((x-463.)/20.,.0,1.)*np.clip((550.-x)/12.,.0,1.)
    b=np.minimum(472.,501.-.227*(x-471.))
    both=np.clip((b-y)/4.,.0,1.)*np.clip((y-400.)/5.,.0,1.)
    # Exclude the far shoulder and the small transparent hair behind the upper bevel.
    limit=404.+.263*abs(x-507.)
    ref*=np.clip((y-limit+3.5),.0,1.)[:,:,None]
    if i==16:
        # Clear a doubled crest on the crossing.
        top=np.clip((413.-y)/2.,.0,1.)*np.clip((y-393.)/4.,.0,1.)*np.clip((x-496.)/4.,.0,1.)*np.clip((524.-x)/3.,.0,1.)
        sky=np.array([245,233,241,255.])
        edge=np.clip(.5+(y-(406.46-.028*(x-500.)))*k,.0,1.)
        dst+=top[:,:,None]*(edge[:,:,None]*sky-dst)
    if 16<=i<=20:
        # The shadow expands below the belly, then splits around the nearest lock.
        z=np.clip((x-478.)/10.,.0,1.)*np.clip((536.-x)/9.,.0,1.)
        v=y-(456.-.31*(x-490.))
        aa=np.clip((v+5.)/3.,0.,1.)*np.clip((477.-y)/5.,.0,1.)
        if i==16:
            cover=np.clip(.5+(454.+.298*(x-479.)-y)*k,0.,1.)
        else:
            cover=np.clip(.5+(468.+(i-17)*10.+.071*(x-481.)-y)*k,0.,1.)
        dark=np.array([153.,132.,178.,255.])
        high=np.array([222.,203.,232.,255.])
        light=np.clip(.5+(455.+max(0,i-18)*8.4-.56*(x-481.)-y)*k,0.,1.) if i>=19 else np.zeros_like(aa)
        if i in (19,20):
            light=np.maximum(light,np.clip(.5+(464.2+6.*(i-19)-.139*(x-525.)-y)*k,.0,1.))
            light*=np.clip(.5+(x-512.+(y-464.)*.622)*k,.0,1.)
            aa*=np.clip((y-452.)/2.,0.,1.)
            if i==20:
                light=np.maximum(light,np.clip(.5+(469.6-.55*(x-481.)-y)*k,.0,1.))
        if i in (16,17):
            z*=np.clip((528.-x)/12.,0.,1.)
        shade=dark+(high-dark)*light[:,:,None]
        cel=shade*cover[:,:,None]
        mask=(z*aa)[:,:,None]
        dst+=mask*(cel-dst)
    sharp=ref+dst*(1.-ref[:,:,3:4]/255.)
    dst+=(sharp-dst)*(both*w0)[:,:,None]
    a[y0:y1,x0:x1]=np.uint8(np.clip(dst+.5,0,255))
    return a

def halfsheet(folder):
    out=new(folder)
    p=SCRATCH/'threads'
    still0=read(p/'06.png')
    clean=[]
    panels=[]
    for i in range(11,20):
        seq=[read(p/('%02d.png'%k)) for k in [2*i,2*i+1,2*i+2]]
        b=mend(seq[1].copy(),still0,i)
        seq.insert(2,b)
        clean.extend([naive(seq[0]),naive(b)])
        panels.append(np.hstack([naive(a)[349:576,260:523] for a in seq]))
    for j in (0,5):still(out/('mend%d.png'%j),np.vstack(panels[j:j+5]))
if __name__=='__main__':halfsheet(SCRATCH/'sewing')
