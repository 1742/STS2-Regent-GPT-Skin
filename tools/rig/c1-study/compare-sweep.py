from pathlib import Path
import cv2 as cv, numpy as np, subprocess, imageio_ffmpeg as ff
d=Path('build/c1-motion')
v=cv.VideoCapture('design/character/current/sweep.mp4')
v.set(1,18)
full=[]; close=[]
detail=[cv.imread(str(d/'stage'/f'sweep{i}.jpg'))[190:550,265:735] for i in range(45)]

def pair(a,b,w,h):
    frame=np.hstack([cv.resize(x,(w,h),interpolation=cv.INTER_AREA) for x in [a,b]])
    for x,label in [(12,'Astra C  /  v049'),(w+12,'C1  /  02')]:
        cv.putText(frame,label,(x,23),0,.52,(244,234,219),1,cv.LINE_AA)
    return frame
for i in range(-10,62):
    a=v.read()[1][:,720:]
    k=max(0,min(44,i))
    b=cv.imread(str(d/'stage'/f'sweep{k}.jpg'))
    full.append(pair(a,b[:,230:980],540,648))
    close.append(pair(a[125:725,20:710],b[65:690,250:969],480,418))
cv.imwrite(str(d/'sweep-poses.jpg'),np.vstack([close[10+i] for i in (8,13,16,22)]))
for name,seq,rate,opts in [('sweep-v049.mp4',full*2,50,['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']),('sweep-hand.gif',detail+[detail[-1]]*6,15,['-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0']),('sweep-v049.gif',close,25,['-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0'])]:
    h,w=seq[0].shape[:2];p=str(d/name)
    subprocess.run([ff.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r',str(rate),'-i','-',*opts,p],input=b''.join(a.tobytes() for a in seq),check=True)
    subprocess.run([ff.get_ffmpeg_exe(),'-v','error','-xerror','-i',p,'-f','null','-'],check=True)
