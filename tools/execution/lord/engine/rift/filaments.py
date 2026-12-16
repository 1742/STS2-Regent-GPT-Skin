"""Cyclic exposure list and a separate set of overlays for the wind's swiftest turn."""
from tuck import *
PIECE=range(11,20)
INDEX=sum(([float(i),i+.5] if i in PIECE else [float(i)] for i in range(33)),[])
assert len(INDEX)==42 and INDEX[-1]==32.
CYCLE=len(INDEX)*2
def draw(s,r,out,refine,offset=0):
    aa=Air(s,r,refine)
    full=[]
    for i in range(33):
        aa.mix(i,late=offset)
        full.append(s.pixels('sleeve',4))
    for idx,k in enumerate(INDEX):
        i=int(k)
        frame=full[i]
        if k!=i:
            b=full[(i+1)%33]
            mid=paper(frame,b,rays(frame,b,1))
            frame=mend(mid,full[3],i)
        still(out/('%02d.png'%idx),bevel(frame.copy(),full[0],idx))
def build(p,width=1920,refine=.88,offset=0):
    out=new(p)
    cv.setNumThreads(5)
    s=studio(size(width))
    with Library() as r:draw(s,r,out,refine,offset)
    with (out/'exposures.csv').open('w',newline='',encoding='utf8') as f:
        c=csv.writer(f)
        c.writerow(['frame','drawing','wisp','draft','to_wisp','to_draft'])
        for i,t in enumerate(INDEX):
            j=int(t)
            n=(j-offset)%33
            last=[HEAD[j+1],CAPE[(n+1)%33]] if t>j else ['','']
            c.writerow([i*2,t,HEAD[j],CAPE[n],*last])
    return out
def see(p):
    stills=[read(p/('%02d.png'%i)) for i in range(len(INDEX))]
    with writer(p/'air.mp4',size(1280)) as emit:
        for t in range(CYCLE*3):
            emit(fit(naive(stills[t//2%len(INDEX)]),size(1280)))
    for tag,indices,top,bottom,left,right in [
       ('thread',list(range(11,31)),325,575,255,591),
       ('breeze',list(range(39,42))+list(range(6)),149,531,211,636),
       ('cheek',list(range(0,41,2)),163,371,614,940)]:
        box=lambda a:naive(fit(a,size(1024)))[top:bottom,left:right]
        board(p/(tag+'.jpg'),[(i,box(stills[i])) for i in indices],260,5 if tag=='thread' else (3 if tag=='breeze' else 6))

if __name__=='__main__':
    p=build(SCRATCH/'hem-a')
    see(p)
