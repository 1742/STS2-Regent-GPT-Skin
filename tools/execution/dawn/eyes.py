"""Align the head in the selected takes solely for inspection, respecting the original scale."""
from cinema import Studio,SRC,video,writer,still,smooth as S,cv,np
from climax import tracking
from edit import breakdown
from intake import CRADLE,RELEASE
from pathlib import Path
import argparse

def perch(n):
    length=S(-3.,25.,n)
    z=1.266-.25*length+.054*S(21.,29.,n)
    move=S(2.,22.,n)
    cam=dict(center=(.511-.003*move,.518-.017*move),roll=.063-.079*length,scale=z+.022*move)
    entry=breakdown(91)[35+n]
    x,y,u,v,a,b,*_=(CRADLE if entry.shot=='plenary' else RELEASE)[entry.source]
    s,t=tracking(cam,((u+a)/2.,(2.*y+1.5*(v+b))/5.))
    return int(s*1920),int(t*1080)

def proof(a):
    shots=[video(folder/(a.reel+'.mp4')) for folder in a.folder]
    cells=[]
    w,h=a.width,a.width*2//3
    with writer(a.out,(len(shots)*w,h),crf=9) as put:
        for n,frames in enumerate(zip(*shots)):
            if n>=29:break
            u,v=perch(n)
            strip=np.hstack([cv.getRectSubPix(frame,(w,h),(float(u),float(v))) for frame in frames])
            cv.putText(strip,str(n+35),(6,19),cv.FONT_HERSHEY_SIMPLEX,.58,(244,230,198),1,cv.LINE_AA)
            for i in range(a.hold):put(strip)
            if n in (0,5,7,13,17,20,22,23,24,28):
                cells.append(cv.resize(strip,(len(frames)*310,207),interpolation=cv.INTER_AREA))
    still(a.out.with_suffix('.jpg'),np.vstack(cells))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('out',type=Path)
    p.add_argument('folder',nargs='+',type=Path)
    p.add_argument('--width',type=int,default=480)
    p.add_argument('--hold',type=int,default=4)
    p.add_argument('--reel',default='show')
    proof(p.parse_args())
