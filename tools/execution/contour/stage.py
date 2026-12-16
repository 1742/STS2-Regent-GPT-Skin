"""Lord: local corrective animation. All drawings use the original 1920x1080 gate."""
from pathlib import Path
import sys
HERE=Path(__file__).resolve().parent
sys.path[:0]=[str(HERE.parent/'retouch'),str(HERE.parent/'aurora')]
from desk import *
import desk
TMP=TEMP.parent/'contour'
desk.TMP=TMP
TMP.mkdir(exist_ok=True,parents=True)
LOCK=SRC/'v285'
PRE=SRC/'v287'
HANDS=SRC/'v288'
TAIL=SRC/'v289'
def outboard(points,w=1200):
    proof('board',points,2,w//2)
def bez(a,b,c,d,n=27):
    t=np.linspace(0,1,n)[:,None];u=1-t
    return u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d
def chain(q,soft=.15,closed=False):
    """Rounded drawing knots. The corner radius is local to each bone."""
    q=np.array(q,dtype=float).reshape(-1,2)
    m=len(q)
    if np.isscalar(soft):soft=[soft]*m
    result=[]
    for i,p in enumerate(q):
        if (not closed and (i==0 or i==m-1)) or soft[i]==0:
            result.append([p]);continue
        # Quadratic corner in the tangent polygon
        a,b=q[i-1]-p,q[(i+1)%m]-p
        l=np.linalg.norm(a);r=np.linalg.norm(b)
        dist=min(l,r)*soft[i]
        a=a*dist/max(l,1.e-6);b=b*dist/max(r,1.e-6)
        t=np.linspace(0,1,11)[:,None]
        result.append(p+(1.-t)**2*a+t*t*b)
    return np.vstack(result)
def ribbon(q,profile):
    q=np.asarray(q,dtype=float)
    edge=np.gradient(q,axis=0)
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
    r=np.interp(d/max(d[-1],1e-6),*zip(*profile))*.5
    vector=edge[:,::-1]*np.array([-1.,1.])*(r/np.maximum(1.e-7,np.linalg.norm(edge,axis=1)))[:,None]
    return np.vstack([q+vector,(q-vector)[::-1]])
class Page:
    """Local vector exposure at high sampling, returned as premultiplied RGBA."""
    def __init__(self,rect,k=4):
        x0,y0,x1,y1=map(int,rect)
        self.xy=np.array([x0,y0])
        self.rect=np.s_[y0:y1,x0:x1]
        self.k=k
        self.wh=(x1-x0,y1-y0)
        self.canvas=np.zeros(((y1-y0)*k,(x1-x0)*k,4),'uint8')
    def coords(self,q):
        return np.rint((np.asarray(q)-self.xy+.5)*self.k-.5).astype(np.int32)
    def fill(self,q,col):
        cv.fillPoly(self.canvas,[self.coords(q)],(*col,255),cv.LINE_AA)
    def stroke(self,q,col,w=1.25,close=False):
        xy=self.coords(q)
        cv.polylines(self.canvas,[xy],close,(*col,255),max(1,int(np.rint(self.k*w-.6))),cv.LINE_AA)
    def accent(self,q,col,w,asym=.37):
        self.fill(ribbon(q,[(0,0),(asym,w),(1,0)]),col)
    def read(self):
        return cv.resize(self.canvas,self.wh,interpolation=cv.INTER_AREA)
    def expose(self,frame):
        frame[self.rect]=over(frame[self.rect],self.read())
def sheet(name,items,columns,w):
    proof(name,items,columns,w)
