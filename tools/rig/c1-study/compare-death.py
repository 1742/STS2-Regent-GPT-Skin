from pathlib import Path
import cv2 as cv, numpy as np, subprocess, imageio_ffmpeg as ff
d=Path('build/c1-motion')
v=cv.VideoCapture('design/character/current/death.mp4')
v.set(1,18)
full=[]; close=[]
def pair(a,b,w,h):
    frame=np.hstack([cv.resize(x,(w,h),interpolation=cv.INTER_AREA) for x in [a,b]])
    for x,label in [(12,'Astra C  /  v042'),(w+12,'C1  /  03')]:
        cv.putText(frame,label,(x,23),0,.52,(244,234,219),1,cv.LINE_AA)
    return frame
for i in range(162):
    ok,a=v.read()
    assert ok
    # Astra C occupies the right half. Match initial character heights.
    a=a[0:864,720:1440]
    a[:44]=a[44:45]
    b=cv.imread(str(d/'stage'/f'death{i}.jpg'))[:,240:990]
    full.append(pair(a,b,540,648))
    close.append(pair(a,b,340,408))
v.release()
details=[cv.imread(str(d/'stage'/f'death{i}.jpg'))[106:590,353:895] for i in range(96)]
cv.imwrite(str(d/'death-poses.jpg'),np.vstack([close[i] for i in (45,75,105,120)]))
for name,seq,rate,opts in [('death-v042.mp4',full,30,['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']),('death-wrists.gif',details,24,['-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0']),('death-v042.gif',close[::2],15,['-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0'])]:
    h,w=seq[0].shape[:2];p=str(d/name)
    subprocess.run([ff.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r',str(rate),'-i','-',*opts,p],input=b''.join(a.tobytes() for a in seq),check=True)
    subprocess.run([ff.get_ffmpeg_exe(),'-v','error','-xerror','-i',p,'-f','null','-'],check=True)
