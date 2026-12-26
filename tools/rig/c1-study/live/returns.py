"""Review two real viewport recordings at matching time relative to the clip boundary."""
from pathlib import Path
import cv2 as cv, imageio_ffmpeg as ff, numpy as np
from PIL import Image,ImageDraw,ImageFont
import sys,csv,bisect
caps=[Path(x) for x in sys.argv[1:3]]
out=Path('build/c1-motion/live/returns')
out.mkdir(exist_ok=True)
rows=[list(csv.DictReader((p/'motions.csv').open())) for p in caps]
times=[[float(a['time']) for a in r] for r in rows]
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',23)
def edge(r,mode):
    idx=[i for i,f in enumerate(r) if f['clip']==mode]
    return min(idx) if mode=='death' else max(idx)+1
v=ff.write_frames(str(out/'comparison.mp4'),(1280,624),fps=20,codec='libx264',quality=9,macro_block_size=1)
v.send(None)
for mode,label in [('guard','防御'),('power','能力牌'),('sweep','君王之剑'),('command','号令'),('dispatch','前指遣使'),('death','死亡')]:
    anchors=[edge(r,mode) for r in rows]
    print(mode,anchors,times[1][anchors[1]])
    strip=Image.new('RGB',(1280,54),'#151829')
    draw=ImageDraw.Draw(strip)
    for x,t,color in [(320,'调整前','#dedfe8'),(960,'调整后','#cebaff')]:
        draw.text((x,26),label+'   /   '+t,font=font,fill=color,anchor='mm')
    for n in range(-23,48 if mode=='death' else 21):
        pieces=[]
        for j,p in enumerate(caps):
            t=times[j][anchors[j]]+n/40
            i=bisect.bisect_left(times[j],t)
            if abs(t-times[j][i-1])<abs(t-times[j][i]):i-=1
            im=cv.imread(str(p/f'f{i:05}.jpg'))[180:522,128:512]
            pieces.append(cv.resize(im,(640,570),interpolation=cv.INTER_CUBIC))
        frame=np.vstack([np.array(strip),cv.cvtColor(np.hstack(pieces),cv.COLOR_BGR2RGB)])
        text=('%+.3f s'%(n/40))
        cv.putText(frame,text,(580,34),cv.FONT_HERSHEY_SIMPLEX,.65,(255,220,160),1,cv.LINE_AA)
        v.send(frame)
        if n==2:cv.imwrite(str(out/(mode+'.png')),cv.cvtColor(frame,cv.COLOR_RGB2BGR))
v.close()
