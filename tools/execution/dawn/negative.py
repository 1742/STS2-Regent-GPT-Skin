"""Keep the final RGB masters and PCM, including the set of unprojected plates.
The record for each negative contains decoded frame hashes and an exact PCM hash.
Restore and verify masters elsewhere with only the masters directory + --check.
"""
import argparse, hashlib, json, shutil, subprocess, wave
from itertools import islice
from types import SimpleNamespace
from cinema import SRC, WORK, FF, ffrun, video
from export import raw_file, raw_data
from release import pipeline
from conform import LOCK, digest

def cutlist(label):
    w=WORK/label
    d=SRC/label
    capture=raw_file(WORK/'tests'/('run'+label[1:]))
    if not capture:raise FileNotFoundError('Run capture.ps1 first')
    film,_,actors=pipeline(SimpleNamespace(master=w,bookends=w,overture=None,
        pledge=None,wide=None,newsky=None,imprint=None,coda=w/'home',
        edition=LOCK['pledge'],flock=LOCK['landing']))
    return {
        'lord': ([(w/'scene.mkv',0,341),(capture,341,505)],d/'print/screen.wav'),
        'swallow': (film,d/'swallow/swallow.wav'),
        'acting': ([(w/'actor.mkv',0,425)],None),
        'acting-swallow': (actors,None),
        'plates': ([(w/'empty.mkv',0,449)],None),
    }

def write_reel(dst,parts,sound):
    if len(parts)==1 and not sound and parts[0][1]==0:
        if dst.exists():raise FileExistsError(dst)
        shutil.copyfile(parts[0][0],dst)
        return
    args=[]
    pipes=[]
    for i,(src,a,b) in enumerate(parts):
        if src.suffix=='.rgb':
            args+=['-f','rawvideo','-pixel_format','rgb24','-video_size',src.stem,'-framerate','24']
        args+=['-i',src]
        pipes.append(f'[{i}:v]trim=start_frame={a}:end_frame={b},format=rgb24,setsar=1,settb=1/24,setpts=N[v{i}]')
    pipes.append(''.join(f'[v{i}]' for i in range(len(parts)))+
        f'concat=n={len(parts)}:v=1:a=0,settb=1/24,setpts=N,format=bgr0[out]')
    audio=['-an']
    if sound:
        args+=['-i',sound]
        audio=['-map',f'{len(parts)}:a','-c:a','pcm_s16le']
    ffrun(*args,'-filter_complex_threads','5','-filter_complex',';'.join(pipes),'-map','[out]',
        *audio,'-r','24','-c:v','ffv1','-level','3','-pix_fmt','bgr0','-threads','5',dst)

def hashed(frames):
    for rgb in frames:
        if rgb.shape!=(1080,1920,3):raise ValueError(rgb.shape)
        yield hashlib.sha256(rgb.data).hexdigest()

def source(parts,sound):
    frames=[]
    cuts=[]
    for src,a,b in parts:
        raw=src.suffix=='.rgb'
        segment=raw_data(src)[a:b] if raw else islice(video(src),a,b)
        values=list(hashed(segment))
        if len(values)!=b-a:raise ValueError((src,a,b,len(values)))
        cuts.append({'source':('viewport' if raw else src.name),'first':a,'stop':b,'at':len(frames)})
        frames+=values
    info=dict(fps=24,size=[1920,1080],count=len(frames),cuts=cuts,rgb24_sha256=frames)
    if sound:
        with wave.open(str(sound),'rb') as wav:
            if (wav.getnchannels(),wav.getsampwidth(),wav.getframerate(),wav.getnframes())!=(2,2,48000,len(frames)*2000):
                raise ValueError(wav.getparams())
            info['stereo_pcm_s16le_sha256']=hashlib.sha256(wav.readframes(wav.getnframes())).hexdigest()
    return info

def check(dst,info):
    if digest(dst)!=info['sha256']:raise ValueError('container '+dst.name)
    actual=list(hashed(video(dst)))
    if actual!=info['rgb24_sha256']:
        diff=[i for i,(a,b) in enumerate(zip(actual,info['rgb24_sha256'])) if a!=b]
        raise ValueError((dst.name,len(actual),info['count'],diff[:12]))
    if 'stereo_pcm_s16le_sha256' in info:
        pcm=subprocess.check_output([FF,'-v','error','-nostdin','-i',dst,'-vn','-c:a','pcm_s16le','-f','s16le','-'])
        if len(pcm)!=len(actual)*8000 or hashlib.sha256(pcm).hexdigest()!=info['stereo_pcm_s16le_sha256']:
            raise ValueError('PCM '+dst.name)
    print(dst.name,len(actual),'RGB frames OK, PCM',len(actual)*2000 if 'stereo_pcm_s16le_sha256' in info else '-',flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('label')
    p.add_argument('--check',action='store_true')
    p.add_argument('--only',nargs='+')
    a=p.parse_args()
    out=SRC/a.label/'masters'
    if a.check:
        parts={f.stem:None for f in out.glob('*.json')}
        if not parts:raise FileNotFoundError(out)
    else:
        out.mkdir(parents=True,exist_ok=True)
        parts=cutlist(a.label)
    for name in a.only or parts:
        dst=out/(name+'.mkv')
        side=dst.with_suffix('.json')
        if a.check:
            report=json.loads(side.read_text('utf-8'))
        else:
            print('Writing',name,flush=True)
            if side.exists():raise FileExistsError(side)
            write_reel(dst,*parts[name])
            report=source(*parts[name])
            report.update(sha256=digest(dst),bytes=dst.stat().st_size)
        check(dst,report)
        if not a.check:side.write_text(json.dumps(report,indent=2)+'\n','utf-8')
