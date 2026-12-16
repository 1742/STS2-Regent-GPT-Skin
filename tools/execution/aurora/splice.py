"""Round V. Conform original FFV1 sources with the IV cameras, no POV matte.
Frame numbers are aligned with v258 inside. B is 16 exposures ahead of C.
"""
import sys, json, math, argparse
from pathlib import Path
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'unsheathe'))
import projector as old
from projector import ROOT,SRC,film,studio,cv,np,Library,Frames,board,writer,still,sample,lin,S
TEMP=ROOT/'.godot/lord/aurora'
OUT=SRC/'v259'/'splices'
prev=film.shotfile
def specfile(name):
    p=HERE/'shots'/f'{name}.json'
    return p if p.is_file() else prev(name)
film.shotfile=specfile
def getedit(key):
    return json.loads((SRC/'v258/edit'/f'{key}.json').read_text('utf8'))
C,B=getedit('inside'),getedit('rain')
# First versions compared at speed. No synthetic frames, motion filters or flash.
MODES=('shoulder','release','follow')
PULL=[(109,1.94,.013,.306,-.82),(111,1.45,-.010,.155,-.55),
      (114,1.061,-.033,.023,-.05),(118,.91,-.039,.011,0),(124,.803,-.044,.02,0)]
def row(mode,t):
    if mode=='shoulder' and t>=89:
        u=t-16
        return B['shots'][u],sample(B['camera'],u),'B',u
    if mode=='release' and t>=106:
        u=max(91,t-16)
        return B['shots'][u],sample(B['camera'],u),'B',u
    if mode=='follow' and t>=109:
        u=max(95,t-16)
        return B['shots'][u],sample(PULL,t),'B',u
    return C['shots'][t],sample(C['camera'],t),'C',t

def outline(t,mode):
    if mode=='shoulder':
        y=sample(B['horizon'],t-16)
        x=lin(t-16,B['cut'][4])
    elif mode=='release' and t>=106:
        y=sample([(105,.453,.299),(108,.486,.123),(115,.547,.239)],t)
        x=lin(t,C['cut'][4])
    else:
        y=sample([(97,.476,.304),(105,.453,.299),(108,.473,.335),(112,.525,.238),(122,.547,.223)],t)
        x=lin(t,C['cut'][4])
    return y,x

def proof():
    s=film.studio((1024,576))
    start,stop=32,124
    with Library() as lib:
        for mode in MODES:
            path=OUT/(mode+'.mp4')
            lut=[]
            with writer(path,s.size,crf=14) as put:
                for t in range(start,stop+1):
                    shot,camera,ref,n=row(mode,t)
                    xy,q=outline(t,mode)
                    conf=dict(C,camera=[(0,*camera)],cut=[(97,109),*xy,False,[(0,q)]])
                    im=studio.render(s,lib,conf,t,shot)
                    lut.append(dict(frame=t-start,C=t,reference=ref,at=n,shot=shot,camera=camera))
                    put(im)
            path.with_suffix('.json').write_text(json.dumps(lut,indent=1),'utf8')
    together(start,stop)

def together(start,stop):
    from contextlib import ExitStack
    with ExitStack() as stack,writer(OUT/'join.mp4',(1536,864),crf=14) as put:
        parts=[stack.enter_context(Frames(OUT/(mode+'.mp4'))) for mode in MODES]
        source=stack.enter_context(Frames(SRC/'v258/edit/inside.mp4'))
        for t in range(start,stop+1):
            frames=[source[min(122,t)],*[p[t-start] for p in parts]]
            row=[]
            for frame,tag in zip(frames,('C / V258','1 / SHOULDER','2 / RELEASE','3 / FOLLOW')):
                tile=cv.resize(frame,(768,432),interpolation=cv.INTER_AREA)
                cv.rectangle(tile,(0,0),(176,24),(17,17,35),-1)
                cv.putText(tile,f'{tag}  {t:03}',(6,17),cv.FONT_HERSHEY_SIMPLEX,.46,(255,231,177),1,cv.LINE_AA)
                row.append(tile)
            put(np.vstack([np.hstack(row[:2]),np.hstack(row[2:])]))
if __name__=='__main__':proof()
