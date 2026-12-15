"""Extract original film frames and scrub strips for the self-contained local review page."""
from cinema import ROOT, SRC, WORK, cv, np, video, still
from pathlib import Path
import argparse, json

PROGRAM={
    'film':('print/film.mp4',168,[18,78,126,170,202,252,310,407]),
    'story':('edit/short.mp4',526,[17,85,175,225,299,356,463,552]),
    'actor':('print/acting.mp4',145,[39,77,125,168,212,251,292,368]),
    'ink':('print/impact.mp4',30,[1,8,15,20,30,35,45,59]),
    'last':('print/finale.mp4',66,[6,23,38,73,89,113,137,154]),
    'cycle':('print/loop.mp4',33,[13,39,60,109]),
    'clean':('edit/acting.mp4',453,[12,91,148,191,259,312,450,525]),
}
def extract(folder):
    out=folder/'gallery'
    out.mkdir(exist_ok=False,parents=True)
    for name,(src,cover,marks) in PROGRAM.items():
        frames=[]
        for i,rgb in enumerate(video(folder/src)):
            if i%6==0:
                thumb=cv.resize(rgb,(192,108),interpolation=cv.INTER_AREA)
                frames.append(thumb)
            if i==cover:still(out/f'{name}.jpg',rgb)
            if i in marks:still(out/f'{name}-{marks.index(i)}.jpg',cv.resize(rgb,(320,180),interpolation=cv.INTER_AREA))
        assert i>=max(cover,max(marks))
        while len(frames)%10:frames.append(frames[-1])
        strip=np.vstack([np.hstack(frames[j:j+10]) for j in range(0,len(frames),10)])
        still(out/f'{name}-scroll.jpg',strip)
        print(name,src,i+1)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('label')
    a=p.parse_args()
    extract(SRC/a.label)
