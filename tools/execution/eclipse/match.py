"""Check two resolutions of a cut, including the encoded subclips and slow motion.

First differences are compared only within a shot. They highlight places worth a
second look and cannot distinguish small drawing changes from compression noise.
"""
import argparse
import csv
import json
from pathlib import Path
import cv2
import numpy as np
from render import SRC
from sheet import read


def edit(folder):
    config=json.loads((folder/'cut.json').read_text(encoding='utf8'))
    with (folder/'timing.csv').open(encoding='utf8') as stream:
        rows=list(csv.DictReader(stream))
    return config['cuts'],rows


def match_clips(folder):
    cuts,_=edit(folder)
    def thumb(im):
        return cv2.resize(im,(256,144),interpolation=cv2.INTER_AREA)
    orig=[thumb(im) for _,im in read(folder/'astra.mp4')]
    stats={}
    for name,a,b,step in [('acting','gaze','impact',1),('portrait','gaze','curtain',1),
                           ('slow','gaze','impact',3),('loop','loop','end',1)]:
        error=[]
        for i,v in read(folder/(name+'.mp4')):
            target=orig[cuts[a]+i//step]
            error.append(float(cv2.absdiff(target,thumb(v)).mean()))
        if len(error)!=(cuts[b]-cuts[a])*step:
            raise ValueError('Clip does not cover the expected range: '+name)
        stats[name]={'frames':len(error),'max_mad':round(max(error),4),
                     'at':int(np.argmax(error)),'mean_mad':round(float(np.mean(error)),4)}
    return stats


# Crops in the 1920x1080 picture. The left column is the encoded 720p cut
# enlarged with Lanczos solely for this comparison, not used for rendering.
boxes={44:(286,214,304),81:(1330,54,264),119:(1340,0,284),130:(494,190,266),
       150:(712,124,262),184:(100,805,238),230:(858,214,285)}


def compare(folder,reference):
    cuts,shots=edit(folder)
    other,baseline=edit(reference)
    if cuts!=other or len(shots)!=len(baseline):
        raise ValueError('Cut boundaries differ')
    qa=folder/'qa'
    qa.mkdir(exist_ok=True)
    stats={'720p':match_clips(reference),'1080p':match_clips(folder)}
    labels=np.full((44,1120,3),(41,21,29),dtype=np.uint8)
    for x,title in [(16,'v013   /   720p  viewed at 150%'),(576,'v014   /   1080p  viewed at 100%')]:
        cv2.putText(labels,title,(x,29),cv2.FONT_HERSHEY_SIMPLEX,.58,(203,230,255),1,cv2.LINE_AA)
    crops=[labels]
    comparisons=[]
    prev=None
    for (i,lo),(j,hi) in zip(read(reference/'astra.mp4'),read(folder/'astra.mp4')):
        if i!=j or any(shots[i][k]!=baseline[j][k] for k in ['frame','section','take','index','hook_x','hook_y']):
            raise ValueError('Source exposure or key mismatch at frame '+str(i))
        if i in boxes:
            x,y,h=boxes[i]
            pair=[im[y:y+h,x:x+560] for im in (cv2.resize(lo,(1920,1080),interpolation=cv2.INTER_LANCZOS4),hi)]
            strip=np.hstack(pair)
            cv2.rectangle(strip,(0,0),(56,24),(41,21,29),-1)
            cv2.putText(strip,'F%03d'%i,(6,17),cv2.FONT_HERSHEY_SIMPLEX,.47,(203,230,255),1,cv2.LINE_AA)
            crops.extend([strip,labels[:4]])
        low,high=[cv2.resize(im,(512,288),interpolation=cv2.INTER_AREA).astype(np.int16) for im in (lo,hi)]
        delta=high-low
        jump=None
        if i and shots[i]['take']==shots[i-1]['take']:
            jump=round(float(np.mean(np.abs(delta-prev))),4)
        prev=delta
        comparisons.append(dict(frame=i,take=shots[i]['take'],mean_abs=round(float(np.abs(delta).mean()),4),
                                change_delta=jump))
    if len(comparisons)!=cuts['end']:
        raise ValueError('Missing frames')
    stats['frames']=len(comparisons)
    for tag,first,last in [('acting','gaze','impact'),('exit','coda','end'),('loop','loop','end')]:
        part=comparisons[cuts[first]:cuts[last]]
        jumps=[p for p in part if p['change_delta'] is not None]
        stats[tag]=dict(mad=round(float(np.mean([p['mean_abs'] for p in part])),4),
                        largest=sorted(jumps,key=lambda p:-p['change_delta'])[:4])
    with (qa/'match.csv').open('w',newline='',encoding='utf8') as output:
        writer=csv.DictWriter(output,fieldnames=list(comparisons[0]))
        writer.writeheader()
        writer.writerows(comparisons)
    if not cv2.imwrite(str(qa/'compare.png'),np.vstack(crops)):
        raise OSError('Writing chart failed')
    (qa/'match.json').write_text(json.dumps(stats,indent=2)+'\n',encoding='utf8')
    print(json.dumps(stats,indent=1))


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('cut',type=Path)
    p.add_argument('--reference',type=Path,default=SRC/'v013')
    opt=p.parse_args()
    compare(opt.cut,opt.reference)
