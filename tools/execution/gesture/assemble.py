"""Edit existing H3 sources, retaining on-twos and the gaps between poses.
Use the production chroma key unchanged. No light pass, paint fixes or impact.
"""
from pathlib import Path
import sys, json, argparse, math, functools
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'rift'))
import atelier as film
from atelier import SRC, ROOT, Frames, Library, S, lin, spline, matte, np, cv, writer, board, still
sys.path.insert(0,str(HERE))
from playblast import slit
from takes import sample,TAKES
legacy=film.shotfile
def findshot(name):
    q=HERE/'shots'/f'{name}.json'
    return q if q.exists() else legacy(name)
film.shotfile=findshot

@functools.lru_cache(4)
def sky_base(w,h):
    # An undecorated value field with a few fixed stars to read orbit and fall.
    y,x=np.mgrid[0:h,0:w].astype(np.float32)
    x/=w
    y/=h
    mid=np.exp(-((x-.64)**2+(y-.61)**2)*3.7)
    rgb=(np.float32([22,24,65])[None,None,:]+(y[:,:,None]**1.3)*np.float32([73,80,95])
         +np.float32([13,12,23])*mid[:,:,None])
    g=np.random.default_rng(19238)
    stars=g.random((3500,4))
    return rgb.clip(0,255).astype('uint8'),stars
def plate(size,kind,f,total,layout,roll=0):
    w,h=size
    bg,stars=sky_base(*size)
    image=bg.copy()
    t=lin(f,layout)
    take=TAKES[kind]
    yaw,elev,bank,r,dx,dy,dz,mm=sample(take['lens'],t)
    z=sample(take['body'],t)[2]
    # Damped pan for a distant sky, shot scale derived from the moving camera.
    zoom=(mm/35.)**.48*(2.6/r)**.17
    x=(stars[:,0]-.5)*4+.004*yaw
    y=(stars[:,1]-.5)*2+elev/245+(z-.97)*.053
    cs,sn=math.cos(math.radians(bank*.72-roll)),math.sin(math.radians(bank*.72-roll))
    xx=(x*cs+y*sn)*zoom+.5
    yy=(y*cs-x*sn)*zoom*w/h+.5
    idx=np.where((xx>0)&(xx<1)&(yy>0)&(yy<1))[0]
    for j in idx:
        u,v=xx[j]*w,yy[j]*h
        val=stars[j,2]
        light=.17+.70*val**2
        tint=(255,233,190) if stars[j,3]>.91 else (220,227,255)
        c=tuple(map(int,(1-light)*bg[int(v),int(u)]+light*np.array(tint)))
        d=(.58+1.1*val**5)*zoom*w/1280
        cv.circle(image,(round(16*u),round(16*v)),round(16*d),c,-1,cv.LINE_AA,4)
        if val>.98:
            for dx,dy in [(1.9,0),(0,3.2)]:
                cv.line(image,(round(16*(u-d*dx)),round(16*(v-d*dy))),
                        (round(16*(u+d*dx)),round(16*(v+d*dy))),c,1,cv.LINE_AA,4)
    return image
def frames(seq):
    out=[]
    for name,ranges in seq:
        for row in ranges:
            for i in ([row] if type(row)==int else range(row[0],row[1]+1,*row[2:])):
                out.append((name,i))
    return out
def render(s,lib,ed,n,frame,sharp=0.,plain=False):
    name,index=frame
    total=len(ed['shots'])
    size=s.size
    if plain:
        bg=np.full((size[1],size[0],3),(85,88,126),'uint8')
    else:
        extra=sample(ed['roll'],n)[0] if ed.get('roll') else 0.
        bg=plate(size,ed['take'],n,total,ed['lens'],extra)
        if ed.get('cut'):
            span,left,right,reverse,*q=ed['cut']
            trace=lin(n,q[0]) if q else None
            bg=slit(bg,n,span,left,right,reverse,trace)
    move=ed.get('camera',[(0,1,0,0,0)])
    mag,x,y,deg=sample(move,n)
    cam=dict(center=(.5+x,.5+y),scale=mag,roll=math.radians(deg))
    if ed.get('still',False):
        cam=dict(scale=1.)
    use=sharp if (getattr(lib,'subset',False) or film.footage(name,'clean').is_file()) else 0.
    matte(s,lib.sample(s,name,index,use),**cam)
    art=np.frombuffer(s.targets['actor'].read(components=4,alignment=1),np.uint8).reshape(size[1],size[0],4)
    rgb=cv.add(art[:,:,:3],cv.multiply(bg,cv.cvtColor(255-art[:,:,3],cv.COLOR_GRAY2RGB),scale=1/255))
    return rgb

def print_edit(config,path,width=1024,sharp=0.,plain=False,collection=Library):
    data=config.copy()
    data['shots']=frames(data.pop('seq'))
    size=film.size(width)
    s=film.studio(size)
    panel=[]
    with collection() as lib,writer(path,size,crf=13) as put:
        for n,frame in enumerate(data['shots']):
            a=render(s,lib,data,n,frame,sharp,plain)
            put(a)
            if n in data.get('select',[]):panel.append((n,a))
    path.with_suffix('.json').write_text(json.dumps(dict(width=width,fps=24,sharp=sharp,plain=plain,**data),ensure_ascii=False,indent=1),encoding='utf8')
    if panel:board(path.with_suffix('.jpg'),panel,384,4)
    print(path,len(data['shots']),flush=True)

def ab(sourceA,sourceB,out,rate=24,w=640):
    h=w*9//16
    with Frames(sourceA) as a,Frames(sourceB) as b,writer(out,(w*2,h),rate=rate,crf=14) as put:
        for i in range(max(a.length,b.length)):
            put(np.hstack([cv.resize(src[min(i,src.length-1)],(w,h),interpolation=cv.INTER_AREA) for src in (a,b)]))

def main():
    p=argparse.ArgumentParser()
    p.add_argument('versions',nargs='+')
    p.add_argument('--width',type=int,default=1024)
    p.add_argument('--sharp',type=float,default=.0)
    p.add_argument('--draft',action='store_true')
    p.add_argument('--plain',action='store_true')
    args=p.parse_args()
    from reels import REELS
    for k in args.versions:
        v,name=k.split('/')
        assert v[0]=='v' and int(v[1:])>=232
        out=(ROOT/'.godot/lord/gesture' if args.draft else SRC)/v/'edit'/(name+('-plain' if args.plain else '')+'.mp4')
        print_edit(REELS[k],out,args.width,args.sharp,args.plain)
if __name__=='__main__':main()
