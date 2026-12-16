"""Evaluate exposure timing, bidirectional interpolation and optical print errors in animated cels."""
from billow import *

GRID=size(1024)
def grid(res):
    h,w=res[::-1]
    return np.indices((h,w),np.float32)[::-1].transpose((1,2,0)).copy()
def fetch(a,pos,area=False):
    return cv.remap(a,pos,None,cv.INTER_LINEAR if area else cv.INTER_CUBIC,borderMode=cv.BORDER_REFLECT)
def length(a):return np.sqrt((a*a).sum(-1))
def blur(im,r):return cv.GaussianBlur(im,(0,0),r)
def luma(frame):
    # Give the silhouette as much weight as ink lines. Keep dark sleeves distinct from void.
    return (.744*cv.cvtColor(frame,cv.COLOR_RGBA2GRAY)+.217*frame[:,:,3]).astype('uint8')
def estimate(a,b,option=0):
    if option==2:
        return cv.calcOpticalFlowFarneback(a,b,None,.551,8,33,7,7,1.52,0)
    f=cv.DISOpticalFlow_create(cv.DISOPTICAL_FLOW_PRESET_MEDIUM)
    f.setFinestScale(0)
    f.setGradientDescentIterations(33)
    f.setPatchSize(12 if option else 8)
    f.setPatchStride(4 if option else 3)
    f.setVariationalRefinementIterations(9)
    f.setUseSpatialPropagation(True)
    f.setUseMeanNormalization(option==0)
    x=f.calc(a,b,None)
    return x
def projected(a,b,x,F,B):
    v=fetch(B,x+F,True)
    one=length(v+F)
    detail=np.abs(a.astype(np.float32)-fetch(b,x+F).astype(np.float32))
    rho=1./(1.+one*.16+detail*.028)
    return rho

def rays(a,b,est=0):
    m,n=map(lambda t:fit(luma(t),GRID),(a,b))
    f,g=estimate(m,n,est),estimate(n,m,est)
    x=grid(GRID)
    q1=projected(m,n,x,f,g)
    q2=projected(n,m,x,g,f)
    move=(f-g)*.25
    for i in range(4):
        s=fetch(f,x-move,True)
        e=fetch(g,x+move,True)
        ca=fetch(q1,x-move,True)[:,:,None]
        cb=fetch(q2,x+move,True)[:,:,None]
        u=.5*(s*ca-e*cb)/np.maximum(.001,ca+cb)
        move=blur(move*.27+u*.73,[2.74,2.1,1.16,.54][i])
    ca=fetch(q1,x-move,True)
    cb=fetch(q2,x+move,True)
    mat=np.dstack([move,ca,cb]).astype(np.float32)
    return mat
def paper(a,b,tween,kind=1):
    res=a.shape[1::-1]
    x=grid(res)
    k=res[0]/1024.
    adjusted=cv.resize(tween,res,interpolation=cv.INTER_CUBIC) if k!=1. else tween
    u=adjusted[:,:,:2]*k
    w0,w1=np.maximum(.017,adjusted[:,:,2]),np.maximum(.017,adjusted[:,:,3])
    left=fetch(a,x-u).astype(np.float32)
    right=fetch(b,x+u).astype(np.float32)
    if kind==0:
        return ((left+right)*.5+.5).astype(np.uint8)
    gap=blur(np.abs(left-right).max(-1),1.62*k)
    # Optical errors localize to disocclusions. Prefer a specific plate, keep a razor thin border.
    contrast=blur((w1-w0)/(w1+w0),2.6*k)
    z=.37+3.1*np.clip(gap/84.,.0,1.)
    bias=np.tanh((contrast-.083)*z)
    mix=.5+.498*bias
    color=(1.-mix[:,:,None])*left+mix[:,:,None]*right
    alpha=color[:,:,3].copy()/255.
    sharp=alpha*alpha*(3.-2.*alpha)
    sharp=alpha*.47+sharp*.53
    color=color*(sharp/np.maximum(alpha,.001))[:,:,None]
    return np.clip(color+.5,0,255).astype(np.uint8)

def naive(a):
    bg=np.array([27,19,48],np.float32)
    return np.clip(a[:,:,:3]+(1.-a[:,:,3:4]/255.)*bg+.5,0,255).astype('uint8')
def proofs(root,idx):
    p=new(root)
    s=studio(GRID)
    with Library() as r:
        aa=Air(s,r)
        keys=[]
        for i in range(33):
            aa.mix(i)
            keys.append(s.pixels('sleeve',4))
    frames=[]
    for i in idx:
        a=keys[i]
        b=keys[(i+1)%len(keys)]
        frames.append((str(i)+'-A',naive(a)))
        for j in range(3):
            z=rays(a,b,j)
            mid=paper(a,b,z)
            frames.append((str(i)+'-'+str(j),naive(mid)))
            still(p/('t%02d-%d.png'%(i,j)),naive(mid))
        frames.append((str(i)+'-B',naive(b)))
    pp=[(i,f[155:,238:665]) for i,f in frames]
    board(p/'test.jpg',pp,272,5)
    board(p/'fabric.jpg',[(i,f[295:,636:]) for i,f in frames],214,5)
if __name__=='__main__':
    cv.setNumThreads(4)
    proofs('v215/inbetween',[0,5,9,12,13,14,18,25,32])
