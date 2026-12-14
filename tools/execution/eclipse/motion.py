"""Screen-space checks for local 24 fps H3 plates. Measures timing, not quality."""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np
from sheet import read

def analyze(path, threshold=2.5):
    prev=None
    rows=[]
    for f,img in read(path):
        small=cv2.resize(img,(512,288),interpolation=cv2.INTER_AREA)
        if prev is not None:
            delta=cv2.absdiff(prev,small).mean(axis=2)
            mean=float(delta.mean())
            changed=float((delta>8).mean())
        else:
            mean,changed=0.,0.
        prev=small
        rows.append(dict(f=f,mad=round(mean,3),changed=round(changed,4),jump=mean>=threshold))
    return rows

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('input',type=Path,nargs='+')
    p.add_argument('--save',type=Path)
    p.add_argument('--threshold',type=float,default=2.5)
    opt=p.parse_args()
    data={}
    for clip in opt.input:
        rows=analyze(clip,opt.threshold)
        data[clip.stem]=rows
        print(clip.stem,len(rows),'MAD >=',opt.threshold,[r['f'] for r in rows if r['jump']])
        print(' '.join(str(round(r['mad'],1)) for r in rows))
    if opt.save:
        opt.save.parent.mkdir(parents=True,exist_ok=True)
        opt.save.write_text(json.dumps(data,indent=1)+'\n',encoding='utf8')
