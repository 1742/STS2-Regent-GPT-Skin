"""Compare C1 with the Astra C v069, matching the shortened hold in stage.mjs."""
from pathlib import Path
import subprocess
import cv2 as cv
import numpy as np
import imageio_ffmpeg as ff

d = Path("build/c1-motion")
v = cv.VideoCapture("design/character/current/attack.mp4")
original = [v.read()[1][:,720:] for _ in range(154)]
video, zoom = [], []

def pair(left, right, w, h):
    z = np.hstack([cv.resize(x, (w, h), interpolation=cv.INTER_AREA) for x in (left, right)])
    for x, label in [(10, "Astra C  /  v069"), (w+10, "C1  /  05")]:
        cv.putText(z, label, (x, 20), 0, .46, (249, 242, 234), 1, cv.LINE_AA)
    return z

for i in range(54):
    frame = round(i*16/13) if i<14 else 16+round((i-13)*20/7) if i<20 else i+16
    a = original[15+2*frame]
    b = cv.imread(str(d/"stage"/f"attack{i}.jpg"))
    video.append(pair(a, b[:, 229:979], 540, 648))
    zoom.append(pair(a[36:536, 90:720], b[0:521, 345:1001], 420, 333))

cv.imwrite(str(d/"decree-poses.jpg"), np.vstack([zoom[f] for f in [13,22,43]]))
for name, seq, rate, opts in [
    ("decree-v069.mp4", video*2, 30, ["-c:v","libx264","-crf","16","-pix_fmt","yuv420p","-movflags","+faststart"]),
    ("decree-v069.gif", zoom, 24, ["-filter_complex","split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4","-loop","0"])]:
    h,w = seq[0].shape[:2]
    p = str(d/name)
    subprocess.run([ff.get_ffmpeg_exe(),"-loglevel","error","-y","-f","rawvideo","-pix_fmt","bgr24",
                    "-s",f"{w}x{h}","-r",str(rate),"-i","-",*opts,p],
                   input=b"".join(a.tobytes() for a in seq),check=True)
    subprocess.run([ff.get_ffmpeg_exe(),"-v","error","-xerror","-i",p,"-f","null","-"],check=True)
