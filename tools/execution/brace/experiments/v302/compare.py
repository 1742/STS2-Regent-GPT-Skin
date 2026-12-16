from pathlib import Path
from PIL import Image, ImageFont, ImageDraw
import imageio_ffmpeg, subprocess as sp, av, tempfile
out=Path(__file__).resolve().parent
left=out.parent/'v301/seedance-2.0-mini.mp4'
right=out/'seedance-2.5.mp4'
bg='#121420'
w,h=1920,620
bar=Image.new('RGB',(w,80),bg)
d=ImageDraw.Draw(bar)
def label(x,t,y=39,size=24,col='#f8f5ed',bold=False,anchor='lm'):
    f=ImageFont.truetype('C:/Windows/Fonts/msyh'+('bd' if bold else '')+'.ttc',size)
    d.text((x,y),t,font=f,fill=col,anchor=anchor)
for j,(v,head,body,color) in enumerate([('301','Seedance 2.0 Mini','八图  /  无时间戳','#c7beff'),('302','Seedance 2.5','八图  /  无时间戳','#98e5ce')]):
    x=960*j
    d.rounded_rectangle((x+25,21,x+116,59),radius=6,fill=color)
    label(x+70,'v'+v,size=21,col=bg,bold=True,anchor='mm')
    label(x+141,head,bold=True)
    label(x+930,body,size=21,col='#c7cbdd',anchor='rm')
d.line((960,23,960,57),fill='#454a64',width=2)
with tempfile.TemporaryDirectory(dir=out) as tmp:
    bmp=Path(tmp)/'label.png'
    bar.save(bmp)
    cmd=[imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-i',str(left),'-i',str(right),'-i',str(bmp),
        '-filter_complex','[0:v]fps=60,scale=960:540:flags=lanczos,setsar=1[a];[1:v]fps=60,scale=960:540:flags=lanczos,setsar=1[b];[a][b]hstack=shortest=1,pad=1920:620:0:80[c];[c][2:v]overlay=0:0:repeatlast=1[v]',
        '-map','[v]','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-preset','fast','-threads','6','-movflags','+faststart',str(out/'compare.mp4')]
    sp.run(cmd,check=True)
for f in (left,right,out/'compare.mp4'):
    c=av.open(str(f))
    v=c.streams.video[0]
    print(f.name,v.width,v.height,v.frames,float(v.duration*v.time_base),len(c.streams.audio))
    if f==out/'compare.mp4':
        for i,frame in enumerate(c.decode(video=0)):
            if i==136: frame.to_image().resize((1280,413)).save(out/'check.jpg',quality=92)
        assert i>=294
