"""Conform the film-only edition from 24 fps lossless elements."""
from pathlib import Path
from cinema import WORK, SRC, read, board, video, cv, np
from export import encode, validate
from resonance import load,save,CELL
import argparse

def pipeline(a):
    source=a.master
    b=a.bookends
    overture=a.overture or b
    pocket=a.pledge or b
    wide=a.wide or b
    sky=a.newsky or source
    pigment=a.imprint or b
    tail=[
        (b/'promise.mkv',0,102), # negative 36 + 66
        (pocket/f'pledge-{a.edition}.mkv',0,29),
        (wide/'farewell.mkv',0,56)]
    film=[(overture/'prologue.mkv',0,65),(source/'scene.mkv',17,175),
        (sky/'scene.mkv',175,280),(pigment/'imprint.mkv',0,61),*tail]
    clean=[(overture/'watch.mkv',0,22),(source/'actor.mkv',0,175),
        (sky/'actor.mkv',175,317),(b/'promise-actor.mkv',0,102),
        (pocket/f'clean-{a.edition}.mkv',0,29),(wide/'farewell-actor.mkv',0,56)]
    if a.newsky is None:
        film[1:3]=[(source/'scene.mkv',17,280)]
        clean[1:3]=[(source/'actor.mkv',0,317)]
    if a.coda:
        c=(a.coda/f'tail-{a.flock}.mkv',0,36)
        film.append(c)
        tail.append(c)
        clean.append((a.coda/f'hand-{a.flock}.mkv',0,36))
    return film,tail,clean

def splice(a):
    film,tail,clean=pipeline(a)
    more=36 if a.coda else 0
    count=576+more
    assert sum(j-i for _,i,j in film)==count
    assert sum(j-i for _,i,j in clean)==526+more
    tr=a.sound/'swallow.wav'
    if len(load(tr))!=CELL*count:raise ValueError(f'Expected {count} frames in the mix')
    a.dest.mkdir(exist_ok=True,parents=True)
    ending=a.fade
    filters=''
    if ending:filters=f'fade=out:s={count-ending}:n={ending-1}:color=0xfff4df'
    for task in a.emit:
        dst=a.dest/(task+'.mp4')
        if task=='short':
            encode(dst,film,count,tr,crf=10,filters=filters,dst_size=a.width)
        elif task=='acting':
            encode(dst,clean,526+more,crf=11,dst_size=a.width)
        elif task=='bird':
            encode(dst,tail,187+more,tr,first=389,crf=10,dst_size=a.width)
        elif task=='opening':
            encode(dst,[film[0],(film[1][0],17,35)],83,tr,crf=11,dst_size=a.width)
        elif task=='imprint':
            encode(dst,[film[-1-len(tail)]],61,tr,first=328,crf=9,dst_size=a.width)
        elif task=='bird-slow':
            slow=3*(187+more)
            encode(dst,tail,slow,filters=f'setpts=N*3,tpad=stop_mode=clone:stop=5,fps=24,trim=end_frame={slow}',dst_size=1280)
        else:raise ValueError(task)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest',type=Path)
    p.add_argument('--master',type=Path,default=WORK/'v094')
    p.add_argument('--bookends',type=Path,default=WORK/'v096')
    p.add_argument('--overture',type=Path)
    p.add_argument('--pledge',type=Path)
    p.add_argument('--wide',type=Path)
    p.add_argument('--imprint',type=Path)
    p.add_argument('--edition',type=int,default=2)
    p.add_argument('--coda',type=Path)
    p.add_argument('--flock',type=int,default=7)
    p.add_argument('--newsky',type=Path)
    p.add_argument('--fade',type=int,default=0)
    p.add_argument('--width',type=int)
    p.add_argument('--sound',type=Path,default=SRC/'v096'/'mix')
    p.add_argument('--emit',nargs='+',default=['bird','short','acting','opening','imprint','bird-slow'])
    splice(p.parse_args())
