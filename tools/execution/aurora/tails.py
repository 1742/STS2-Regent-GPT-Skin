"""v269. Audit the tail at acting speed. Both endings use the same camera.
The trial remains in initial cleanup irrespective of downstream retakes."""
from plume import *
def firstsheet():
    rows=schedule()
    # Preserve the original trial, before the final push-in and sleeve matte.
    lens=[(0,.821,-.052,.02,2.45),(4,1.004,-.012,.009,1.46),*DIVE[2:]]
    for r in rows:
        t=r['t']
        if t<45:
            if t in (21,22):r.update(shot='filigree',id=t-21)
            r['camera']=list(sample(lens,t))
        if t<=1:r['drawing']='v260/arrival'
        if 7<=t<=18:
            r['drawing']='v268/reach'+{7:'4b',8:'4b',9:'6',10:'6',11:'8b',12:'8b',13:'10',14:'10',15:'12',16:'12',17:'14',18:'14'}[t]
        if t in (21,22):r['drawing']='v260/lucent'
        if t in (32,33):r['drawing']='v260/catch'
        if 48<=t<=56:r['drawing']='v270/skim'+str(48+(t-48)//3*3)
        if t in (57,58):r['drawing']='v268/sight'
        if t in (59,60):r['drawing']='v268/cross'
        if t==61:r['drawing']='v266/wake'
        if 71<=t<=72:r['drawing']='v266/rise'
        if 73<=t<=74:r['drawing']='v266/brow'
        if 62<=t<=67:r['under']='hair'
        if 62<=t<=67:r['trial']=True
    return rows

def study():
    out=SRC/'v269'/'body'
    rows=firstsheet()
    size=(1280,720)
    s=film.studio(size)
    plates=selection(rows)
    develop(plates)
    tiles=[]
    with Reel(plates) as lib,writer(out/'weight.mp4',size) as put,writer(out/'trail.mp4',(1920,540),12) as two:
        for r in rows:
            t=r['t']
            fg=body(s,lib,r,.87)
            w=flatten(joined(fg,r))
            put(w)
            if t in [0,4,7,11,13,15,19,21,30,32,34,38,44,48,51,54,57,59,61,65,69,73,75,79,81,85,89,97,103,107,110,112,115,118,124,128]:tiles.append((t,w))
            if t>=103:
                two(strip([flatten(joined(fg,r,'follow')),w],['V / WITH TRAIN','V / CHECK'],1920))
    board(out/'weight.jpg',tiles,320,4)

if __name__=='__main__':study()
