"""Compare idle v3 to v4 and check each rendered tail pivot."""
import json
import subprocess
from pathlib import Path
import cv2 as cv
import numpy as np
import imageio_ffmpeg as ff
import idle_tail as tail

d=Path('build/c1-motion')
old,new=[json.loads((d/(name+'.json')).read_text()) for name in ('idle-v3','idle')]
assert len(old)==len(new)==720
for a,b in zip(old,new):
    assert all(b['j'][k]==v for k,v in a['j'].items() if k!='tip')
p=np.array([[frame['j'][key] for key in tail.keys] for frame in new])
links=np.diff(p,axis=1)
error=np.max(abs(np.linalg.norm(links,axis=2)-tail.length))
assert error<1e-8
for positions,vectors in zip(p,links):
    turns=np.arctan2(vectors[:,1],vectors[:,0])-tail.angles
    coords=(positions-positions[0]+tail.rest[0]).astype('f')
    x,y=tail.inverse(*coords.T,turns)
    assert np.max(abs(np.column_stack([x,y])-tail.rest))<.001
steps=np.linalg.norm(np.diff(p,axis=0),axis=2)
assert np.all(np.linalg.norm(p[0]-p[-1],axis=1)<=steps.max(axis=0)*1.05+.001)
print('720 frames, 7 links, length',tail.length,'max error',error,'tip range',np.ptp(p[:,-1],axis=0))
exe=ff.get_ffmpeg_exe()
def writer(name,w,h,fps,opts):
    return subprocess.Popen([exe,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r',str(fps),'-i','-',*opts,str(d/name)],stdin=subprocess.PIPE)
mp4=['-c:v','libx264','-threads','4','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
gif=['-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0']
outputs=['idle-tail.mp4','idle-tail.gif','idle-tail-rig.mp4']
full=writer(outputs[0],1000,600,30,mp4)
clip=writer(outputs[1],660,355,15,gif)
rig=writer(outputs[2],660,356,30,mp4)
inputs=[cv.VideoCapture(str(d/(name+'.mp4'))) for name in ('idle-v3','idle')]
def pair(ims,w,h):
    z=np.hstack([cv.resize(im,(w,h),interpolation=cv.INTER_AREA) for im in ims])
    for x,label in [(10,'C1  /  03'),(w+10,'C1  /  04')]:
        cv.putText(z,label,(x,22),0,.49,(249,242,234),1,cv.LINE_AA)
    return z
for i,joints in enumerate(p):
    imgs=[v.read()[1] for v in inputs]
    full.stdin.write(pair([im[:,230:980] for im in imgs],500,600).tobytes())
    crops=[im[452:807,239:569] for im in imgs]
    if i%2==0 and i<240:
        clip.stdin.write(pair(crops,330,355).tobytes())
    overlay=crops[1].copy()
    pts=np.rint(joints+[71,-362]).astype('int32')
    cv.polylines(overlay,[pts],False,(195,246,65),2,cv.LINE_AA)
    for pt in pts:cv.circle(overlay,pt,4,(248,253,255),-1,cv.LINE_AA)
    rig.stdin.write(cv.resize(np.hstack([crops[1],overlay]),(660,356)).tobytes())
for proc in (full,clip,rig):
    proc.stdin.close()
    assert proc.wait()==0
for name in outputs:
    subprocess.run([exe,'-v','error','-xerror','-i',str(d/name),'-f','null','-'],check=True)
