"""Make side-by-side contact sheets from local video. No new drawings are generated."""
import argparse
from pathlib import Path

import cv2
import numpy as np
from sheet import read
from render import SRC


def compare(paths, rows, headings, target):
    width=rows[0][2][2]
    def crop(file,frame,box):
        x,y,w,h=box
        _,image=next(read(file,[frame]))
        if image.shape[:2]!=(720,1280):
            image=cv2.resize(image,(1280,720),interpolation=cv2.INTER_LANCZOS4)
        return image[y:y+h,x:x+w]
    labels=np.full((42,width*len(headings),3),(40,25,28),np.uint8)
    for i,txt in enumerate(headings):
        cv2.putText(labels,txt,(width*i+18,27),cv2.FONT_HERSHEY_SIMPLEX,.52,(186,218,255),1,cv2.LINE_AA)
    body=[labels]
    for name,indices,box in rows:
        samples=[crop(file,number,box) for file,number in zip(paths(name),indices)]
        body.append(np.hstack(samples))
        body.append(labels[:2])
    if not cv2.imwrite(str(target),np.vstack(body)): raise OSError(target)


def charts(target):
    target.mkdir(parents=True,exist_ok=True)
    def inputs(name):
        v={'tug':'v003','zephyr':'v008','skyward':'v005'}[name]
        return [SRC/v/'raw'/(name+'.mp4'),SRC/'v011'/'rgb'/(name+'.mkv'),SRC/'v011'/'clean'/(name+'.mkv')]
    rows=[('skyward',[18]*3,(870,52,362,211)),('skyward',[22]*3,(870,52,362,211)),
          ('skyward',[20]*3,(200,165,362,294)),('tug',[30]*3,(344,105,362,232)),
          ('zephyr',[0]*3,(535,140,362,260))]
    compare(inputs,rows,['A    AVC   4:2:0','B    RGB   lossless','C    RGB   Real-ESRGAN x4'],target/'lines.png')
    compare(lambda name:[SRC/'v010'/'astra.mp4',SRC/'v012'/'astra.mp4'],
            [('',[77,69],(525,401,494,319)),('',[81,73],(525,401,494,319)),
             ('',[83,75],(525,401,494,319))],
            ['v010    fixed holdout','v012    contour matte'],target/'sleeve.png')


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('target',type=Path,nargs='?',default=SRC/'v011'/'qa')
    charts(p.parse_args().target)
