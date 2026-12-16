"""v282. Retain the photographed face, let the forearm and the silk travel.
No face interpolation. All shapes are in the original 1024x576 field.
"""
from whisper import *
ARC_KEYS=(47,49,50,52,53,56,58)
def still_face(r):
    t=r['t']
    # End the facial matte a little above the moving upper facet.
    if t<=50:low=318
    elif t<=53:low=291
    else:low=253
    return [(421,163),(479,151),(580,160),(632,194),
        (639,low+3),(563,low+12),(501,low+20),(429,low+4),(407,243)]

def merge_face(s,r,a,b,index=1):
    # Re-photograph only the eyelids, brows, fringe and nose. The fingers,
    # chin, both arms and fluttering ends are from the continuous take.
    if r['t']==58:return b
    q=still_face(r)
    mat=matte(q,s.size,affine(r,s.size),3.6)
    if index==2 and r['t']==56:
        # Match the last visible eyelid precisely up to the foreground facet.
        window=[(413,156),(635,155),(635,258),(410,277)]
        mat=matte(window,s.size,affine(r,s.size),1.4)
    return mix(b,a,mat)

def second(first=0,last=128,index=1):
    size=HD
    s=film.studio(size)
    bank={'whisper':list(SAMPLES.values())}
    with Reel(bank) as lib:
        for r,a in versions(first,last):
            t=r['t']
            if t in ARC_KEYS:
                row=drawing_row(r,ARC_KEYS)
                b=luminous(s,lib,row)
                out=merge_face(s,r,a,b,index)
                if t!=58:
                    row['head']=[r['drawing'],r.get('eyes')]
                row['match']=[r['shot'],r['id']]
                yield row,out
            else:yield r,a

def screen():
    d=SRC/'v282/camera'
    s=film.studio(HD)
    pair=(1920,540)
    with ExitStack() as stack:
        show=stack.enter_context(writer(d/'through.mp4',(1280,720),24,11))
        compare=stack.enter_context(writer(d/'duet.mp4',pair,24,12))
        slow=stack.enter_context(writer(d/'slow.mp4',pair,12,12))
        raw=stack.enter_context(Frames(SRC/'v278/camera/current.mp4'))
        for r,a in second():
            t=r['t']
            rgb=bent(s,r,a)
            show(cv.resize(rgb,(1280,720),interpolation=cv.INTER_AREA))
            if 30<=t<=83:
                comp=strip([raw[t],rgb],['V278  /  LOCK   F%03d'%t,'V282  /  GAZE   F%03d'%t],1920)
                compare(comp);slow(comp)
if __name__=='__main__':screen()
