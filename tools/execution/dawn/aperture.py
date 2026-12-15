"""Find edges of an original cel that could show inside the cinema image when rolled and scaled."""
import math
from cinema import np,cv,SRC,WORK
import edit
from collections import defaultdict

def nominal(cam):
    cx,cy=cam['center']
    cs,sn=math.cos(cam['roll']),math.sin(cam['roll'])
    sizes=[]
    for u in (0.,1.):
        for v in (0.,1.):
            x,y=(u-cx)*16/9.,v-cy
            sizes.append(max(2.*abs(x*cs+y*sn)*9./16,2.*abs(y*cs-x*sn)))
    return max(sizes)

def exposed(arr,center,mag,roll,**_):
    h,w,c=arr.shape
    cx,cy=center
    # Check actual foreground on the four film edges. A transparent border is fine.
    cc,ss=math.cos(roll)*mag,math.sin(roll)*mag
    ext=[]
    for j,pixels in enumerate([arr[0],arr[:,-1],arr[-1],arr[:,0]]):
        p=np.flatnonzero(pixels[:,1].astype('f')-pixels[:,0]<116)
        if len(p)==0:continue
        ones=np.ones(len(p))
        x=p+.5 if j%2==0 else ones*(w if j==1 else 0.)
        y=p+.5 if j%2 else ones*(h if j==2 else 0.)
        x-=w/2.
        y-=h/2.
        u=cx*w+cc*x-ss*y
        v=cy*h+ss*x+cc*y
        dist=np.minimum(np.minimum(u,w-u),np.minimum(v,h-v))
        where=dist>.35
        if np.any(where):ext.append(('TRBL'[j],int(np.sum(where)),round(float(dist.max()),2)))
    return ext

def audit(cues,revision=1):
    reel=edit.Reel((192,108),revision=revision)
    draw=reel.s.draw
    cuts=[]
    def check(shader,target,inputs,params,dtype='f1'):
        if target=='actor' and shader=='matte.frag':
            flaw=exposed(reel.rush.original,**params)
            if flaw:cuts.append((i,cue.shot,cue.cel,flaw))
        return draw(shader,target,inputs,params,dtype)
    reel.s.draw=check
    for i,cue in enumerate(cues):reel.frame(cue)
    reel.close()
    return cuts

if __name__=='__main__':
    import sys
    rev=int(sys.argv[1]) if len(sys.argv)>1 else 1
    flaws=audit(edit.breakdown(rev),revision=rev)
    table=defaultdict(list)
    for i,name,k,data in flaws:
        table[name].append((i,' '.join(f'{w}{n}:{p:g}' for w,n,p in data)))
    for name,rows in table.items():
        print(name,len(rows),'frames')
        print(' '.join(str(t)+'/'+s for t,s in rows))
    if not flaws:print('No exposed cut found')
