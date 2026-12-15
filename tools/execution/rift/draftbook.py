"""Adjacent drawings in stress tests at the hand, eyelid, crossing and ends of hair."""
from loom import *

def study():
    p=new(SCRATCH/'threads')
    cv.setNumThreads(4)
    s=studio(GRID)
    with Library() as r:
        a=Air(s,r)
        cels=[]
        for i in range(33):
            a.mix(i)
            cels.append(s.pixels('sleeve',4))
    for i,a in enumerate(cels):
        b=cels[(i+1)%33]
        still(p/('%02d.png'%(2*i)),a)
        z=rays(a,b,1)
        c=paper(a,b,z)
        still(p/('%02d.png'%(2*i+1)),c)
        print(i,'dx95',np.round(np.quantile(length(z[155:550,240:530,:2]),.96),2),flush=True)
    return p
def sheets(p):
    for label,x,y,u,v,n in [('hair',215,147,581,572,6),('eyes',650,118,992,333,6),('coat',668,366,1024,576,6)]:
        board(p/(label+'.jpg'),[(i,naive(read(p/('%02d.png'%(i*2+1)))[y:v,x:u])) for i in range(33)],223,n)
def tempo(p):
    drawings=[naive(read(p/('%02d.png'%i))) for i in range(66)]
    with writer(p/'weave.mp4',(1536,432),crf=11) as emit:
        left=[fit(drawings[i],size(768)) for i in range(66)]
        right=[left[i//2*2] for i in range(66)]
        for i in range(66*4):emit(np.hstack([left[i%66],right[i%66]]))
if __name__=='__main__':
    p=study()
    sheets(p)
    tempo(p)
