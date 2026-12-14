"""Time an off-screen pass at native fps. Contact sheets are temporal samples,
not a player. No files or images from the study enter the animation pipeline.
Run from the repo root. Uses only Python, NumPy and OpenCV.
"""
import argparse
import csv
import json
import time
from pathlib import Path

import cv2
import numpy as np

BASE = Path('assets/character/execution/eclipse/v015/astra.mp4')
REF = Path('references/execution/claude')
STUDIES = {'overgrowth': (135, 201), 'tarot': (208, 263), 'shot': (146, 205)}
CACHE = Path('.godot/astra-impact')


def board(frames, out, width=256, cols=5):
    """List of (frame label, BGR array) in actual display order."""
    height = round(frames[0][1].shape[0] * width / frames[0][1].shape[1])
    rows = (len(frames)+cols-1)//cols
    sheet = np.full(((height+3)*rows,(width+3)*cols,3),14,np.uint8)
    for i,(label,frame) in enumerate(frames):
        y,x = divmod(i,cols)
        dst=sheet[y*(height+3):y*(height+3)+height, x*(width+3):x*(width+3)+width]
        cv2.resize(frame,(width,height),dst,interpolation=cv2.INTER_AREA)
        cv2.rectangle(dst,(0,0),(9*len(label)+8,17),(25,16,28),-1)
        cv2.putText(dst,label,(4,13),cv2.FONT_HERSHEY_SIMPLEX,.43,(237,240,255),1,cv2.LINE_AA)
    out = Path(out)
    out.parent.mkdir(exist_ok=True, parents=True)
    if not cv2.imwrite(str(out),sheet,[cv2.IMWRITE_JPEG_QUALITY,95]):
        raise OSError(out)


def pass_at_speed(path, start, stop, out, offset=0, timed=True, whole=False):
    """[start, stop). Decode ahead one frame, pace presentation by the media clock.
    Store a sample at every actual presentation to inspect in order. Negative
    and positive frames are kept individually even when shorter than 1/12 s.
    """
    vid = cv2.VideoCapture(str(path))
    if not vid.isOpened():
        raise OSError(str(path))
    fps = vid.get(cv2.CAP_PROP_FPS)
    count = int(vid.get(cv2.CAP_PROP_FRAME_COUNT))
    if stop is None:
        stop=count
    if not (0<=start<stop<=count):
        raise ValueError((path,start,stop,count))
    if start and not vid.set(cv2.CAP_PROP_POS_FRAMES,start):
        raise ValueError(path)
    frames, clocks = [],[]
    for f in range(start,stop):
        ok,im = vid.read()
        if not ok:
            raise ValueError((path,f))
        view = cv2.resize(im, (640,360),interpolation=cv2.INTER_AREA)
        if f==start:
            t0 = time.perf_counter()
        if timed:
            due = t0+(f-start)/fps
            remain=due-time.perf_counter()
            if remain>0:
                time.sleep(remain)
        clocks.append(time.perf_counter()-t0)
        frames.append(view)
    if timed:
        time.sleep(max(0,t0+len(frames)/fps-time.perf_counter()))
    wall = time.perf_counter()-t0
    vid.release()
    out=Path(out)
    out.parent.mkdir(exist_ok=True, parents=True)
    rows=[]
    prev=None
    yy,xx = np.mgrid[:360,:640]
    dist = np.hypot(xx-341,yy-177)
    # All zones relative to Astra's strike point. For other camera setups
    # compare whole-frame quantities only.
    for i,(t,im) in enumerate(zip(clocks,frames)):
        v=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
        d=cv2.absdiff(im,prev).mean(axis=2) if prev is not None else np.zeros_like(v)
        prev=im
        rows.append(dict(frame=i+start+offset,sec=round(i/fps,5),
            late_ms=round(1000*(t-i/fps),3) if timed else '',
            luma=round(float(v.mean()),2), dark_pct=round(float((v<32).mean()*100),2),
            paper_pct=round(float((v>230).mean()*100),2), change=round(float(d.mean()),2),
            core_change=round(float(d[dist<=75].mean()),2),
            outer_change=round(float(d[dist>170].mean()),2)))
    with out.with_suffix('.csv').open('w',newline='',encoding='utf-8') as csvfile:
        writer=csv.DictWriter(csvfile,fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)
    info=dict(clip=path.name, first=start+offset, last=stop+offset-1,
              frames=len(frames),fps=fps,duration=len(frames)/fps,
              realtime=timed)
    if timed:
        late=np.array(clocks)-np.arange(len(frames))/fps
        info.update(wall_sec=round(wall,4),max_late_ms=round(float(late.max()*1000),2),
          more_than_one_frame_late=int(np.sum(late>1/fps)))
    out.with_suffix('.json').write_text(json.dumps(info,indent=2)+'\n',encoding='utf-8')
    print(out,info,flush=True)
    if whole:
        for j in range(0,len(rows),40):
            board([(str(r['frame']),img) for r,img in zip(rows[j:j+40],frames[j:j+40])],
                     out.with_name(out.name+'-%03d.jpg'%(j+start+offset)),252,5)
    # A two-frame trailing exposure every ~83 ms. Not used to evaluate single
    # flash drawings. Its purpose is to spot doubled silhouettes at speed.
    samples=[]
    for pos in np.arange(0,len(frames)/fps,1/12):
        i=min(int(round(pos*fps)),len(frames)-1)
        sample=cv2.addWeighted(frames[i],.64,frames[max(i-1,0)],.36,0)
        samples.append((f"{i+start+offset}",sample))
    board(samples,out.with_name(out.name+'-motion.jpg'),240,5)
    return rows


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('src',type=Path,nargs='?')
    p.add_argument('dst',type=Path,nargs='?',default=CACHE/'test')
    p.add_argument('--reference',action='store_true')
    p.add_argument('--fast',action='store_true')
    p.add_argument('--whole',action='store_true')
    p.add_argument('--first',type=int,default=0)
    p.add_argument('--stop',type=int)
    p.add_argument('--offset',type=int,default=0)
    a=p.parse_args()
    if a.reference:
        # Deliberately force local reference captures into an ignored work directory.
        for n,(lo,hi) in STUDIES.items():
            pass_at_speed(REF/(n+'.mp4'),lo,hi,CACHE/n,0,not a.fast,True)
        pass_at_speed(BASE,150,207,CACHE/'v015',0,not a.fast,True)
    elif a.src:
        pass_at_speed(a.src,a.first,a.stop,a.dst,a.offset,not a.fast,a.whole)
    else:
        p.error('Choose --reference or a path to a local clip.')
