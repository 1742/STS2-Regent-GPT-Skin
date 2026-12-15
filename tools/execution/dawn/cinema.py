"""Small headless OpenGL compositor for 24 fps animation. Row zero is the top."""
from pathlib import Path
from contextlib import contextmanager
import re, subprocess, sys
import cv2 as cv
import numpy as np
import imageio_ffmpeg

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SRC = ROOT / 'assets/character/execution/dawn'
WORK = ROOT/'.godot/lord'
FF = imageio_ffmpeg.get_ffmpeg_exe()
sys.path.insert(0, str(WORK/'py'))
import moderngl as gl

def smooth(a,b,v):
    x = min(1., max(0.,(v-a)/(b-a)))
    return x*x*(3.-2.*x)

def spline(x, points):
    if x <= points[0][0]: return points[0][1]
    for (x0,y0),(x1,y1) in zip(points,points[1:]):
        if x <= x1: return y0+(y1-y0)*smooth(x0,x1,x)
    return points[-1][1]

def lin(x,points):
    return float(np.interp(x,*zip(*points)))

def ffrun(*args):
    subprocess.run([FF,'-loglevel','error','-nostdin','-n',*map(str,args)],check=True)

@contextmanager
def writer(path,size,rate=24,crf=13):
    path=Path(path)
    if path.exists(): raise FileExistsError(path)
    path.parent.mkdir(parents=True,exist_ok=True)
    codec=['-c:v','ffv1','-level','3','-pix_fmt','bgr0'] if path.suffix=='.mkv' else [
        '-c:v','libx264','-preset','fast','-crf',str(crf),'-g',str(rate),'-pix_fmt','yuv420p','-movflags','+faststart',
        '-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709']
    cmd=[FF,'-hide_banner','-loglevel','error','-nostdin','-n','-f','rawvideo','-pix_fmt','rgb24',
         '-s','%dx%d'%size,'-r',str(rate),'-i','-','-an',*codec,str(path)]
    proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    def put(rgb):
        assert rgb.dtype==np.uint8 and rgb.shape==(size[1],size[0],3)
        proc.stdin.write(np.ascontiguousarray(rgb).data)
    try: yield put
    finally:
        proc.stdin.close()
        if proc.wait():raise subprocess.CalledProcessError(proc.returncode,cmd)

def read(path):
    arr=cv.imread(str(path),cv.IMREAD_UNCHANGED)
    if arr is None:raise FileNotFoundError(path)
    if arr.ndim==2:return arr[:,:,None]
    return cv.cvtColor(arr,cv.COLOR_BGRA2RGBA if arr.shape[2]==4 else cv.COLOR_BGR2RGB)

def still(path,img):
    path=Path(path)
    path.parent.mkdir(exist_ok=True,parents=True)
    if not cv.imwrite(str(path),cv.cvtColor(img,cv.COLOR_RGBA2BGRA if img.shape[2]==4 else cv.COLOR_RGB2BGR)):
        raise IOError(path)

def video(path):
    cap=cv.VideoCapture(str(path))
    if not cap.isOpened():raise OSError(path)
    try:
        while True:
            ok,bgr=cap.read()
            if not ok:break
            yield cv.cvtColor(bgr,cv.COLOR_BGR2RGB)
    finally:cap.release()

def board(path, pairs, width=320, cols=4):
    h=round(width*9/16)
    rows=-(-len(pairs)//cols)
    out=np.full((rows*(h+2),cols*(width+2),3),14,np.uint8)
    for i,(f,img) in enumerate(pairs):
        x=(i%cols)*(width+2)
        y=(i//cols)*(h+2)
        view=cv.resize(img[:,:,:3],(width,h),interpolation=cv.INTER_AREA)
        if f is not None:
            name=str(f)
            cv.rectangle(view,(0,0),(len(name)*8+6,16),(8,7,24),-1)
            cv.putText(view,name,(3,12),cv.FONT_HERSHEY_SIMPLEX,.38,(255,229,170),1,cv.LINE_AA)
        out[y:y+h,x:x+width]=view
    still(path,out)

VERT = """#version 330
out vec2 uv;
void main(){
    vec2 st=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    uv=st;
    gl_Position=vec4(st*2.-1.,0.,1.);
}"""

class Studio:
    def __init__(self,w=1280,h=720):
        self.size=(w,h)
        self.gl=gl.create_standalone_context(require=330)
        self.programs={}
        self.images={}
        self.targets={}
        self.gl.disable(gl.BLEND)
    def tex(self,arr):
        h,w,c=arr.shape
        tx=self.gl.texture((w,h),c,np.ascontiguousarray(arr),alignment=1,dtype={np.dtype('uint8'):'f1',np.dtype('float32'):'f4',np.dtype('float16'):'f2'}[arr.dtype])
        tx.repeat_x=tx.repeat_y=False
        tx.filter=(gl.LINEAR,gl.LINEAR)
        return tx
    def load(self,name):
        if name not in self.images:self.images[name]=self.tex(read(SRC/name))
        return self.images[name]
    def update(self,key,arr):
        h,w,c=arr.shape
        if key in self.images and (self.images[key].size!=(w,h) or self.images[key].components!=c):
            self.images.pop(key).release()
        if key not in self.images:self.images[key]=self.tex(arr)
        else:self.images[key].write(np.ascontiguousarray(arr),alignment=1)
        return self.images[key]
    def target(self,name,dtype='f1'):
        if name not in self.targets:
            tx=self.gl.texture(self.size,4,dtype=dtype)
            tx.repeat_x=tx.repeat_y=False
            self.targets[name]=self.gl.framebuffer([tx])
        return self.targets[name]
    def draw(self,shader,target,inputs,params,dtype='f1'):
        if shader not in self.programs:
            def include(path):
                src=(HERE/'shaders'/path).read_text(encoding='utf-8')
                return re.sub(r'#include "([^"]+)"',lambda m:include(m[1]),src)
            src=include(shader)
            p=self.gl.program(vertex_shader=VERT,fragment_shader=src)
            self.programs[shader]=(p,self.gl.vertex_array(p,[]))
        p,v=self.programs[shader]
        rt=self.target(target,dtype)
        rt.use()
        for k,val in dict(resolution=self.size,**params).items():
            if k in p:p[k].value=val
        for idx,(k,tx) in enumerate(inputs.items()):
            if k not in p:continue
            (self.load(tx) if isinstance(tx,(str,Path)) else tx).use(idx)
            p[k].value=idx
        v.render(gl.TRIANGLES,vertices=3)
        return rt.color_attachments[0]
    def pixels(self,name,channels=3):
        return np.frombuffer(self.targets[name].read(components=channels,alignment=1),np.uint8).reshape(self.size[1],self.size[0],channels)
