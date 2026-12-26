"""Rebuild the selected 24 fps Lord opening and its offline B-H7 preview."""
from pathlib import Path
import hashlib
import subprocess
import tempfile
import shutil
import uuid

import av
from imageio_ffmpeg import get_ffmpeg_exe
import numpy as np
from scipy.io import wavfile
from scipy import signal

tools = Path(__file__).resolve().parent
root = tools.parents[3]
source = root / 'assets/execution/lord/v334/redesign/marquee/source'
preview = root / 'design/execution/lord/v334'
BASE = source / 'B-H7.mp4'
FMT = 'format=yuv420p,setsar=1,settb=1/24,setpts=N'
ENC = ['-c:v','libx264','-preset','fast','-crf','14','-pix_fmt','yuv420p',
       '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart']


def ff(*args):
    subprocess.run([get_ffmpeg_exe(), '-v', 'error', '-n', *args], check=True)


def sheet(src, dest, numbers, layout, width):
    pick = '+'.join(f'eq(n,{n})' for n in numbers)
    ff('-i',src,'-vf',f"select='{pick}',scale={width}:-2,tile={layout}:padding=2",
       '-frames:v','1','-q:v','2',dest)


def sounds(fn):
    # Distant ink snap, diagonal rush, paper landing, steel. Stereo dry transients.
    sr=48000
    mix=np.zeros((43*2000,2))
    rng=np.random.default_rng(13155)
    def add(n,x,pan,gain):
        ix=round((n+delay)*2000)
        a=np.asarray(x[:len(mix)-ix])
        a=a/(np.max(np.abs(a))+1e-8)
        st=np.broadcast_to(np.asarray(pan),(len(a),))
        theta=(st+1)*np.pi/4
        mix[ix:ix+len(a)]+=gain*a[:,None]*np.column_stack([np.cos(theta),np.sin(theta)])
    def air(n,d,lo,hi,p1,p2,gain):
        t=np.arange(round(d*2000))/(d*2000)
        x=signal.sosfilt(signal.butter(2,[lo,hi],fs=sr,output='sos',btype='bandpass'),rng.normal(size=t.size))
        add(n,x*np.sin(t*np.pi)**1.7,p1+(p2-p1)*t,gain)
    def stamp(n,pan,pitch,gain):
        t=np.arange(12800)/sr
        th=2*np.pi*pitch*(t+.008*(1-np.exp(-t*114)))
        pop=np.sin(th)*np.exp(-t*27)+.25*np.sin(th*2.1)*np.exp(-t*85)
        add(n,pop*(1-np.exp(-t*810)),pan,gain)
        air(n-.19,.68,1300,5430,pan,pan,gain*.85)
    def stem(name,center,at,before,after,pan,gain):
        _,y=wavfile.read(root/'assets/execution/lord/shared/sound/stems'/(name+'.wav'))
        a=round(center*sr)
        y=y[a-before*2000:a+after*2000].mean(axis=1)
        w=signal.windows.tukey(len(y),.32)
        add(at-before,y*w,pan,gain)
    delay=0
    air(7.6,5.1,225,3500,-.65,.71,.155)
    air(8.5,4.2,3400,9200,-.75,.8,.052)
    stamp(9.05,-.35,119,.12)
    delay=10
    stem('wood',13.11,12.95,1,5,-.4,.104)
    stamp(13,-.25,89,.125)
    air(12.8,4.5,350,2300,.9,-.45,.13)
    stamp(15.8,.35,152,.088)
    air(16.05,4.4,520,5850,-.6,.8,.18)
    stem('hilt',3.88,18.9,2,11,-.19,.225)
    stem('cloth',13.12,22,2,6,.2,.107)
    stamp(24.55,0,71,.202)
    stem('glass',4.08,25.25,2,7,.24,.08)
    delay=0
    air(11,11,700,3900,-.6,.82,.036)
    air(12,10,4200,10600,-.4,.9,.016)
    mix[-4000:]*=np.linspace(1,0,4000)[:,None]
    wavfile.write(fn,sr,np.int16(mix*32767))



def publish(src, dest):
    # Renaming out of a Windows TemporaryDirectory retains its owner-only ACL.
    # Create the replacement in the public preview directory before swapping.
    tmp = dest.with_name(f'.{dest.name}.{uuid.uuid4().hex}.tmp')
    with tmp.open('xb') as target:
        with src.open('rb') as source:
            shutil.copyfileobj(source, target)
    try:
        tmp.replace(dest)
    finally:
        tmp.unlink(missing_ok=True)


def render(folder, check):
    td=Path(folder)
    selected = root/'assets/execution/lord/v334/selected'
    tail = td/'H-7.mp4'
    with subprocess.Popen(['node',tools/'panel.cjs'],cwd=root,stdout=subprocess.PIPE) as panel:
        subprocess.run([get_ffmpeg_exe(),'-v','error','-f','rawvideo','-pix_fmt','rgba',
            '-s','1920x1080','-r','24','-i','-','-i',selected/'clean.mp4','-i',selected/'ending.m4a',
            '-filter_complex','[1:v]scale=in_color_matrix=bt709,format=rgb24[bg];[bg][0:v]overlay=format=rgb:shortest=1,scale=out_color_matrix=bt709,format=yuv420p[v]',
            '-map','[v]','-map','2:a',*ENC,'-c:a','copy',tail],stdin=panel.stdout,check=True)
        assert panel.wait()==0
    ff('-i',tail,'-vf',r'select=eq(n\,48)','-frames:v','1',td/'H-7.png')
    match=td/'match.png'
    ff('-i',BASE,'-vf',r'select=eq(n\,85)','-frames:v','1',match)
    sounds(td/'air.wav')
    graph=[f'[0:v]scale=out_color_matrix=bt709:out_range=tv,{FMT}[p]',
           f'[1:v]trim=start_frame=85:end_frame=233,{FMT}[s]',
           f'[3:v]{FMT}[t]',
           '[p][s][t]concat=n=3:v=1:a=0,settb=1/24,setpts=N[v]',
           '[1:a]atrim=start_sample=134000:end_sample=936000,asetpts=PTS-STARTPTS[ring]',
           '[2:a][ring]acrossfade=ns=18000:c1=qsin:c2=qsin[a]']
    end=td/'Marquee.mp4'
    with subprocess.Popen(['node',tools/'marquee.cjs',match,source/'Finale.png'],stdout=subprocess.PIPE) as raw:
        subprocess.run([get_ffmpeg_exe(),'-v','error','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','24','-i','-','-i',BASE,'-i',td/'air.wav','-i',tail,'-filter_complex',';'.join(graph),'-map','[v]','-map','[a]','-r','24',*ENC,'-c:a','aac','-b:a','256k',end],stdin=raw.stdout,check=True)
        assert raw.wait()==0
    with av.open(str(end)) as film:
        v,a=film.streams.video[0],film.streams.audio[0]
        print(v.frames, v.average_rate, float(a.duration*a.time_base))
        assert v.frames==435 and abs(float(a.duration*a.time_base)-435/24)<.002
    ff('-i',end,'-filter_complex',f'[0:v]trim=end_frame=110,{FMT}[v];[0:a]atrim=end_sample=220000,afade=t=out:ss=216000:ns=4000[a]','-map','[v]','-map','[a]',*ENC,'-c:a','aac','-b:a','224k',td/'Marquee-clip.mp4')
    sheet(end,td/'Marquee-frames.jpg',[9,11,13,15,17,19,21,22,23,24,25,27,29,34,45,53],'4x4',384)
    for f in ('Marquee.mp4','Marquee-clip.mp4','Marquee-frames.jpg','H-7.mp4','H-7.png'):
        if check:
            if hashlib.sha256((td/f).read_bytes()).digest() != hashlib.sha256((preview/f).read_bytes()).digest():
                raise RuntimeError(f'Changed render: {f}')
            print('Matched', f)
        else:
            publish(td/f,preview/f)


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Compare outputs without replacing them')
    args = parser.parse_args()
    if not args.check:
        preview.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=preview) as folder:
        render(folder, args.check)
