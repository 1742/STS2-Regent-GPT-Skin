"""Join the move through black ink to the live turn at the actual screen seam."""
from cinema import Studio,SRC,WORK,board,writer,still,cv,ffrun
from printshop import Inks
from coda import Colophon
from screening import compare
import argparse
from pathlib import Path

def bridge(dest,variants=((3,2),(3,3),(5,3)),width=1280,detail=.865):
    s=Studio(width,width*9//16)
    dest.mkdir(exist_ok=False,parents=True)
    clips=[]
    pages=[]
    for printcut,end in variants:
        tag=f'i{printcut}-e{end}'
        ink=Inks(s,printcut,1. if detail else 0.)
        turn=Colophon(s,1,'daylight',detail,end)
        clips.append(dest/(tag+'.mp4'))
        series=[]
        def emit(n,rgb):
            push(rgb)
            if 334<=n<=348:
                still(dest/tag/f'{n}.png',rgb)
                series.append((str(n)+' '+tag,cv.resize(rgb,(384,216),interpolation=cv.INTER_AREA)))
        with writer(clips[-1],s.size,crf=10) as push:
            for j in range(33,len(ink.paper)):
                emit(280+j,ink.frame(j))
            ink.rush.close()
            for i in range(-turn.turn,6):
                emit(377+i,turn.frame(i))
            turn.cels.close()
        pages.append(series)
    board(dest/'bridge.jpg',[cell for row in zip(*pages) for cell in row],317,len(variants))
    for j in range(1,len(variants)):
        compare(clips[j-1:j+1],dest/f'ab{j}.mp4',736,414)
    compare([clips[0],clips[-1]],dest/'accelerando.mp4',800,450,speed=3)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('dest',type=Path)
    parser.add_argument('--width',type=int,default=1280)
    parser.add_argument('--pairs',default='3-2,3-3,5-3')
    args=parser.parse_args()
    pairs=[tuple(map(int,token.split('-'))) for token in args.pairs.split(',')]
    bridge(args.dest,pairs,width=args.width)
