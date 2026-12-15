"""Round two film lab. Reuse the base studio and approved takes read-only."""
from pathlib import Path
from collections import OrderedDict
from contextlib import ExitStack, contextmanager
import functools, argparse, subprocess, math, time, json, csv, sys, re, os
RIFT=Path(__file__).resolve().parent
DAWN=RIFT.parent/'dawn'
sys.path.insert(0,str(DAWN))
from cinema import (ROOT, SRC, FF, Studio, cv, np, gl, writer, still, board, video, read,
                    smooth as S, lin, spline, ffrun)
import plateset as base
from plateset import matte, coverage
from climax import tracking
OLD=SRC/'v156'
MASTER=OLD/'masters'
SCRATCH=ROOT/'.godot/rift'

def shotfile(name):
    p='shots/'+name+'.json'
    return RIFT/p if (RIFT/p).is_file() else DAWN/p

@functools.lru_cache(None)
def spec(name):
    return json.loads(shotfile(name).read_text('utf8'))

def footage(name,edition='rgb'):
    return SRC/spec(name)['version']/edition/(name+'.mkv')

def studio(size):
    return Studio(*size)

def size(width):
    if width%32: raise ValueError('Only even 16/9 plates')
    return width,width*9//16

def shader(name):
    return str(RIFT/'shaders'/name)

def read_take(studio,source,refine=0.,high=None):
    a=source[::14,::14].astype(np.float32)/255.
    green=a[(a[:,:,1]-a[:,:,0]>.43)&(a[:,:,1]-a[:,:,2]>.12)]
    screen=np.median(green,axis=0) if len(green)>6 else [0.,.75,.50]
    lo=studio.update('r2base',source)
    hi=studio.update('r2clean',high) if high is not None else lo
    return dict(baseTex=lo,cleanTex=hi),dict(sharpen=refine,screen=tuple(screen))

class Frames:
    """Random access for short, edited fragments. No uncompressed frame folders."""
    def __init__(self,path,keep=3):
        self.path=Path(path)
        self.cap=cv.VideoCapture(str(path))
        if not self.cap.isOpened(): raise FileNotFoundError(self.path)
        self.keep=keep
        self.cache=OrderedDict()
        self.n=-1
        self.length=int(self.cap.get(cv.CAP_PROP_FRAME_COUNT))
    def __enter__(self):
        return self
    def __getitem__(self,k):
        if not isinstance(k,(int,np.integer)) or not 0<=k<self.length:raise IndexError((self.path,k))
        if k not in self.cache:
            if k<=self.n or k>self.n+18:
                if not self.cap.set(cv.CAP_PROP_POS_FRAMES,int(k)):raise ValueError(self.path)
                self.n=k-1
            while self.n<k:
                if not self.cap.grab():raise EOFError((self.path,self.n,k))
                self.n+=1
            ok,bgr=self.cap.retrieve()
            if not ok: raise EOFError((self.path,k))
            self.cache[k]=cv.cvtColor(bgr,cv.COLOR_BGR2RGB)
            if len(self.cache)>self.keep:self.cache.popitem(last=False)
        return self.cache[k]
    def close(self):
        self.cap.release()
        self.cache.clear()
    def __exit__(self,*args):
        self.close()

class Library(ExitStack):
    def __init__(self):
        super().__init__()
        self.sources={}
    def frame(self,name,n,section='rgb'):
        path=name if isinstance(name,Path) else footage(name,section)
        if path not in self.sources:
            self.sources[path]=self.enter_context(Frames(path))
        return self.sources[path][n]
    def sample(self,s,name,n,refine=0.):
        return read_take(s,self.frame(name,n),refine,self.frame(name,n,'clean') if refine else None)

def fit(img,res):
    return cv.resize(img,res,interpolation=cv.INTER_AREA) if img.shape[:2]!=res[::-1] else img

def new(folder):
    folder=Path(folder)
    if not folder.is_absolute():folder=SRC/folder
    folder=folder.resolve()
    if not(folder.is_relative_to(SCRATCH.resolve()) or (folder.is_relative_to(SRC) and re.match('^v[0-9]+$',folder.relative_to(SRC).parts[0]) and int(folder.relative_to(SRC).parts[0][1:])>=157)):
        raise ValueError('Use a new edition for output: '+str(folder))
    folder.mkdir(exist_ok=False,parents=True)
    return folder

def mark(out,numbers,width=320,cols=4,name='study'):
    pairs=[]
    with Frames(out) as clip:
        for num in numbers:pairs.append((num,fit(clip[num],(width,round(width*9/16)))))
    board(out.parent/(name+'.jpg'),pairs,width,cols)
