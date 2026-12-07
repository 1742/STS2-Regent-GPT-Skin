"""Export actual game footage from the motion smoke test. No preview frames."""
import csv
import sys
from pathlib import Path
from PIL import Image

src, out = map(Path,sys.argv[1:3])
out.mkdir(parents=True,exist_ok=True)
rows=list(csv.DictReader((src/'motions.csv').open()))
times=[float(r['time']) for r in rows]

def shot(i):
    with Image.open(src/f'f{i:05}.jpg') as im:
        assert im.size==(1280,720)
        return im.convert('RGB')

def first(clip):
    return next(i for i,r in enumerate(rows) if r['clip']==clip)

def gif(name,begin,end,box,size):
    frames=[]
    for n in range(round((end-begin)*25)):
        t=begin+n/25
        i=min(range(len(times)),key=lambda j:abs(times[j]-t))
        frames.append(shot(i).crop(box).resize(size,Image.Resampling.LANCZOS).quantize(256))
    frames[0].save(out/name,save_all=True,append_images=frames[1:],duration=40,loop=0,optimize=False)

t=times[first('sweep')]
gif('sweep.gif',t-.45,t+1.55,(64,64,1216,584),(864,390))
t=times[first('death')]
gif('death.gif',t-.35,min(times[-1],t+5.7),(95,85,535,525),(396,396))
keys={'idle':0,'attack':18,'guard':22,'hurt':4,'skill':24,'power':42,'sweep':17,'command':25,'dispatch':16,'death':94}
sheet=Image.new('RGB',(5*400,2*360))
for j,(clip,k) in enumerate(keys.items()):
    ids=[i for i,r in enumerate(rows) if r['clip']==clip]
    i=ids[k] if clip in ('hurt','idle') else min(ids,key=lambda i:abs(int(rows[i]['frame'])-k))
    print(clip,len(ids),times[ids[0]],times[ids[-1]],i)
    im=shot(i)
    im.save(out/(clip+'.png'))
    sheet.paste(im.crop((110,155,510,515)),(400*(j%5),360*(j//5)))
sheet.save(out/'motions.png')
