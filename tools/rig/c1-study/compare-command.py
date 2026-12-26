from pathlib import Path
import cv2 as cv, numpy as np, subprocess, imageio_ffmpeg as ff
d=Path('build/c1-motion')
v=cv.VideoCapture('design/character/current/command.mp4')
v.set(1,20)
full=[]; close=[]
def pair(a,b,w,h):
    frame=np.hstack([cv.resize(x,(w,h),interpolation=cv.INTER_AREA) for x in [a,b]])
    for x,label in [(12,'Astra C  /  v047'),(w+12,'C1  /  02')]:
        cv.putText(frame,label,(x,23),0,.52,(244,234,219),1,cv.LINE_AA)
    return frame
for i in range(-10,72):
    a=v.read()[1][:,720:]
    k=max(0,min(34,round(i*30/50)))
    b=cv.imread(str(d/'stage'/f'command{k}.jpg'))
    full.append(pair(a,b[:,230:980],540,648))
    close.append(pair(a[62:552,35:685],b[18:530,281:961],520,392))
cv.imwrite(str(d/'command-poses.jpg'),np.vstack([close[10+i] for i in (16,23,25,36)]))
for name,seq,rate,opts in [('command-v047.mp4',full*2,50,['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']),('command-v047.gif',close[::2],12.5,['-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0'])]:
    h,w=seq[0].shape[:2];p=str(d/name)
    subprocess.run([ff.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r',str(rate),'-i','-',*opts,p],input=b''.join(a.tobytes() for a in seq),check=True)
    subprocess.run([ff.get_ffmpeg_exe(),'-v','error','-xerror','-i',p,'-f','null','-'],check=True)
