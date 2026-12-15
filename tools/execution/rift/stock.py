"""Only shoot the new interval. First half and proofs are spliced from v156 without re-encoding."""
from opal import *
import hashlib
PULL=172
BREAK=294
SHIFT=14
BW=61
TURNIN=BREAK+BW
HOLD=TURNIN+36
EDIT='v200/floor'
SIZE=size(1920)
def inventory(stream,path):
    d=hashlib.sha256()
    for f,a in enumerate(video(path)):d.update(memoryview(np.ascontiguousarray(a)))
    stream.append(dict(name=path.name,frames=f+1,dimensions=a.shape[:2][::-1],sha256_rgb=d.hexdigest()))
def negative(folder=EDIT):
    p=new(folder)
    r=Ember(SIZE,.88)
    specs=[]
    try:
        with writer(p/'rift.mkv',SIZE) as color,writer(p/'acting.mkv',SIZE) as cel:
            for f in range(PULL,BREAK):
                if f%8==0:print(f)
                color(r.frameAt(f))
                cel(r.frameAt(f,True))
        keys=['frame','pose','contactX','contactY','guardX','guardY','tipX','tipY','slope','offset']
        with (p/'trace.csv').open('w',encoding='utf8',newline='') as out:
            csvout=csv.writer(out)
            csvout.writerow(keys)
            for f,t in times(r.beat).items():
                if t in r.marks:
                    row=[round(a,9) for a in (f,t,*r.marks[t][1:])]
                    csvout.writerow(row)
        rows=measure(r,172,294)
        register(p/'shutters.csv',rows)
        assert max(row['excess'] for row in rows)<.004
        assert r.beat=='cleave'
    finally:r.close()
    for n in ('rift','acting'):inventory(specs,p/(n+'.mkv'))
    (p/'notes.json').write_text(json.dumps(dict(first=PULL,last=BREAK-1,project='Lord',fps=24,
          route='Ember',refine=.88,media=specs),indent=2),'utf8')
    return p

def foot(f,track='film',folder=EDIT):
    acting=track=='acting'
    plate=track=='plates'
    path=MASTER/('acting.mkv' if acting else ('plates.mkv' if plate else 'lord.mkv'))
    if f<PULL:return path,f
    if f<BREAK:return SRC/folder/('acting.mkv' if acting else 'rift.mkv'),f-PULL
    return path,f-SHIFT
def foreground(lib,f,track='film',folder=EDIT):
    return lib.frame(*foot(f,track,folder))
def preview(path,width=1280,folder=EDIT):
    with writer(path,size(width)) as put,Library() as lib:
        for f in range(HOLD):put(fit(foreground(lib,f,'film' if f<TURNIN else 'plates',folder),size(width)))
if __name__=='__main__':
    p=negative()
    preview(p/'rush.mp4')
