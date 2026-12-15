"""Same card, pointer and actor in three Godot proofs. The bottom strip shows actual pixels."""
from cinema import cv, np, writer, WORK, SRC, still
from export import raw_data,raw_file,encode
from pathlib import Path
import argparse

if __name__ == '__main__':
    p=argparse.ArgumentParser()
    p.add_argument("folder",type=Path)
    p.add_argument("--takes",nargs=3,default=['mark1440','mark1441','mark1442'])
    p.add_argument("--old",default="v143")
    a=p.parse_args()
    d=a.folder
    paths=[raw_file(WORK/'tests'/take) for take in a.takes]
    films=[raw_data(k) for k in paths]
    assert all(t.shape[1:]==(720,1280,3) and len(t)>=136 for t in films)
    with writer(d/'impression.mp4',(1920,570),crf=10) as impression,writer(d/'type-slow.mp4',(1920,210),crf=8) as slow:
        for f in range(136):
            row=np.hstack([cv.resize(x[f],(640,360),interpolation=cv.INTER_AREA) for x in films])
            lower=np.hstack([x[f,:210,:640] for x in films])
            pair=np.vstack((row,lower))
            impression(pair)
            if f in (31,37,68,92,128):still(d/f'{f:02}.png',pair)
            if 16<=f<60:
                for _ in range(4):slow(lower)
    encode(d/'seven.mp4',[paths[1]],136,SRC/a.old/'exhibit'/'dawn.wav',first=341)
