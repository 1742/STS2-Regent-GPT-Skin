"""Offline review of the same procedural actor used in the combat test."""
import subprocess as sp
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import numpy as np,cv2,sys
work=Path("build/astra-orbits")
dest=Path("design/character/studies/astra-orbits")
exe=work/"bin/bin/Orbits/release/Orbits.exe"
ff=Path(".godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe")
names=dict(enumerate("星弈 引弦 天衡 拨轮 尾令 垂印 星扇".split(),56))
names.update(enumerate("叠轨垂印 切线摘星 悬天落律 折扇定音 一线悬星".split(),63))
names.update(enumerate("悬丝裁星 叠轨敕落 天倾一线 周天逆拨".split(),68))
names[72]="静听星落"
names.update({73:"尾星相扣",74:"抱臂星判",75:"垂眸裁星",76:"星环观测"})
bg=(25,29,47)
def label(im,xy,txt,size=20,color='#ffe6ab',anchor="mm"):
    ImageDraw.Draw(im).text(xy,txt,font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',size),fill=color,anchor=anchor)
def play(r,t,fps,w,h,ids):
    with sp.Popen([exe,str(r),t,str(fps),str(w),str(h),*map(str,ids)],stdout=sp.PIPE) as proc:
        while a:=proc.stdout.read(w*h*4):
            yield Image.frombytes('RGBA',(w,h),a)
    assert proc.returncode==0
def keys(r,ids):
    path=dest/f"r{r}";path.mkdir(exist_ok=True,parents=True)
    w,h=550,620
    v=play(r,"keys",60,w,h,ids)
    W,H=226,255
    out=Image.new('RGB',(W*len(ids),H*4+52),bg)
    for j,i in enumerate(ids):
        label(out,(W*(j+.5),27),f"v0{i}   {names[i]}",19)
        for k in range(6):
            a=next(v)
            if k<2:continue
            if k%2:
                mask=a.getchannel('A');a=Image.new('RGBA',a.size,'#e6d8eb');a.putalpha(mask)
            else:
                a.save(path/f"{i}-{k//2}.png")
            b=a.resize((W,H),Image.Resampling.LANCZOS)
            out.paste(b,(W*j,52+H*[0,2,1,3][k-2]),b)
    assert next(v,None)==None
    out.save(path/"keys.png")
def panel(width,height,count):
    im=Image.new("RGB",(width*count,height+88),bg)
    draw=ImageDraw.Draw(im)
    for j in range(count):
        draw.rounded_rectangle((j*width+3,50,(j+1)*width-3,height+48),radius=10,fill='#242a40')
        draw.ellipse((width*(j+.31),height*.934+50,width*(j+.69),height*.954+50),fill='#17192c')
    return im
def encode(path,w,h,fps):
    return sp.Popen([ff,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r',str(fps),'-i','-','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',path],stdin=sp.PIPE)
def movie(r,ids,test,fps,w,h,duration):
    path=dest/f"r{r}";path.mkdir(exist_ok=True,parents=True)
    W=w*len(ids)
    base=panel(w,h,len(ids))
    for j,i in enumerate(ids):label(base,(w*(j+.5),25),f"v0{i}   {names[i]}",19)
    count=round(fps*duration)
    with encode(path/f'{test}.mp4',*base.size,fps) as proc:
        samples=np.memmap(work/f'frames-{r}.bin',mode='w+',dtype='uint8',shape=(count,h,W,3))
        frames=play(r,test,fps,w,h,ids)
        for j,i in enumerate(ids):
            plate=base.crop((w*j,50,w*j+w,50+h))
            for f in range(count):
                img=next(frames);p=plate.copy();p.paste(img,(0,0),img)
                samples[f,:,j*w:j*w+w]=np.asarray(p)
        assert next(frames,None)==None
        for frame,a in enumerate(samples):
            im=base.copy();im.paste(Image.fromarray(a),(0,50))
            t=frame/fps
            q=[(0,'待机'),(.30,'准备'),(1.04,'瞄准'),(1.4,'释放'),(1.68,'余势'),(2.12,'回位')] if test=='block' else [(0,'待机'),(.35,'准备'),(1.02,'保持'),(1.97,'释放'),(2.26,'余势'),(3.25,'短瞄'),(3.5,'中途取消'),(4.13,'再瞄'),(5.12,'完整取消'),(6.02,'拖起'),(6.1,'快速打出'),(6.41,'余势')]
            if test=='overlap':q=[(0,'待机'),(.15,'取消与再拿'),(2.41667,'出手'),(3.6,'连打'),(4.46667,'第一张'),(4.66667,'第二张'),(4.93333,'第三张'),(5.28333,'第四张')]
            u,txt=next((s,l) for s,l in q[::-1] if t>=s)
            label(im,(20,h+68),f'{t:.2f} s    /    {txt}   +{round(1000*(t-u)):03d} ms',16,'#dedcf2','lm')
            ImageDraw.Draw(im).rectangle((W*.28,h+67,W*.28+W*.69*t/duration,h+69),fill='#dfbe80')
            proc.stdin.write(im.tobytes())
    assert proc.returncode==0
if __name__=="__main__":
    r=int(sys.argv[1])
    defaults={1:list(range(56,63)),2:[57,58,59,61,62],3:list(range(63,68)),5:[68,69,70,71],
              6:[68,69,70,72],7:[68,69,70,72],8:[68,69,70,72],9:[73,74],10:[73,74],11:[68,74,75],12:[68,69,70,72,75],13:[68,69,70,72,75],15:[68,75,76],16:[68,75,76],17:[68,75,76],18:[68,75,76],19:[68,75,76],20:[68,69,70,72,75,76],21:[68,69,70,72,75,76]}
    ids=list(map(int,sys.argv[3:])) or defaults.get(r,[68,69,70,72,75])
    if sys.argv[2]=="keys":keys(r,ids)
    if sys.argv[2]=="block":movie(r,ids,"block",40,236,278,2.65)
    if sys.argv[2]=="audition":movie(r,ids,"audition",60,306,360,7.30)
    if sys.argv[2]=="overlap":movie(r,ids,"overlap",60,306,360,6.55)
