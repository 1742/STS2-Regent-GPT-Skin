"""A/B/C at native timing, with the proxy and the armillary at the same time."""
from cinema import cv,np,Studio,WORK,SRC,still,writer,board
from chamber import cast
from printshop import Inks
from export import encode
from pathlib import Path
from contextlib import ExitStack
import argparse

def put_three(folder,width,versions,mix):
    folder.mkdir(exist_ok=False,parents=True)
    s=Studio(width,width*9//16)
    inks=Inks(s,versions[0],.865)
    bottom=inks.target
    base=WORK/folder.name/'iron.mkv'
    with ExitStack() as files:
        emit=files.enter_context(writer(base,(1920,720)))
        slow=files.enter_context(writer(folder/'edge.mp4',(1920,1040),crf=9))
        for k in range(12,53):
            target=s.update('imprint',cast(s,k,2)) if k<39 else bottom
            rows=[]
            for n,tex in enumerate([bottom,target]):
                inks.target=tex
                frames=[]
                for j in versions:
                    inks.variant=j
                    rgb=inks.frame(k)
                    if k in range(35,39):still(folder/f'block-{j}-{n}-{k}.png',rgb)
                    frames.append(rgb)
                rows.append(frames)
            emit(np.vstack([np.hstack([cv.resize(a,(640,360),interpolation=cv.INTER_AREA) for a in line]) for line in rows]))
            if k in range(28,42):
                def detail(im):
                    h,w=im.shape[:2]
                    f=h/1080.
                    box=im[round(176*f):round(956*f),round(480*f):round(1440*f)]
                    return cv.resize(box,(640,520),interpolation=cv.INTER_AREA if f>.7 else cv.INTER_CUBIC)
                hold=np.vstack([np.hstack([detail(a) for a in line]) for line in rows])
                for _ in range(9):slow(hold)
    inks.rush.close()
    encode(folder/'side.mp4',[base],41,mix,first=292,crf=11)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest',type=Path)
    p.add_argument('--width',type=int,default=1536)
    p.add_argument('--plates',type=int,nargs=3,default=[21,22,23])
    p.add_argument('--sound',type=Path,default=SRC/'v149/sound/dawn.wav')
    a=p.parse_args()
    put_three(a.dest,a.width,a.plates,a.sound)
