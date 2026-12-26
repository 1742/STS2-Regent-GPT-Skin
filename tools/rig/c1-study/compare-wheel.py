"""Compare C1 with the manual Astra C take, using the same 60 Hz source frames."""
from pathlib import Path
import subprocess
import cv2 as cv
import numpy as np
import imageio_ffmpeg as ff

d = Path("build/c1-motion")
v = cv.VideoCapture("design/character/current/skill.mp4")
v.set(cv.CAP_PROP_POS_FRAMES, 120)
video, zoom = [], []

def pair(left, right, w, h):
    z = np.hstack([cv.resize(x, (w, h), interpolation=cv.INTER_AREA) for x in (left, right)])
    for x, label in [(10, "Astra C  /  v080"), (w+10, "C1  /  04")]:
        cv.putText(z, label, (x, 20), 0, .46, (249, 242, 234), 1, cv.LINE_AA)
    return z

for i in range(69):
    a = v.read()[1][:, 720:]
    v.grab()
    b = cv.imread(str(d/"stage"/f"skill{i}.jpg"))
    video.append(pair(a, b[:, 229:979], 540, 648))
    zoom.append(pair(a[95:548, 95:715], b[40:513, 354:979], 420, 310))

cv.imwrite(str(d/"wheel-poses.jpg"), np.vstack([zoom[f] for f in [27,44,49]]))
for name, seq, rate, opts in [
    ("wheel-v080.mp4", video*2, 30, ["-c:v","libx264","-crf","16","-pix_fmt","yuv420p","-movflags","+faststart"]),
    ("wheel-v080.gif", zoom, 24, ["-filter_complex","split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4","-loop","0"])]:
    h,w = seq[0].shape[:2]
    p = str(d/name)
    subprocess.run([ff.get_ffmpeg_exe(),"-loglevel","error","-y","-f","rawvideo","-pix_fmt","bgr24",
                    "-s",f"{w}x{h}","-r",str(rate),"-i","-",*opts,p],
                   input=b"".join(a.tobytes() for a in seq),check=True)
    subprocess.run([ff.get_ffmpeg_exe(),"-v","error","-xerror","-i",p,"-f","null","-"],check=True)
