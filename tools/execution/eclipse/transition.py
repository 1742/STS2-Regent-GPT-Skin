"""Review the live-rig entrance against the previous HD cut, frame by frame."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import cv2
import numpy as np
from match import edit, match_clips
from render import SRC
from sheet import read


def entrance(out,old):
    cuts,frames=edit(out)
    if (cuts,frames)!=edit(old):
        raise ValueError('Edited exposure list differs')
    qa=out/'qa'
    qa.mkdir(exist_ok=True)
    keyframes={}
    for file in (old/'stills').glob('*.png'):
        a=sha256(file.read_bytes()).hexdigest()
        b=sha256((out/'stills'/file.name).read_bytes()).hexdigest()
        if a!=b:
            raise ValueError('Changed later drawing '+file.name)
        keyframes[file.stem]=b
    for shot in ('acting','portrait','loop','slow'):
        if not (out/(shot+'.mp4')).is_file():
            raise FileNotFoundError(shot)
    summary={'stills_unchanged':len(keyframes),'clips':match_clips(out)}
    # Use the same position at each instant on both plates. Shoe coordinates
    # differ from one column to the next because the camera dives downwards.
    columns=[]
    changes=[]
    for (i,a),(j,b) in zip(read(old/'astra.mp4'),read(out/'astra.mp4')):
        if i!=j or a.shape!=b.shape:
            raise ValueError((i,j))
        if i in (10,11,12,13):
            top={10:361,11:320,12:234,13:102}[i]
            pair=[im[top:top+409,299:623] for im in (a,b)]
            strip=np.vstack(pair)
            for y,v in ((0,'v014'),(409,'v015')):
                cv2.rectangle(strip,(0,y),(118,y+25),(39,21,30),-1)
                cv2.putText(strip,v+'   F0'+str(i),(7,y+18),cv2.FONT_HERSHEY_SIMPLEX,.48,
                            (200,231,255),1,cv2.LINE_AA)
            columns.append(strip)
        changes.append(float(cv2.absdiff(a,b).mean()))
    if len(changes)!=cuts['end']:
        raise ValueError('Missing frames')
    summary['frames']=len(changes)
    summary['max_delta_from_14']=round(max(changes[14:]),5)
    summary['max_delta_from_42']=round(max(changes[42:]),5)
    summary['last_different_decoded_frame']=max(i for i,d in enumerate(changes) if d)
    summary['delta_0_to_13']=[round(d,4) for d in changes[:14]]
    if not cv2.imwrite(str(qa/'stand.png'),np.hstack(columns)):
        raise OSError('No output chart')
    (qa/'transition.json').write_text(json.dumps(summary,indent=2)+'\n',encoding='utf8')
    print(json.dumps(summary,indent=2))


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('cut',type=Path)
    p.add_argument('--reference',type=Path,default=SRC/'v014'/'mix')
    opt=p.parse_args()
    entrance(opt.cut,opt.reference)
