"""Decode local clips into labelled inspection sheets. Indices start at zero."""
import argparse
import math
from pathlib import Path

import cv2
import numpy as np


def read(path, indices=None):
    vid = cv2.VideoCapture(str(path))
    if not vid.isOpened():
        raise OSError(path)
    n = int(vid.get(cv2.CAP_PROP_FRAME_COUNT))
    which = set(range(n) if indices is None else indices)
    for i in range(n):
        if not vid.grab():
            raise ValueError(f"Failed to read {path} frame {i}")
        if i in which:
            ok, bgr = vid.retrieve()
            if not ok:
                raise ValueError(f"Failed to decode {path} frame {i}")
            yield i, bgr
        if i == max(which):
            break
    vid.release()


def sheet(paths, ids, width, columns, dst, crop=None):
    samples = []
    for path, indices in zip(paths, ids):
        for f, frame in read(path, indices):
            if crop is not None:
                x,y,w,h = crop
                frame = frame[y:y+h,x:x+w]
            h = round(width * frame.shape[0]/frame.shape[1])
            thumb = cv2.resize(frame, (width,h), interpolation=cv2.INTER_AREA)
            label = (Path(path).stem if len(paths) > 1 else '')+str(f)
            cv2.rectangle(thumb,(0,0),(8*len(label)+6,16),(20,15,22),-1)
            cv2.putText(thumb,label,(2,12),cv2.FONT_HERSHEY_SIMPLEX,.4,(240,245,250),1,cv2.LINE_AA)
            samples.append(thumb)
    rows = math.ceil(len(samples)/columns)
    board = np.full((rows*(h+2),columns*(width+2),3),20,np.uint8)
    for i,im in enumerate(samples):
        y,x = divmod(i,columns)
        board[y*(h+2):y*(h+2)+h,x*(width+2):x*(width+2)+width] = im
    dst = Path(dst)
    dst.parent.mkdir(parents=True,exist_ok=True)
    if not cv2.imwrite(str(dst),board,[cv2.IMWRITE_JPEG_QUALITY,94]):
        raise OSError(dst)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("clip",type=Path)
    p.add_argument("out",type=Path)
    p.add_argument("-w",type=int,default=320)
    p.add_argument("-c",type=int,default=4)
    p.add_argument("--frames",type=int,nargs='+')
    p.add_argument("--crop",type=int,nargs=4)
    opt=p.parse_args()
    sheet([opt.clip],[opt.frames],opt.w,opt.c,opt.out,opt.crop)
