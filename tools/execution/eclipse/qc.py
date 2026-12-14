"""Check each delivered frame against the edit, and make inspection sheets.

Metrics flag frames for the artist, they do not score acting or image quality.
"""
import argparse
import csv
import json
import math
from pathlib import Path
import cv2
import numpy as np
from sheet import read, sheet
from render import SRC,ROOT

def examine(path, size, count, section):
    cap=cv2.VideoCapture(str(path))
    if not cap.isOpened():
        raise OSError(path)
    stream=(int(cap.get(3)),int(cap.get(4)),cap.get(5),int(cap.get(7)))
    cap.release()
    if stream!=(*size,24.,count):
        raise ValueError((path,stream,count))
    frames=[]
    previous=initial=None
    for i,im in read(path):
        small=cv2.resize(im,(512,288),interpolation=cv2.INTER_AREA)
        if i==0:initial=small
        mad=cv2.absdiff(previous,small).mean() if i else 0.
        previous=small
        row=dict(frame=i,mad=round(float(mad),4),luma=round(float(cv2.cvtColor(small,cv2.COLOR_BGR2GRAY).mean()),2))
        if section=='astra':
            b,g,r=cv2.split(im)
            spill=cv2.bitwise_and(cv2.compare(cv2.subtract(g,r),48,cv2.CMP_GT),
                                  cv2.compare(cv2.subtract(g,b),17,cv2.CMP_GT))
            row['green']=cv2.countNonZero(spill)
            # A one-pixel dark speck is legal. A blank outside the camera frame
            # grows out of a corner along the entire edge as the shot banks.
            black=np.vstack([im[0],im[-1],im[1:-1,0],im[1:-1,-1]]).max(1)<6
            row['black_edge']=int(np.sum(black))
            row['white_min']=int(im.min()) if row['luma']>242 else 0
        frames.append(row)
    if len(frames)!=count: raise IOError('Truncated '+str(path))
    seam=round(float(cv2.absdiff(initial,previous).mean()),4)
    return frames,seam


def board(base,frames,cols,width,name):
    sheet([base/'astra.mp4'],[frames],width,cols,base/'qa'/(name+'.jpg'))


def qc(base):
    spec=json.loads((base/'cut.json').read_text(encoding='utf8'))
    cuts=spec['cuts']
    length=cuts['end']
    timings=list(csv.DictReader((base/'timing.csv').read_text(encoding='utf8').splitlines()))
    if len(timings)!=length: raise ValueError('Wrong timing table length')
    for f,row in enumerate(timings):
        if int(row['frame'])!=f:raise ValueError(row)
    def capture(shot,key):
        return next(int(row['frame']) for row in timings if row['take']==shot and int(row['index'])==key)
    def locate(section):return cuts[section]
    a,b,e,h,p=map(locate,['gaze','curtain','impact','coda','loop'])
    qa=base/'qa'
    qa.mkdir(exist_ok=True)
    clips={'astra':length,'acting':e-a,'portrait':b-a,'slow':3*(e-a),'loop':length-p}
    size=(spec['width'],spec['height'])
    if size not in [(1280,720),(1920,1080)] or spec['fps']!=24:
        raise ValueError('Unknown render specification')
    result={'fps':24,'dimensions':list(size),'frames':clips,'cuts':cuts}
    for tag,n in clips.items():
        rows,seam=examine(base/(tag+'.mp4'),size,n,tag)
        if tag=='astra':
            complete=rows
        if tag=='loop':
            changes=np.array([row['mad'] for row in rows[1:]])
            result['loop']={'wrap_mad':seam,'p95_internal_mad':round(float(np.percentile(changes,95)),3),
                         'max_internal_mad':float(changes.max())}
    with (qa/'frames.csv').open('w',encoding='utf-8',newline='') as out:
        writer=csv.DictWriter(out,fieldnames=list(complete[0]))
        writer.writeheader();writer.writerows(complete)
    coverage=[(int(row['frame']),float(row['solar_coverage'])) for row in timings if row['solar_coverage']]
    result['eclipse']={'coverage':coverage,'max_reverse_step':round(max(0.,max(x[1]-y[1] for x,y in zip(coverage,coverage[1:]))),6)}
    result['white_minima']=[row['white_min'] for row in complete[h-3:h]]
    result['chroma_residue']=[(r['frame'],r['green']) for r in complete[b:e]+complete[h:] if r['green']>0]
    result['dark_edges']=[(r['frame'],r['black_edge']) for r in complete[19:e]+complete[h:] if r['black_edge']>2]
    # Compare the exact 39-frame interval with our earlier film offline.
    old=SRC.parent/'fl2va'/'v020'/'joined.mp4'
    if old.is_file():
        diff=[]
        for (_,u),(_,v) in zip(read(old,range(130,169)),read(base/'astra.mp4',range(e,h))):
            if u.shape!=v.shape:
                v=cv2.resize(v,(u.shape[1],u.shape[0]),interpolation=cv2.INTER_AREA)
            diff.append(float(cv2.absdiff(u,v).mean()))
        result['impact']={'frames':len(diff),'mean_delta':round(float(np.mean(diff)),4),
                          'max_delta':round(max(diff),4)}
    # Compact all-frame boards for stepping through adjacent exposures.
    for start in range(0,length,36):
        board(base,list(range(start,min(length,start+36))),6,212,'f%03d'%start)
    board(base,[0,cuts['climb']-2,a+2,capture('salute',18),
          capture('skyward',12),capture('skyward',18),capture('skyward',22),capture('focus',11),
          capture('tug',16),capture('tug',30),capture('tug',34),capture('swish',13),
          e-1,e+14,h+8,p],4,368,'beats')
    board(base,[capture('skyward',k) for k in [8,12,14,16,18,20,22,24]],4,320,'eclipse')
    (qa/'report.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf8')
    print(json.dumps({k:v for k,v in result.items() if k!='eclipse'},indent=1)[:2300])
    print('solar',coverage)
    if h-e!=39 or min(result['white_minima'])<245:raise ValueError('Unexpected impact/tail')
    if max(v for f,v in coverage)<.98:raise ValueError('Sun not occulted')
    return result


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('cut',type=Path)
    qc(ap.parse_args().cut)
