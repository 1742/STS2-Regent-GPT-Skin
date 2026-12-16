"""A/B proof of inked drawings, v258 movement at the same clock. Magenta/green difference = contour displacements."""
from exposure import *
def reg():
    s=film.studio((960,540))
    out=SRC/'v264/arc'
    proof=[]
    with Library() as lib,writer(out/'clean.mp4',s.size) as put,writer(out/'pair.mp4',(1920,540)) as pair:
        for f in range(53,102):
            frame=at('C',f)
            old=paint(s,lib,frame)
            new=paint(s,lib,frame,clean(f)) if clean(f) else old
            a,b=roll(f,old),roll(f,new)
            put(b)
            pair(strip([a,b],['C '+str(f),'C + REPAIR '+str(f)],1920))
            if clean(f) and f not in (72,74,76,78,80):
                x,y=old[:,:,3],new[:,:,3]
                ink=np.mean(np.abs(x.astype(np.float32)-y))/2.55
                diff=cv.merge((y,x,y))
                print('C%d  matte change %.2f percent'%(f,ink))
                proof.append(strip([a,b,diff],[str(f),'CLEAN','REG'],1200))
    still(out/'register.jpg',np.vstack(proof))
if __name__=='__main__':reg()
