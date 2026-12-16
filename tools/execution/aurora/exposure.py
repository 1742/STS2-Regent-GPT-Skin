"""24 fps exposure sheet. Within the C section, t is the original v258 frame number."""
from splice import *
from functools import lru_cache
from cinema import read, FF
from contextlib import ExitStack
V3=SRC/'v263'/'keys'

def pos(name):
    return V3/(name+'.png')
def at(label,t):
    return (*C['shots'][t], sample(C['camera'],t))

def label_of(n):
    return ('arc'+str(n)+('b' if n in (73,77) else 'c' if n==79 else ''))
def clean(n):
    if 71<=n<=80: return label_of(n-(1-n%2))
    if 84<=n<=88: return label_of(n)
    return None

def paint(s,lib,frame,replace=None,sharp=0.):
    name,idx,camera=frame
    scale,x,y,deg=camera
    if replace:
        rgb=read(pos(replace))[:,:,:3]
        tex=film.read_take(s,rgb)
    else:tex=lib.sample(s,name,idx,sharp)
    film.matte(s,tex,center=(.5+x,.5+y),scale=scale,roll=math.radians(deg))
    return s.pixels('actor',4).copy()

def flatten(art,color=(51,52,96)):
    screen=np.full((*art.shape[:2],3),color,'uint8') if isinstance(color,tuple) else color
    return cv.add(art[:,:,:3],cv.multiply(screen,cv.cvtColor(255-art[:,:,3],cv.COLOR_GRAY2RGB),scale=1/255))

def roll(t,rgb):
    extra=sample(C['roll'],t)[0] if C.get('roll') else 0.
    sky=studio.plate((rgb.shape[1],rgb.shape[0]), C['take'],t,len(C['shots']),C['lens'],extra)
    if t>=97:
        xy,q=outline(t,'follow')
        sky=studio.slit(sky,t,(97,109),*xy,False,q)
    return flatten(rgb,sky)

def strip(images,headers,full=1440):
    w=full//len(images);h=w*9//16
    tiles=[]
    for image,txt in zip(images,headers):
        p=cv.resize(image,(w,h),interpolation=cv.INTER_AREA)
        cv.rectangle(p,(0,0),(10+9*len(txt),21),(21,21,43),-1)
        cv.putText(p,txt,(6,15),cv.FONT_HERSHEY_SIMPLEX,.43,(248,228,174),1,cv.LINE_AA)
        tiles.append(p)
    return np.hstack(tiles)
