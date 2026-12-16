"""Compare the number of drawings in a single camera move. 24 Hz, no shake."""
from squall import *

def play(s,r,a,v=5,scale=None):
    img=a if s.size==a.shape[1::-1] else cv.resize(a,s.size,interpolation=cv.INTER_AREA)
    return halation(s,r,img,v)

def judge():
    s=film.studio((1280,720))
    out=SRC/'v279/pressure'
    with ExitStack() as stack:
        old=stack.enter_context(Frames(SRC/'v278/camera/current.mp4'))
        one=stack.enter_context(writer(out/'ones.mp4',s.size))
        pair=stack.enter_context(writer(out/'pair.mp4',(1920,540)))
        slow=stack.enter_context(writer(out/'half.mp4',(1920,540),12))
        for r,a in burst(84,128):
            t=r['t']
            rgb=play(s,r,a)
            one(rgb)
            strip2=strip([old[t],rgb],['V278  /  2      F%03d'%t,'V279  /  1      F%03d'%t],1920)
            pair(strip2)
            slow(strip2)

if __name__=='__main__':judge()
