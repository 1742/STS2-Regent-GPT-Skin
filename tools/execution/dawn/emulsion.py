"""Measure high-frequency loss on an actual 1080p master. OpenCV timings
are indicative only. Re-run selected variants inside the preview engine."""
from cinema import WORK, cv, np, video, board, still
from pathlib import Path
import sys, argparse, json, time, csv
from concurrent.futures import ThreadPoolExecutor

def encode(rgb,quality,mode):
    rgb=cv.cvtColor(rgb,cv.COLOR_RGB2BGR)
    if mode=='webp':
        ext='.webp'
        fmt=[cv.IMWRITE_WEBP_QUALITY,quality]
    else:
        ext='.jpg'
        sample={'444':cv.IMWRITE_JPEG_SAMPLING_FACTOR_444,
                '420':cv.IMWRITE_JPEG_SAMPLING_FACTOR_420,
                '422':cv.IMWRITE_JPEG_SAMPLING_FACTOR_422}[mode]
        fmt=[cv.IMWRITE_JPEG_QUALITY,quality,cv.IMWRITE_JPEG_SAMPLING_FACTOR,sample,cv.IMWRITE_JPEG_OPTIMIZE,1]
    ok,data=cv.imencode(ext,rgb,fmt)
    if not ok:raise IOError(ext)
    return data

def inspect(test):
    f,rgb,quality,mode,focus=test
    data=encode(rgb,quality,mode)
    start=time.perf_counter()
    bgr=cv.imdecode(data,cv.IMREAD_COLOR)
    dt=time.perf_counter()-start
    out=cv.cvtColor(bgr,cv.COLOR_BGR2RGB)
    crop=None
    if focus:
        x,y=focus
        crop=out[y:y+180,x:x+320].copy()
    blur=cv.blur(rgb,(3,3))
    y=cv.cvtColor(rgb,cv.COLOR_RGB2GRAY)
    edge=cv.dilate(cv.Canny(y,46,125),np.ones((3,3),np.uint8))
    mae=cv.absdiff(out,rgb)
    name=mode+'-'+str(quality)
    return dict(f=f,codec=name,kb=round(len(data)/1000,2),psnr=round(cv.PSNR(rgb,out),2),
                softened=round(cv.PSNR(blur,cv.blur(out,(3,3))),2),mae=round(np.mean(mae),3),
                contours=round(np.mean(cv.mean(mae,mask=edge)[:3]),3),ms=round(1000*dt,3)),crop

def screen(a):
    choices=[(92,'444'),(86,'444'),(92,'420'),(87,'422'),(94,'webp'),(87,'webp')]
    out=Path(a.dest)
    out.mkdir(exist_ok=False,parents=True)
    rect={49:(618,191),122:(765,430),146:(946,167),193:(602,577),223:(780,248),
          235:(865,309),263:(747,234),285:(813,575),307:(534,330),416:(1294,238)}
    images=[]
    rows=[]
    cv.setNumThreads(1)
    with ThreadPoolExecutor(4) as pool:
        for f,frame in enumerate(video(WORK/a.label/'empty.mkv')):
            if f%a.interval and f not in rect:continue
            if f in rect:
                x,y=rect[f]
                images.append((str(f)+' / RGB',frame[y:y+180,x:x+320].copy()))
            for item,crop in pool.map(inspect,[(f,frame,q,m,rect.get(f)) for q,m in choices]):
                rows.append(item)
                if crop is not None:images.append((item['codec'],crop))
    summary={}
    for k in sorted(set(d['codec'] for d in rows)):
        tests=[d for d in rows if d['codec']==k]
        d={x:float(np.round(np.mean([t[x] for t in tests]),3)) for x in ['kb','mae','contours','psnr','softened','ms']}
        summary[k]=d
    print(json.dumps(summary,indent=2))
    (out/'summary.json').write_text(json.dumps(summary,indent=2))
    with (out/'analysis.csv').open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)
    board(out/'comp.jpg',images,320,7)
    for i in range(0,len(images),7):
        img=np.vstack([c for k,c in images[i:i+7]])
        still(out/('%03d.png'%int(images[i][0].split(' ')[0])),img)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('dest')
    parser.add_argument('--label',default='v070')
    parser.add_argument('--interval',type=int,default=13)
    screen(parser.parse_args())
