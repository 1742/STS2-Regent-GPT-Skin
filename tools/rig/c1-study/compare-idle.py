"""C1 idle comparison, synchronized at 30 fps, with a full lower-body loop."""
from pathlib import Path
import json, subprocess
import cv2 as cv
import numpy as np
import imageio_ffmpeg as ff

d = Path('build/c1-motion')
clips = ['idle-v1','idle']
for clip in clips:
    frames = json.loads((d/(clip+'.json')).read_text())
    assert len(frames)==720
    for name in ('hip','nk','fk','nf','ff','head','tip'):
        positions = np.array([f['j'][name] for f in frames])
        span = np.ptp(positions,axis=0)
        print(clip, name, span.round(2))
        if name in ('nf','ff'):
            assert not span.any()
        steps=np.linalg.norm(np.diff(positions,axis=0),axis=1)
        assert np.linalg.norm(positions[-1]-positions[0])<=steps.max()*1.05+.001
ffmpeg=ff.get_ffmpeg_exe()
def output(name,w,h,fps,args):
    return subprocess.Popen([ffmpeg,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r',str(fps),'-i','-',*args,str(d/name)],stdin=subprocess.PIPE)
mp4='idle-compare.mp4'
gif='idle-legs.gif'
a=output(mp4,1000,600,30,['-c:v','libx264','-threads','5','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart'])
b=output(gif,680,339,15,['-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0'])
inputs=[cv.VideoCapture(str(d/(clip+'.mp4'))) for clip in clips]
def pair(images,w,h):
    out=np.hstack([cv.resize(im,(w,h),interpolation=cv.INTER_AREA) for im in images])
    for x,label in [(12,'C1  /  01'),(w+12,'C1  /  02')]:
        cv.putText(out,label,(x,23),0,.52,(249,242,234),1,cv.LINE_AA)
    return out
for i in range(720):
    imgs=[v.read()[1] for v in inputs]
    a.stdin.write(pair([im[:,230:980] for im in imgs],500,600).tobytes())
    if i%2==0:
        b.stdin.write(pair([im[337:883,315:863] for im in imgs],340,339).tobytes())
for p in (a,b):
    p.stdin.close()
    assert p.wait()==0
for file in (mp4,gif):
    subprocess.run([ffmpeg,'-v','error','-xerror','-i',str(d/file),'-f','null','-'],check=True)
