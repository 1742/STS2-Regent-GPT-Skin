"""Compare two offline -Multi runs, aligned at the first strike frame."""
import csv
from pathlib import Path
import re
import subprocess
import sys

import cv2
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ff = imageio_ffmpeg.get_ffmpeg_exe()
before, after = map(Path, sys.argv[1:3])
out = Path("design/character/studies/astra-orbits/multi")
out.mkdir(exist_ok=True, parents=True)
cards = [("Radiate","辐射"),("Stardust","星尘"),("HeavenlyDrill","天际钻头")]


def read(run, fixed):
    log = (run/"game.log").read_text(encoding="utf8")
    assert "[study] multi passed" in log
    with (run/"motions.csv").open(encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    starts = [i for i,r in enumerate(rows) if r["clip"]=="strike" and rows[i-1]["clip"]!="strike"]
    # The regression run also plays Celestial Might after the three studies.
    assert len(starts)==3 + int("[study] release CelestialMight " in log)
    result = []
    for (name,_), start in zip(cards,starts):
        hits = re.findall(r"\[study\] "+name+r" hit=(\d+) \+(\d+) pose=(\w+)",log)
        assert [int(n) for n,_,_ in hits]==list(range(1,9))
        end = next(i for i in range(start,len(rows)) if rows[i]["clip"]!="strike")
        age = [int(r["frame"]) for r in rows[start:end]]
        if fixed:
            assert age==sorted(age) and all(p=="strike" for _,_,p in hits)
        print(run.name,name,start,end,[(n,p) for n,_,p in hits],flush=True)
        result.append((start, [int(t)-1 for _,t,_ in hits]))
    return result


old = read(before,False)
new = read(after,True)
font = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc",23)
small = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc",19)
codec = ["-c:v","libx264","-crf","15","-pix_fmt","yuv420p","-movflags","+faststart"]
subprocess.run([ff,"-loglevel","error","-y","-framerate","60","-i",after/"f%05d.jpg",*codec,out/"live.mp4"],check=True)
with subprocess.Popen([ff,"-loglevel","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s","1440x720",
                       "-framerate","60","-i","-",*codec,out/"compare.mp4"],stdin=subprocess.PIPE) as pipe:
    for (name,title),(a,_),(b,times) in zip(cards,old,new):
        for t in range(-57,258):
            shots=[cv2.imread(str(folder/f"f{start+t:05}.jpg")) for folder,start in ((before,a),(after,b))]
            hits=sum(t>=hit for hit in times)
            canvas=Image.new("RGB",(1440,720),"#161825")
            g=ImageDraw.Draw(canvas)
            for y,label in [(0,"修前 · 单次落掌"),(358,"试案 · 连段压腕")]:
                g.text((26,y+11),label,font=small,fill="#ead4ad")
            g.text((386,26),title+"   /   隔离实机 · Astra C",font=font,fill="#f9edda")
            g.text((1385,26),f"命中   {hits} / 8",font=font,fill="#eed08a",anchor="ra")
            for k in range(8):
                g.rounded_rectangle((386+k*128,675,506+k*128,681),3,fill="#f5cc83" if k<hits else "#414258")
            frame=cv2.cvtColor(np.asarray(canvas),cv2.COLOR_RGB2BGR)
            for y,shot in zip((46,404),shots):
                frame[y:y+296,26:358]=cv2.resize(shot[242:492,163:443],(332,296),interpolation=cv2.INTER_CUBIC)
            frame[77:653,386:1410]=cv2.resize(shots[1],(1024,576),interpolation=cv2.INTER_AREA)
            if t==times[5]+4:
                cv2.imwrite(str(out/(name+".jpg")),frame)
            pipe.stdin.write(frame.tobytes())
if pipe.returncode:
    raise RuntimeError("Comparison encode failed")
