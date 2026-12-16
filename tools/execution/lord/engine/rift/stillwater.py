"""One set of 42 cels, two eye mattes per chosen pose, and an independent blink schedule.
Source /kite is premultiplied. The print and interchange plates are straight RGBA."""
from blinklab import *
from light import light
from concurrent.futures import ThreadPoolExecutor
from collections import deque
KITE=SRC/'v216/kite'
GATE=size(1920)
CROP=(1200,306,1596,573)
RUN=84*7
# Blinks are never cut into the wind. The loop file has a 7-take supercycle.
# Runtime alternates three such lists; shorter and slower blinks coexist.
BLINKS=((17,5),(158,4),(267,6),(358,4),(424,4),(516,5),
        (599,4),(755,6),(850,5),(932,4),(938,4),(1079,4),(1171,5),
        (1279,5),(1348,4),(1499,5),(1602,4),(1699,5))
PERIOD=3*RUN
def lid(f):
    f%=PERIOD
    for start,length in BLINKS:
        n=f-start
        if 0<=n<length:
            return 1 if n==0 or n>=length-1-int(length>=5) else 2
    return 0
def cues():
    return sorted({(n//2%42,lid(n)) for n in range(PERIOD) if lid(n)})

def turn(s,lib,j,refine=.88):
    name='horizonturn'
    n=TURN[j]
    cam=turncam(j)
    pose=matte(s,lib.sample(s,name,n,refine),**cam,**retouch(name,n,9))
    hand,eye,watch=follow(name,n,None,None,None)
    grade=.838
    paint(s,pose,cam,j,(j-36)/84.,watch*.521,hand,eye,grade=grade)
    return s.pixels('portrait',4)

def grey(s,i,stage=0,eyes=None):
    a=eyes.frame(i,stage,grade=0.)
    c=s.update('girl',a)
    s.draw(shader('rawcel.frag'),'back',dict(actor=c),{})
    return s.pixels('back')

def extend(a):
    # Copy opaque neighbour colour across zero-coverage pixels for mip/filter support.
    # Preserve every alpha and every covered pixel. No shine in transparent RGB.
    rgb=a[:,:,:3].astype(np.float32)
    alpha=a[:,:,3:4].astype(np.float32)/255.
    weight=cv.boxFilter(alpha,-1,(9,9))
    rim=(alpha[:,:,0]==0)&(weight>.0001)
    rgb[rim]=cv.boxFilter(rgb*alpha,-1,(9,9))[rim]/weight[rim,None]
    a[:,:,:3]=np.uint8(np.clip(rgb+.5,0,255))
    return a

def picture(a,path,device='png'):
    if device=='png':
        still(path.with_suffix('.png'),extend(a))
    elif device=='webp':
        from PIL import Image
        Image.fromarray(a).save(path.with_suffix('.webp'),lossless=True,method=1,exact=True)
    else:raise ValueError(device)

def mill(folder,enter=11,device='png',source=KITE):
    cv.setNumThreads(3)
    p=new(folder)
    s=studio(GATE)
    look=Eyes(s,source)
    jobs=deque()
    k0,y0,k1,y1=CROP
    with ThreadPoolExecutor(4) as pool, Library() as lib:
        for idx in range(enter,36+len(INDEX)):
            j=idx-36
            a=turn(s,lib,idx) if j<0 else look.frame(j)
            path=p/('t%02d'%idx if j<0 else 'w%02d'%j)
            jobs.append(pool.submit(picture,a.copy(),path,device))
            if j>=0:
                for k,v in cues():
                    if k!=j:continue
                    b=look.frame(j,v)
                    # A single code value is the rounding tolerance after two GPU passes.
                    # Keep the original everywhere else; never overwrite any neighbouring hair.
                    d=cv.absdiff(a,b)
                    d[y0:y1,k0:k1]=0
                    assert d.max()<=1,(k,v,d.max())
                    still(p/('b%d_%02d.png'%(v,k)),b[y0:y1,k0:k1])
            while len(jobs)>7:jobs.popleft().result()
            if idx%12==0:print(idx,flush=True)
        for job in jobs:job.result()
    (p/'gaze.json').write_text(json.dumps(dict(crop=CROP,period=PERIOD,cues=BLINKS,stage=cues(),start=enter,extension=device)),'utf8')
    return p
def gate_check(p):
    cv.setNumThreads(3)
    s=studio(GATE)
    look=Eyes(s,KITE)
    tests=[(i,0) for i in range(42)]+cues()
    faces={}
    for i,j in tests:
        faces[(i,j)]=fit(grey(s,i,j,look),size(1280))
    model=portrait.gray(faces[(0,0)])
    track=[portrait.track(model,faces[(i,0)],18) for i in range(42)]
    data={name:np.array([d[name] for d in track]) for name in portrait.FEATURES}
    portrait.save_fit(p/'anchors.csv',data)
    portrait.describe(data)
    with writer(p/'breath.mp4',size(1280),crf=11) as emit:
        for k in range(RUN):emit(faces[(k//2%42,lid(k))])
    with writer(p/'face.mp4',(810,432),crf=10) as emit:
        for k in range(RUN):emit(faces[(k//2%42,lid(k))][83:515,470:1280])
    with (p/'motion.csv').open('w',encoding='utf8',newline='') as f:
        w=csv.writer(f)
        w.writerow(['prev','current','mean_l1','face_l1','hair_l1','cloak_l1','left_lock_mean_u','left_lock_mean_v'])
        for k in range(42):
            old=faces[((k-1)%42,0)]
            now=faces[(k,0)]
            d=cv.absdiff(old,now)
            a,b=map(portrait.gray,[old,now])
            vel=estimate(a,b,1)
            mask=(np.abs(cv.Sobel(a,cv.CV_32F,1,0))+np.abs(cv.Sobel(a,cv.CV_32F,0,1)))>30
            part=mask[230:401,331:483]
            u,v=vel[230:401,331:483][part].mean(0)
            w.writerow([(k-1)%42,k,*[round(float(x),4) for x in (
              d.mean(),d[243:420,886:1042].mean(),d[225:590,350:742].mean(),d[505:,950:].mean(),u,v)]])
    return p

if __name__=='__main__':
    p=mill('v216/folio')
    gate_check(p)
