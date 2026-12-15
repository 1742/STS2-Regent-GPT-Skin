"""Compare the animated fingertips at normal size and a registered inspection crop."""
import argparse
from cinema import SRC, WORK, cv, np, writer, still, board
from edit import Reel,breakdown
from contextlib import ExitStack
from climax import tracking
from sweep import camera
from freehand import CUES

def cutaway(label,editions):
    out=SRC/label
    out.mkdir(exist_ok=False)
    r=Reel((1920,1080),.865,132)
    seq=breakdown(132)
    samples=[]
    with ExitStack() as f:
        triple=f.enter_context(writer(out/'three.mp4',(1920,720),crf=11))
        slow=f.enter_context(writer(out/'tips.mp4',(1536,768),crf=10))
        for i in range(224,257):
            frame=seq[i]
            name,n=frame.shot,frame.source
            cam=camera(frame.cel,name,n,127)
            zone=CUES[min(20,max(10,(n//2)*2))]
            u,v=tracking(cam,((zone[0]-29.)/1.875,(zone[1]+23.)/1.875))
            x,y=round(u*1920),round(v*1080)
            options=[]
            for rev in editions:
                if (not (234<=i<246)) and options:
                    options.append(options[0])
                    continue
                r.rev=rev
                full=r.frame(frame)
                clean=r.frame(frame,plain=True)
                options.append((full,clean))
            def area(rgb,w,h):
                return cv.resize(rgb[y-78:y+78,x-104:x+104],(w,h),interpolation=cv.INTER_CUBIC)
            if 233<=i<=246:
                proof=np.hstack([area(rgb,416,312) for rgb,raw in options])
                still(out/f'{i:03}.png',proof)
                if i in (234,236,238,240,242,244):samples.append((i,proof))
            pages=[np.hstack([cv.resize(el[m],(640,360),interpolation=cv.INTER_AREA) for el in options]) for m in (0,1)]
            triple(np.vstack(pages))
            if 231<=i<=250:
                clip=np.vstack([np.hstack([area(el[m],512,384) for el in options]) for m in (0,1)])
                for _ in range(6):slow(clip)
    still(out/'proof.jpg',np.vstack([pic for n,pic in samples]))
    r.close()

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('label')
    p.add_argument('versions',nargs=3,type=int)
    a=p.parse_args()
    cutaway(a.label,a.versions)
