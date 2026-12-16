"""H3 only connects the two existing performance plates. No scenery in the guides."""
from pathlib import Path
import sys
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent/'dawn'))
import take

def keys():
    import av,numpy as np
    from cinema import still,video,SRC
    out=SRC/'v307/keys'
    out.mkdir(exist_ok=True,parents=True)
    end=next(a for i,a in enumerate(video(SRC/'v164/clean/fathom.mkv')) if i==35)
    with av.open(str(SRC/'v304/actor.mkv')) as c:
        c.streams.video[0].thread_type='AUTO'
        a=next(f.to_ndarray(format='rgba').astype(np.float32) for i,f in enumerate(c.decode(video=0)) if i==120)
    green=np.median(end[:80:4,::5],axis=(0,1))
    start=np.uint8(a[:,:,:3]*(a[:,:,3:]/255)+green*(1-a[:,:,3:]/255)+.5)
    for name,im in [('aloft',start),('astern',end)]:
        if not (out/(name+'.png')).exists():still(out/(name+'.png'),im)
if __name__=='__main__':
    take.HERE=take.render.HERE=take.plates.HERE=here
    keys()
    take.main()
