"""Frame lists for the performance reels and the theatrical cut. 24 frames/s from 000."""
from cinema import Studio,SRC,WORK,ROOT,cv,np,writer,still,board,ffrun
from night import Night
from prologue import Opening,OPENING,SHORE
from plateset import Rushes
import crystal,windup,climax
import sweep
import argparse,csv,sys
from pathlib import Path
from contextlib import ExitStack
from typing import NamedTuple

class Cue(NamedTuple):
    action:str
    cel:int
    shot:str
    source:int

def breakdown(revision=1):
    from pickup import order,glance
    cues=[Cue('entry',f,name,n) for f,(name,n) in enumerate(order(revision))]
    cues.extend(Cue('crystal',k,'temper',k) for k in range(17))
    name,observe=glance(revision)
    cues.extend(Cue('crystal',17+i,name,n) for i,n in enumerate(observe))
    cues.extend(Cue('crystal',38+i,'resolve',i) for i in range(17))
    span=windup.spiral(revision)
    cues.extend(Cue('windup',i,name,n) for i,(name,n) in enumerate(span))
    if revision>=27:
        from reveal import STOP
        cues[133:139]=[Cue('windup',k-2,'crossing',n) for k,n in enumerate(STOP)]
    final=climax.stroke() if revision<6 else sweep.cuts(revision-5)
    cues.extend(Cue('strike',f,name,n) for f,(name,n) in final.items())
    return cues

def listout(out,cues):
    with open(out,'w',encoding='utf-8',newline='') as f:
        w=csv.writer(f)
        w.writerow(('frame','action','cel','shot','source'))
        for i,c in enumerate(cues):w.writerow([i,*c])
    last=None
    for i,c in enumerate(cues):
        if c.shot!=last:
            print(i,c.shot,flush=True)
            last=c.shot
    print(len(cues),'end',flush=True)

class Reel:
    def __init__(self,size=(960,540),refine=0.,revision=1):
        self.rev=revision
        self.s=s=Studio(*size)
        self.sky=Night(s)
        self.sky.arc=revision
        self.rush=Rushes(s,refine)
        self.rush.inked=revision if revision>=41 else 0
        self.opening=Opening(s,self.sky,self.rush,refine,2,recut=revision>=2)
        self.opening.edition=revision
        self.opening.takes=[(c.shot,c.source) for c in breakdown(revision) if c.action=='entry']
        self.prop=crystal.Crystal(s)
    def close(self):
        if hasattr(self.sky,'spray'):self.sky.spray.close()
        if hasattr(self.sky,'crownfx'):self.sky.crownfx.close()
        self.opening.omen.close()
        self.rush.close()
    def frame(self,cue,*,plain=False,plates=False):
        tag,k,name,n=cue
        if tag=='entry':
            return self.opening.frame(k,reflection=.927,plain=plain,plates=plates)
        if tag=='crystal':
            return crystal.take(self.s,self.sky,self.prop,self.rush,k,variant=1,plain=plain,revision=self.rev)
        if tag=='windup':
            return windup.bend(self.s,self.sky,self.rush,k,name,n,plain=plain,revision=self.rev,prop=self.prop)
        if tag=='strike':
            result=climax.shot(self.s,self.sky,self.rush,k,name,n,clean=plain,surge=max(0.,min(3,self.rev-2)),trial=max(0,self.rev-5))
            return result[1 if plain else 0]
        raise ValueError(cue)

def proof(a):
    if a.width%32:raise ValueError('Use an even 16:9 frame, e.g. --width 1536 or 1920')
    out=Path(a.dest)
    out.mkdir(parents=True,exist_ok=False)
    cues=breakdown(a.rev)
    listout(out/'cut.csv',cues)
    reel=Reel((a.width,a.width*9//16),a.refine,a.rev)
    stills=[]
    last=None
    with ExitStack() as stack:
        film=stack.enter_context(writer(out/'show.mp4',reel.s.size,crf=a.quality))
        if a.acting:clean=stack.enter_context(writer(out/'acting.mp4',reel.s.size,crf=a.quality))
        for i,cue in enumerate(cues):
            if i<a.start or i>=a.stop:continue
            if last!=cue.shot:print('at',i,cue,flush=True)
            img=reel.frame(cue)
            film(img)
            if a.acting:clean(reel.frame(cue,plain=True))
            if i%a.interval==0 or last!=cue.shot or i==len(cues)-1:
                still(out/'frames'/f'{i:03}.png',img)
                stills.append((f'{i} {cue.shot}',cv.resize(img,(368,207),interpolation=cv.INTER_AREA)))
            last=cue.shot
    reel.close()
    board(out/'overview.jpg',stills,261,6)
    if a.slow:ffrun('-i',out/'show.mp4','-vf','setpts=3*PTS','-r','24','-c:v','libx264','-crf','14',out/'slow.mp4')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest')
    p.add_argument('--width',type=int,default=960)
    p.add_argument('--rev',type=int,default=1)
    p.add_argument('--refine',type=float,default=0.)
    p.add_argument('--start',type=int,default=0)
    p.add_argument('--stop',type=int,default=9999)
    p.add_argument('--interval',type=int,default=6)
    p.add_argument('--quality',type=int,default=13)
    p.add_argument('--slow',action='store_true')
    p.add_argument('--acting',action='store_true')
    proof(p.parse_args())
