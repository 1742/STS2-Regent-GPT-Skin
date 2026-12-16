"""Hold out the outside of the mantle, so the rear lock has continuous motion."""
from stillwater import *

def isolate(cloth):
    s=cloth.shape[1]/1024.
    x=int(791*s)
    y=int(327*s)
    patch=cloth[y:,x:,:3].astype(np.float32)
    R,G,B=cv.split(patch)
    mask=np.uint8(((R-B>1.) & (R>211.)) | ((R-B>-.05)&(R>202.)&(B-G<29.)))*255
    mask[:round(25*s)]=0
    r=max(1,round(2.*s))
    k=cv.getStructuringElement(cv.MORPH_ELLIPSE,(2*r+1,2*r+1))
    clear=cv.morphologyEx(mask,cv.MORPH_CLOSE,k)
    paths=cv.findContours(clear,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_NONE)[0]
    seed=np.zeros_like(clear)
    cv.drawContours(seed,[c for c in paths if cv.contourArea(c)>10*s*s],-1,255,-1)
    h,w=seed.shape
    # Fill contours with the badge cut out. Extend the tiny shadows on the right.
    z=cv.dilate(seed,k)
    ext=(((R-B>-17.) & (R<207.) & (R>162.)) | (R-B>-.75)) & (z>120)
    full=np.maximum(seed,np.uint8(ext)*255)
    full=cv.morphologyEx(full,cv.MORPH_CLOSE,k)
    # The outer profile moves rightwards from shoulder to hem. Cast rays towards the seam.
    full=np.maximum.accumulate(full[:,::-1],axis=1)[:,::-1]
    full=np.maximum.accumulate(full,axis=0)
    # Soften the little stairs where the lilac underfold meets the outer edge.
    z=cv.GaussianBlur(full.astype(np.float32)/255.,(0,0),3.36*s)
    m=np.maximum(np.clip((z-.327)*11.,0.,1.),full.astype(np.float32)/255.)
    return np.rint(255*m).astype('uint8')

def layer(s,name):
    a=s.pixels(name,4)
    m=isolate(a)
    alpha=np.zeros_like(a[:,:,0])
    alpha[-m.shape[0]:,-m.shape[1]:]=m
    return cv.GaussianBlur(alpha,(0,0),s.size[0]/1024.*.61)

class Collar(Air):
    def mix(self,idx,late=0,strength=1.,tape=.93,opening=1.,mode='wisp',patch=1.):
        s=self.s
        super().mix(idx,late,strength,tape,opening,mode)
        m=layer(s,'cover')
        self.m=m
        return s.draw(shader('binding.frag'),'linked',
          dict(spliced=s.targets['sleeve'].color_attachments[0],body=s.targets['wind'].color_attachments[0],
               fabric=s.targets['cover'].color_attachments[0],key=s.update('plate',np.dstack([m,layer(s,'wind')])) ),
          dict(mag=self.cam['scale'],patch=patch),'f2')

def diagnose(folder,values=None):
    folder=new(SCRATCH/folder)
    s=studio(size(1280))
    values=values or [0,6,10,14,17,20,22,24,26,29,31,32]
    panes=[]
    with Library() as lib:
        a=Collar(s,lib,.88)
        for i in values:
            a.mix(i)
            v=[s.pixels(t) for t in ['sleeve','linked','cover']]
            layer=v[-1].copy()
            layer[:,:,0]=(layer[:,:,0]*.6+a.m*.4).astype('uint8')
            layer[:,:,1]=np.uint8(layer[:,:,1]*(1.-a.m/510.))
            z=np.vstack([f[390:720,1024:,:] for f in [*v[:2],layer]])
            cv.putText(z,str(i),(3,18),0,.6,(30,90,190))
            panes.append(z)
        for i in range(0,len(panes),6):
            still(folder/('matte%d.png'%i),np.hstack(panes[i:i+6]))

WIND=SRC/'v217/plume'
FOLIO=SRC/'v216/folio'
CUT=(1436,574)
def body(i,folder=WIND):
    master=read(KITE/('%02d.png'%i))
    u,v=CUT
    master[v:,u:]=read(folder/('lining%02d.png'%i))
    return master
def expose(i,k=0,folder=WIND):
    face=read(folder/('w%02d.png'%i))
    if k:
        x,y,u,v=CROP
        face[y:v,x:u]=read(FOLIO/('b%d_%02d.png'%(k,i)))
    return face
def cels(folder=WIND):
    cv.setNumThreads(4)
    out=new(folder)
    s=studio(GATE)
    eyes=Eyes(s,KITE)
    images=[]
    u,v=CUT
    with Library() as lib:
        a=Collar(s,lib,.88)
        for i in range(33):
            a.mix(i)
            images.append(s.pixels('linked',4)[v-24:,u-32:].copy())
    for j,k in enumerate(INDEX):
        i=int(k)
        f=images[i].copy()
        if k!=i:
            # Local inbetween computed at the same scale as the head.
            y,x=f.shape[:2]
            start=read(KITE/('%02d.png'%(j-1)))
            end=read(KITE/('%02d.png'%(j+1)))
            start[-y:,-x:]=f
            end[-y:,-x:]=images[i+1]
            f=paper(start,end,rays(start,end,1))[-y:,-x:]
        still(out/('lining%02d.png'%j),f[24:,32:])
        face=eyes.frame(j,face=body(j,out))
        picture(face.copy(),out/('w%02d'%j))
        if j%10==0:print(j,flush=True)
    return out
def review(out=WIND):
    cv.setNumThreads(4)
    s=studio(GATE)
    eyes=Eyes(s,KITE)
    plates=[]
    for j in range(len(INDEX)):
        a=body(j,out)
        b=eyes.frame(j,0,grade=.0,face=a)
        plates.append(b)
    source=FOLIO/'breath.mp4'
    with writer(out/'breath.mp4',size(1280),crf=10) as emit, writer(out/'junction.mp4',(1088,422),crf=9) as compare:
        side=[]
        frames={}
        for i,a in enumerate(plates):
            z=expose(i,0,out)
            before=read(FOLIO/('w%02d.png'%i))
            side.append(np.hstack([t[638:1060,1376:,:3] for t in (before,z)]))
            for k in [0]+[u for j,u in cues() if j==i]:
                b=a if not k else eyes.frame(i,k,grade=.0,face=body(i,out))
                tx=s.update('girl',b)
                s.draw(shader('rawcel.frag'),'back',dict(actor=tx),{})
                frames[i,k]=fit(s.pixels('back'),size(1280))
        for t in range(RUN):
            emit(frames[t//2%42,lid(t)])
        for t in range(84*3):
            compare(side[(t//2+33)%42])
        for t in range(21*2*4):
            compare(side[(t//8+33)%42])
    def at(i):return frames[i%42,0]
    with (out/'motion.csv').open('w',encoding='utf8',newline='') as f:
        w=csv.writer(f)
        w.writerow(['prev','current','mean_l1','cloak_l1','braid_l1','outer_lock_l1'])
        for k in range(42):
            d=cv.absdiff(at(k),at(k-1))
            w.writerow([(k-1)%42,k,*[round(float(x),4) for x in (
              d.mean(),d[505:,950:].mean(),d[507:656,1078:1180].mean(),d[400:620,1180:].mean())]])
    print((out/'motion.csv').read_text()[:320],flush=True)
    return out

if __name__=='__main__':review(cels())
