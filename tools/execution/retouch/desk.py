from pathlib import Path
import sys
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'aurora'))
from answer import *
from scipy.interpolate import PchipInterpolator, CubicSpline
OLD=SRC/'v285'
TEST=SRC/'v286'
TMP=TEMP.parent/'retouch'
TMP.mkdir(exist_ok=True,parents=True)
def reel(first=0,last=128,src=OLD):
    for t,a in enumerate(read_rgba(src/'master/actor.mkv',first,last),first):yield t,a
def table(d,t):
    x=sorted(d)
    return PchipInterpolator(x,[d[i]for i in x])(t) if t not in d else np.array(d[t],float)
def points(p):
    return np.array(p,float).reshape(-1,2)
def sweep(p,num=48):
    p=points(p); d=np.r_[0,np.linalg.norm(np.diff(p,axis=0),axis=1).cumsum()]
    return CubicSpline(d,p,bc_type='natural')(np.linspace(0,d[-1],num))
def proof(name,parts,cols,w):
    imgs=[]
    for t,a in parts:
        h=round(a.shape[0]*w/a.shape[1])
        im=cv.resize(a,(w,h),interpolation=cv.INTER_AREA)
        cv.putText(im,str(t),(6,18),0,.52,(255,207,113),1,cv.LINE_AA)
        imgs.append(im)
    while len(imgs)%cols:imgs.append(np.zeros_like(imgs[-1]))
    still(TMP/(name+'.jpg'),np.vstack([np.hstack(imgs[i:i+cols])for i in range(0,len(imgs),cols)]))
