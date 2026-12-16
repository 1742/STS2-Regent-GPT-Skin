"""Examine the clear negative, lock front/back and full camera together."""
from stage import *
from dress import *
from dailies import band
def waist(a,t,r):
    if t>=86:
        g=Gate(r)
        ox,oy=g.origin
        R=g.ru
    else:
        ox,oy,R=table({80:(1043,928,47),83:(985,804,55),85:(960,810,60)},t)
    w,h=960,540
    scale=R*11.89/w
    left=ox-4.24*R
    y=min(oy-1.722*R,HD[1]-scale*h)
    return cv.warpAffine(flatten(a),np.array([[scale,0,left],[0,scale,y]]),
            (w,h),flags=cv.WARP_INVERSE_MAP|cv.INTER_CUBIC)
def compare(tag,publish=False):
    s=film.studio(HD);rs=timing(LOCK);prepare()
    out=TAIL/'proof' if publish else TMP
    pic=[]
    with Reel({'pleat':HEM}) as lib,writer(out/(tag+'.mp4'),(1920,1140),24,12) as put:
        for (t,a),(_,before) in zip(reel(80,128,LOCK),reel(80,128,PRE),strict=True):
            r=rs[t];b=grade(costume(s,lib,r,a),t)
            shots=[]
            for z,nm,flag in [(before,'v287',False),(b,'v289',True)]:
                shots.append(np.vstack([cv.resize(flatten(z),(960,540),interpolation=3),
                          band(960,nm,'后腰',t,flag),waist(z,t,r)]))
            put(np.hstack(shots))
            if t in [87,89,96,102,105,109,111,112,113,116,121,128]:
                pic.append((t,flatten(b)[max(0,round(table(BELT,t)[1]-312)):max(0,round(table(BELT,t)[1]-312))+688,410:]))
            if t in [85,86,87,88,89,101,102,103,104,105,108,109]:
                still(TMP/(tag+'-far'+str(t)+'.jpg'),flatten(b)[675:,600:1920])
    proof(tag+'-poses',[(t,cv.resize(im,(650,243))) for t,im in pic],2,584)
if __name__=='__main__':compare(sys.argv[1],'publish' in sys.argv)
