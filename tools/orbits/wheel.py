"""Check and compare skill runs: Astra C on, Lord on, Astra C off, Lord off."""
import csv
import subprocess
import sys
from pathlib import Path

import cv2
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def validate(folder, lord, effects):
    log = (folder / "game.log").read_text(encoding="utf8")
    assert ("Lord" if lord else "C")+" Spine mounted" in log
    for auto in (False, True):
        assert log.count(f"wheel Venerate auto={auto} effects={effects} ") == 1
    assert "auto wheel passed" in log and "skill passed cancel=True" in log
    with (folder / "motions.csv").open(encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    starts = [i for i, row in enumerate(rows)
              if row["clip"]=="skill" and rows[i-1]["clip"]!="skill"]
    assert len(starts)==2
    for start in starts:
        end = next(i for i in range(start,len(rows)) if rows[i]["clip"]!="skill")
        assert 53 <= end-start <= 56 and rows[end]["clip"]=="idle"
    print(folder.name, starts)
    return folder, starts


def make(runs):
    dest = Path("design/character/studies/astra-orbits/skill/wheel.mp4")
    dest.parent.mkdir(exist_ok=True,parents=True)
    cmd = [imageio_ffmpeg.get_ffmpeg_exe(),"-loglevel","error","-y","-f","rawvideo",
           "-pix_fmt","bgr24","-s","800x816","-framerate","60","-i","-","-c:v","libx264",
           "-crf","14","-pix_fmt","yuv420p","-movflags","+faststart",dest]
    font = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc",19)
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as enc:
        for k, title in enumerate(("手动出牌","自动出牌")):
            page = Image.new("RGB",(800,816),"#181827")
            draw = ImageDraw.Draw(page)
            draw.text((400,24),"崇拜  ·  "+title+"  /  拨轮 v080",font=font,fill="#ffe1b1",anchor="mm")
            for j in range(4):
                label = ("Lord" if j%2 else "Astra C")+("   特效开启" if j<2 else "   特效关闭")
                draw.text((200+j%2*400,67+j//2*384),label,font=font,fill="#f3effa",anchor="mm")
            picture = cv2.cvtColor(np.asarray(page),cv2.COLOR_RGB2BGR)
            for t in range(-63 if k==0 else -22,80):
                for j,(folder,starts) in enumerate(runs):
                    f = folder / f"f{starts[k]+t:05}.jpg"
                    img = cv2.imread(str(f))
                    if (img[272:480,210:400,2]>130).sum()<3000:
                        raise ValueError(f"Actor missing: {f}")
                    x,y = 10+j%2*400,88+j//2*384
                    picture[y:y+336,x:x+380] = cv2.resize(img[234:492,158:450],(380,336),interpolation=cv2.INTER_CUBIC)
                enc.stdin.write(picture.tobytes())
    if enc.returncode:
        raise RuntimeError(dest)

if __name__=="__main__":
    if len(sys.argv)!=5:
        raise SystemExit(__doc__)
    make([validate(Path(p),bool(i%2),i<2) for i,p in enumerate(sys.argv[1:])])
