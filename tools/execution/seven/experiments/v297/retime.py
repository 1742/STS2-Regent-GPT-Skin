from pathlib import Path
import av,numpy as np,subprocess as sp,imageio_ffmpeg,json
out=Path(__file__).resolve().parent
root=out.parent
src=root/'v291/edit/acting.mp4'
dst=out/'acting-D.mp4'
# Each 24fps source frame begins on its nearest 60Hz tick; only the burst is remapped.
starts=[(i*5+1)//2 for i in range(130)]
normal=np.repeat(np.arange(129),np.diff(starts)).tolist()
seq=normal[:243]+[97,99,103,104,106]+normal[273:]+[128,128]
assert len(seq)==300
ref={}
cmd=[imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s','1920x1080','-r','60','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','13','-threads','6','-movflags','+faststart',str(dst)]
with sp.Popen(cmd,stdin=sp.PIPE) as p:
    for i,f in enumerate(av.open(str(src)).decode(video=0)):
        y=f.to_ndarray(format="yuv420p")
        ref[i]=y[:1080:8,::8].astype(np.float32)
        for _ in range(seq.count(i)): p.stdin.write(y.tobytes())
    p.stdin.close()
    assert p.wait()==0
c=av.open(str(dst))
v=c.streams.video[0]
assert v.frames==300 and v.duration*v.time_base==5 and v.average_rate==60
error=[]
for i,f in enumerate(c.decode(video=0)):
    y=f.to_ndarray(format="yuv420p")[:1080:8,::8].astype(np.float32)
    error.append(np.abs(y-ref[seq[i]]).mean())
    if 243<=i<=248: assert min(range(96,112),key=lambda k:np.abs(y-ref[k]).mean())==seq[i]
assert len(error)==300 and max(error)<2
print(dst,dst.stat().st_size,'max frame MAE',max(error))
idx={'source':'v291/edit/acting.mp4','fps':60,'seconds':5,'burst':[243,248],'frames':seq,'images':{}}
for f in sorted((root/'v293/reference/green').glob('F*.png')):
    idx['images'][f.name]=round(seq.index(int(f.stem[1:]))/60,5)
print(idx['images'])
(out/'timing.json').write_text(json.dumps(idx,indent=2),encoding='utf8')
