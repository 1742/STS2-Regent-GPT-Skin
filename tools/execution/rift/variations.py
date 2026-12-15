"""Sync review of the breakdowns. First a full sweep, then a fourfold exposure on 172–190."""
from flywheel import *

def studycut(folder,choices,width=848,Rig=Flywheel,silent=True,slow=4):
    p=new(SCRATCH/folder if '/' not in folder else folder)
    r=Rig(size(width),.88)
    base=width*9//16
    assert len(choices)==4
    columns=2
    try:
        arr=[]
        with writer(p/'quad.mp4',(2*width,2*base),crf=14) as to:
            for f in range(159,206):
                frames=[]
                for j,name in enumerate(choices):
                    r.assembly=name
                    if j and (f<179 or f>187):a=frames[0].copy()
                    else:a=(r.plain(f) if silent and f<206 else r.frameAt(f)).copy()
                    cv.rectangle(a,(0,0),(114,23),(8,10,23),-1)
                    cv.putText(a,'%d %s'%(f,name),(5,17),cv.FONT_HERSHEY_SIMPLEX,.45,(237,224,203),1,cv.LINE_AA)
                    frames.append(a)
                pair=np.vstack([np.hstack(frames[:2]),np.hstack(frames[2:])])
                if 172<=f<=190:arr.append(pair)
                to(pair)
            for image in arr:
                for j in range(slow):to(image)
        return p
    finally:r.close()
if __name__=='__main__':studycut('arm2',['baseline','delay','bend','punch'],768)
