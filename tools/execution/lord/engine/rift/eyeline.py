"""Independent correspondence and cyclic seam measurements in a 1024 x 576 gate."""
from atelier import *
FEATURES={
    'eye':(791,217,29,22),'small_eye':(712,255,22,17),'lapel':(836,134,35,35),
    'ear':(930,219,29,21),'chin':(776,339,27,16),'mouth':(762,302,15,10),
    'nose':(737,280,8,9),'brow':(772,186,22,14),'horn':(612,61,32,34),
    'tassel':(874,293,20,21),'fringe':(800,185,19,18),
    'shoulder':(793,378,28,26),'badge':(906,475,32,32),'joint':(654,452,28,15),
    'fingers':(669,381,29,21),'end':(741,363,21,17),'grip':(562,417,43,34),
    'hole':(506,435,22,21),'facet':(323,484,21,22),'tip':(180,518,22,22)}
NORMS=['eye','small_eye','lapel','ear','chin','mouth','nose']
def match(a,b,x,y,w,h,reach=57,guess=(0,0)):
    model=a[y-h:y+h+1,x-w:x+w+1]
    i=max(0,x+int(guess[0])-w-reach)
    j=max(0,y+int(guess[1])-h-reach)
    q=b[j:y+int(guess[1])+h+reach+1,i:x+int(guess[0])+w+reach+1]
    result=cv.matchTemplate(q,model,cv.TM_CCOEFF_NORMED)
    _,val,_,(dx,dy)=cv.minMaxLoc(result)
    def fit1d(points,idx):
        if idx==0 or idx+1>=len(points):return 0.
        a0,a1,a2=points[idx-1:idx+2]
        return .5*(a0-a2)/min(-.00001,float(a0-2*a1+a2))
    ax=fit1d(result[dy,:],dx)
    ay=fit1d(result[:,dx],dy)
    return (i+w+dx+ax-x,j+h+dy+ay-y,val)

def gray(im):
    return cv.cvtColor(fit(im,size(1024)),cv.COLOR_RGB2GRAY)
def track(plate,im,reach=57):
    data={}
    b=gray(im)
    for name,(x,y,w,h) in FEATURES.items():
        guess=(0,0)
        radius=reach
        if name in ['mouth','nose','brow','fringe']:
            guess=np.mean([data[n][:2] for n in ('eye','small_eye','chin','lapel')],axis=0)
            radius=10
        if name in ('hole','facet','tip'):
            guess=data['grip'][:2]
            radius=18
        data[name]=match(plate,b,x,y,w,h,radius,guess)
    return data

def register(r,shot,ref='halcyon',reach=57):
    pts=gray(r.frame(ref,0))
    length=r.sources.get(shot)
    if length is None:r.frame(shot,0)
    frames=r.sources[shot if isinstance(shot,Path) else footage(shot)].length
    res=[track(pts,r.frame(shot,i),reach) for i in range(frames)]
    return {name:np.array([d[name] for d in res]) for name in FEATURES}

def save_fit(path,fit):
    with open(path,'w',encoding='utf8',newline='') as f:
        w=csv.writer(f)
        w.writerow(['n']+[x+'_'+y for x in fit for y in ['x','y','corr']])
        for i,arr in enumerate(zip(*fit.values())):
            w.writerow([i]+[round(float(v),5) for row in arr for v in row])

def read_fit(path):
    q=np.genfromtxt(path,names=True,delimiter=',')
    return {name:np.array([q[name+'_'+k] for k in ['x','y','corr']]).T for name in FEATURES}

def describe(fit,subset=None):
    print('mark           dx[min,max]    dy[min,max]     minCorr   seam dx/dy')
    for name in subset or fit.keys():
        x,y,q=fit[name].T
        print('%-11s  %6.2f %6.2f  %6.2f %6.2f     %5.2f     %+.1f %+.1f'%(
            name,x.min(),x.max(),y.min(),y.max(),q.min(),x[-1]-x[0],y[-1]-y[0]))
def seam(scene,span=1):
    diffs=[]
    last=None
    for i,a in enumerate(video(scene)):
        a=fit(a,size(768))
        if i==0:first=a
        else:diffs.append(cv.absdiff(last,a).mean())
        last=a
    d=cv.absdiff(last,first).mean()
    print('tail',np.round(diffs[-4:],2),'edge',round(d,2),'next',np.round(diffs[:4],2),
          'q10/q50/q90',np.round(np.quantile(diffs,[.1,.5,.9]),2))

if __name__=='__main__':
    cv.setNumThreads(2)
    for shot in sys.argv[1:]:
        print(shot)
        with Library() as r:raw=register(r,shot)
        save_fit(SCRATCH/(shot+'-motion.csv'),raw)
        describe(raw)
        seam(footage(shot))
