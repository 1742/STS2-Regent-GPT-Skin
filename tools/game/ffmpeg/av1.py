"""Encode from the same JPEG slots as h264.py, measure luma against the shared raw input."""
from pathlib import Path
import re
import hashlib
import struct
import subprocess as sp
import sys
import av
import cv2
import imageio_ffmpeg
import numpy as np

root = Path(__file__).resolve().parents[3]
work = root / '.godot/game-build'
out = root / 'build/dav1d-b/v333'
hashes = {'astra':'b10e56761f4511b92da816696b51140ace19c63145b753c6308a32d4cd58d74d',
          'lord':'5153609fa03d6f33218ead3ff432d8873ab5d83638fbb6b8a69bcc0d1fab352c'}
ff = [imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-y']
raw = ['-f','rawvideo','-s','1920x1080','-r','24']
cv2.setNumThreads(1)

def prepare():
    for name, slots, intro, keep in [
        ('astra',353,240,set(range(172,205))),
        ('lord',649,420,{16,292,319,337,338,339,355,365,368,369})]:
        sources=[p/(name+'.bin') for p in (work/'execution-media',root/'build/h264-repro/reference')]
        source=next((p for p in sources if p.exists() and hashlib.sha256(p.read_bytes()).hexdigest()==hashes[name]),None)
        if not source: raise ValueError(f'No verified 0.2.73 source for {name}')
        with source.open('rb') as stream:
            chunks = [stream.read(n) for n in struct.unpack(f'<{slots}I',stream.read(slots*4))]
        frames = [c for c in chunks if c.startswith(b'\xff\xd8')]
        for section, images in [('start',[f for i,f in enumerate(frames[:intro]) if i not in keep]),
                                ('loop',frames[intro:])]:
            src = out / f'{name}.{section}.yuv'
            with sp.Popen(ff+raw+['-pix_fmt','bgr24','-i','-','-vf',
                    'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
                    '-f','rawvideo',str(src)],stdin=sp.PIPE) as proc:
                for data in images:
                    proc.stdin.write(memoryview(cv2.imdecode(np.frombuffer(data,np.uint8),cv2.IMREAD_COLOR)))
                proc.stdin.close()
                if proc.wait(): raise RuntimeError(src)
            print(src,len(images),flush=True)

def encode(src,dst,crf,preset,count):
    with av.open(str(dst),'w',format='ivf') as mux, src.open('rb') as data:
        st=mux.add_stream('libsvtav1',rate=24)
        st.width,st.height,st.pix_fmt=1920,1080,'yuv420p'
        st.codec_context.colorspace=st.codec_context.color_primaries=st.codec_context.color_trc=1
        st.codec_context.color_range=1
        st.options={'crf':str(crf),'preset':str(preset),'svtav1-params':'tune=1:lp=6:film-grain=0'}
        for i in range(count):
            f=av.VideoFrame.from_ndarray(np.fromfile(data,np.uint8,1920*1620).reshape(1620,1920),format='yuv420p')
            f.pts=i
            mux.mux(st.encode(f))
        mux.mux(st.encode(None))

def measure(src,video,count):
    stats=out/'score.txt'
    scores=[]
    for filt,field in [('psnr','mse_y'),('ssim','Y')]:
        sp.run(ff+raw+['-pix_fmt','yuv420p','-i',str(src),'-i',str(video),'-filter_complex',
            f'[0:v][1:v]{filt}=stats_file=score.txt:shortest=1','-frames:v',str(count),'-f','null','-'],
            cwd=out,check=True)
        vals=np.array([float(x) for x in re.findall(r' '+field+r':([.0-9]+)',stats.read_text())])[:count]
        if len(vals)!=count: raise ValueError((video,len(vals),count))
        scores.append(vals)
    return np.column_stack(scores)

def report(name,arrays,size):
    mse,ssim=np.vstack(arrays).T
    print(name,len(mse),round(size/2**20,3),'MiB',round(10*np.log10(255**2/mse.mean()),3),
          'dB',round(ssim.mean(),6),'SSIM p05',round(np.percentile(ssim,5),6),flush=True)

if __name__=='__main__':
    out.mkdir(exist_ok=True,parents=True)
    if sys.argv[1]=='prepare':
        prepare()
        sys.exit()
    if sys.argv[1] not in ('A','17-5','14-5'):
        raise ValueError('Only complete films can be staged')
    folder=out/sys.argv[1]
    folder.mkdir(exist_ok=True)
    results=[]
    size=0
    for section,count in [('astra.loop',54),('astra.start',207),('lord.loop',168),('lord.start',410)]:
        src=out/(section+'.yuv')
        if src.stat().st_size!=count*1920*1620:
            raise ValueError(src)
        if sys.argv[1]=='A':
            video=work/'execution-h264'/(src.stem+'.mp4')
        else:
            video=folder/(src.stem+'.ivf')
            crf,preset=map(int,sys.argv[1].split('-'))
            encode(src,video,crf,preset,count)
        length=video.stat().st_size
        result=measure(src,video,count)
        np.savetxt(folder/(src.stem+'.csv'),result,delimiter=',',header='mse_y,ssim_y')
        report(video.name,[result],length)
        size+=length
        results.append(result)
    report(folder.name,results,size)
