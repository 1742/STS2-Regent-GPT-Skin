from pathlib import Path
import av,subprocess as sp, numpy as np, imageio_ffmpeg, tempfile
from PIL import Image,ImageFont,ImageDraw
base=Path(__file__).resolve().parent
source=base.parent/"v294"/"seedance-mini.mp4"
ff=imageio_ffmpeg.get_ffmpeg_exe()
def call(*args,data=None):
    return sp.run([ff,'-loglevel','error',*args],input=data,stdout=sp.PIPE,check=True).stdout
v=list(av.open(str(source)).decode(video=0))
ts=[round(f.time*60) for f in v]+[301]
assert (len(v),ts[97],ts[109],ts[120])==(121,243,273,300)
yuv=[f.to_ndarray(format='yuv420p').tobytes() for f in v]
del v
raw=['-f','f32le','-ar','48000','-ac','2']
audio=np.frombuffer(call('-i',str(source),'-vn',*raw,'pipe:1'),np.float32).reshape(-1,2)
def retime_sound(ticks):
    # Add handles on both sides so atempo has time to settle before the blends.
    speed=30/ticks
    samples=ticks*800
    a,b=243*800,273*800
    if ticks==30: return audio[:301*800].copy()
    stages=3 if speed>4 else 2
    filters=','.join([f'atempo={speed**(1/stages):.10f}']*stages)
    pad,fade=(3600,640) if ticks==5 else (4800,960)
    guard=round(pad*speed)
    segment=audio[a-guard:b+guard].tobytes()
    res=np.frombuffer(call(*raw,'-i','pipe:0','-af',filters,*raw,'pipe:1',data=segment),np.float32).reshape(-1,2)
    result=np.concatenate((audio[:a+samples],audio[b:301*800]))
    mid=res[pad-fade:pad+samples+fade]
    w=np.ones((len(mid),1),np.float32)
    w[:fade*2,0]=np.linspace(0,1,fade*2)
    w[-fade*2:,0]=np.linspace(1,0,fade*2)
    part=result[a-fade:a+samples+fade]
    part[:]=part*(1-w)+mid*w
    return result
def sequence(ticks):
    original=np.repeat(np.arange(121),np.diff(ts))
    # F102–103 preserve the profile. F109 onward the source resumes at normal speed.
    selected={12:list(range(97,109)),8:[97,98,99,100,102,103,106,107],5:[97,99,102,103,106]}
    return np.concatenate((original[:243],selected[ticks],original[273:]))
def bar(active):
    img=Image.new('RGB',(1280,80),'#111320')
    d=ImageDraw.Draw(img)
    def label(x,text,c,sz,bold=False):
        font=ImageFont.truetype('C:/Windows/Fonts/msyh'+('bd' if bold else '')+'.ttc',sz)
        d.text((x,39),text,fill=c,font=font,anchor='lm')
    label(34,'碎星开天','#f6ead8',26,True)
    d.line((168,26,168,54),fill='#555669',width=2)
    label(195,'横切节奏对照','#b6b7cf',21)
    for j,txt in enumerate(['B    200 ms','C    133 ms','D      83 ms']):
        x=570+236*j
        if active==j:
            d.rounded_rectangle((x,14,x+205,66),radius=9,fill='#f7db9f')
        label(x+31,txt,'#201b2d' if active==j else '#9e9eb6',22,active==j)
    return av.VideoFrame.from_image(img).to_ndarray(format='yuv420p').tobytes()
def frame(i,footer):
    f=yuv[i]
    if footer is None: return f
    y=1280*720
    m=y+y//4
    h=1280*80
    n=h+h//4
    return b''.join((f[:y],footer[:h],f[y:m],footer[h:n],f[m:],footer[n:]))
def export(name,seq,sound,height):
    assert len(seq)*800==len(sound)
    sound[-720:]*=np.linspace(1,0,720)[:,None]
    with tempfile.TemporaryDirectory(dir=base) as tmp:
        pcm=Path(tmp)/'audio.raw'
        sound.tofile(pcm)
        cmd=[ff,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s',f'1280x{height}','-r','60','-i','pipe:0',*raw,'-i',str(pcm),'-c:v','libx264','-preset','fast','-crf','13','-threads','6','-c:a','aac','-b:a','192k','-movflags','+faststart',str(base/name)]
        with sp.Popen(cmd,stdin=sp.PIPE) as p:
            for i,b in seq: p.stdin.write(frame(i,b))
            p.stdin.close()
            assert p.wait()==0
    print(name,len(seq),len(seq)/60,flush=True)
comp=[]
tracks=[]
for j,t in enumerate([12,8,5]):
    seq=sequence(t)
    sound=retime_sound(t)
    if j: export(['','C-133ms.mp4','D-083ms.mp4'][j],[(i,None) for i in seq],sound.copy(),720)
    footer=bar(j)
    # Same 1.25-second lead-in and same total viewing window, with extra end hold for review only.
    start=168
    hold=144-(len(seq)-start)
    comp.extend((i,footer) for i in list(seq[start:])+[120]*hold)
    track=sound[start*800:].copy()
    track[:720]*=np.linspace(0,1,720)[:,None]
    track[-1200:]*=np.linspace(1,0,1200)[:,None]
    tracks.append(np.pad(track,((0,hold*800),(0,0))))
export('compare.mp4',comp,np.concatenate(tracks),800)
