"""A virtual print. Never writes back into an existing negative.
The reusable v156 strips are read on demand. Rendering the entire lossless master is optional."""
from stock import *
from brine import save,load,CELL,gate,RATE,TOTAL
from parting import splice
from lapwing import Eyes,KITE,body,lid
from tempfile import TemporaryDirectory

AUDIO=SRC/'v206/splinter/mix.wav'
FOLD=SRC/'v223/chimes/exit.wav'
POSTER=SRC/'v225/match/press.mkv'
SWITCH=TURNIN+11
OMIT=24
ACT=HOLD-OMIT

@contextmanager
def press(path,dims=SIZE,sound=None,quality=12,rate=24,key=24,preset='fast',codec=None):
    """Pipe sRGB cels to the video encoder. Give 48kHz WAV or the actual samples."""
    path=Path(path)
    path.parent.mkdir(exist_ok=True,parents=True)
    if path.exists():raise FileExistsError(path)
    with TemporaryDirectory(dir=SCRATCH) as td:
        cmd=[FF,'-loglevel','error','-nostdin','-n','-f','rawvideo','-pix_fmt','rgb24','-s','%dx%d'%dims,'-r',str(rate),'-i','-']
        audio=['-an']
        count=0
        samples=None
        if sound is not None:
            if isinstance(sound,np.ndarray):
                samples=len(sound)
                snd=Path(td)/'mix.wav'
                save(snd,sound)
            else:
                snd=Path(sound)
                samples=len(load(snd))
            cmd+=['-i',str(snd)]
            audio=['-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','320k','-ar','48000']
        if codec is None:codec=['-c:v','libx264','-preset',preset,'-crf',str(quality),'-threads','10',
              '-g',str(key),'-pix_fmt','yuv420p','-movflags','+faststart','-vf','scale=out_color_matrix=bt709:out_range=tv',
              '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','24000']
        if path.suffix=='.mkv':
            codec=['-c:v','ffv1','-level','3','-pix_fmt','bgr0','-threads','8']
            if sound is not None:audio=['-map','0:v:0','-map','1:a:0','-c:a','pcm_s16le']
        cmd+=audio+codec+[str(path)]
        proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
        def put(a):
            nonlocal count
            assert a.dtype==np.uint8 and a.shape==(dims[1],dims[0],3)
            proc.stdin.write(np.ascontiguousarray(a).data)
            count+=1
        try:yield put
        finally:
            proc.stdin.close()
            if proc.wait():raise subprocess.CalledProcessError(proc.returncode,cmd)
        if samples is not None:assert count*RATE==samples*rate,(str(path),count,rate,samples)
        print(path.name,count,dims,path.stat().st_size,flush=True)

def cinema(lib,n,edit=EDIT,poster=POSTER):
    assert 0<=n<TOTAL
    if n<SWITCH:return foreground(lib,n,'film' if n<TURNIN else 'plates',edit)
    return lib.frame(poster,n-SWITCH)

class Unlit:
    def __init__(self,lib,dims=SIZE):
        self.lib=lib
        self.s=studio(SIZE)
        self.eye=Eyes(self.s,KITE)
        self.clean={}
        self.dims=dims
    def portrait(self,k):
        i=k//2%42
        blink=lid(k)
        if (i,blink) not in self.clean:
            a=self.eye.frame(i,blink,grade=.0,face=body(i))
            tx=self.s.update('girl',a)
            self.s.draw(shader('rawcel.frag'),'back',dict(actor=tx),{})
            self.clean[i,blink]=fit(self.s.pixels('back'),self.dims)
        return self.clean[i,blink]
    def frame(self,n,edit=EDIT):
        if n<ACT:return fit(foreground(self.lib,n,'acting',edit),self.dims)
        return self.portrait(n-ACT)

def movie(path,edit=EDIT,mix=AUDIO,poster=POSTER,width=1920,quality=12):
    cv.setNumThreads(2)
    with Library() as lib,press(path,size(width),mix,quality) as put:
        for n in range(TOTAL):
            if n%72==0:print('F%04d'%n,flush=True)
            put(fit(cinema(lib,n,edit,poster),size(width)))
def unlit(path,edit=EDIT,width=1920):
    with Library() as lib,press(path,size(width)) as put:
        actor=Unlit(lib,size(width))
        for n in range(ACT+84):
            put(actor.frame(n,edit))
def printcut(path,mix=AUDIO):
    with Library() as lib,press(path,SIZE,load(mix)[BREAK*CELL:TURNIN*CELL],10,key=8) as put:
        for n in range(BREAK,TURNIN):put(cinema(lib,n))
def demo(path,strip,start,click,end,mix=AUDIO,tail=FOLD):
    y=splice(load(mix)[start*CELL:],load(tail),click,end-click)
    assert len(y)==end*CELL
    with TemporaryDirectory(dir=SCRATCH) as td:
        name=Path(td)/'tail.wav'
        save(name,y)
        ffrun('-i',strip,'-i',name,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart',path)
    with Frames(path) as test:assert test.length==end
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('name',choices=['film','acting','impact'])
    p.add_argument('folder')
    p.add_argument('--mkv',action='store_true')
    q=p.parse_args()
    out=(SRC/q.folder).resolve()
    if not out.is_dir() or not (out.is_relative_to(SCRATCH) or (out.is_relative_to(SRC) and int(out.relative_to(SRC).parts[0][1:])>156)):
        raise ValueError(out)
    {'film':movie,'acting':unlit,'impact':printcut}[q.name](out/(q.name+('.mkv' if q.mkv else '.mp4')))
