"""v314 static layout. Run from project root after plates.cjs. No encoders."""
from pathlib import Path
import av
import cv2 as cv
import numpy as np
import json, hashlib
D=Path('assets/character/execution/dawn')
O=D/'v314'
S=Path('assets/vfx/sovereign/orbit/v001/sprite-large.png')
H,W=936,1664
Y,X=np.mgrid[:H,:W].astype('f')
def put(rel,a):
    fn=O/rel
    fn.parent.mkdir(exist_ok=True,parents=True)
    assert cv.imwrite(str(fn),np.clip(a+.5,0,255).astype('uint8') if a.dtype!=np.uint8 else a,[cv.IMWRITE_JPEG_QUALITY,95] if fn.suffix=='.jpg' else [])
def read(fn):
    a=cv.imread(str(fn),-1)
    if a is None:raise FileNotFoundError(fn)
    return a.astype('f')
def pick(p,ids,fmt='bgr24'):
    with av.open(str(p)) as c:
        for n,f in enumerate(c.decode(video=0)):
            if n in ids:yield n,f.to_ndarray(format=fmt)
            if n==max(ids):break
def matches():
    edl=json.loads((D/'v312/edit.json').read_text())
    assert (edl[29]['original'],edl[29]['frame'])==(19,9)
    for n,a in pick(D/'v312/final/film.mp4',[0,27,29,31,38,44,51]):
        put('cuts/F%03d.png'%n,a)
        if n==29:match=a
    assert np.array_equal(match,next(pick(D/'v310/final/film.mp4',[19]))[1])
    for n,a in pick(D/'v304/actor.mkv',[7,9],'bgra'):
        id='K05' if n==9 else 'F027'
        put('alpha/'+id+'.png',a)
        k=a[:,:,3:4].astype('f')/255
        put('green/'+id+'.png',a[:,:,:3]*k+(1-k)*[149,204,20])
    for n,a in pick(D/'v310/final/film.mp4',[212,243,262,298,335]):
        put('review/end%d.jpg'%n,cv.resize(a,(800,450),interpolation=cv.INTER_AREA))
    # Single layout, not an animated wipe. Battle survives only inside the star punched in the blade.
    battle=read(O/'cuts/F000.png')
    battle=cv.resize(battle,(W,H),interpolation=cv.INTER_AREA)
    for letter in 'AB':
        page=cv.resize(read(O/('raw/K01'+letter+'.png')),(W,H))
        u=(X-452)/930
        v=(Y-428+X*.009)/815
        line=np.sqrt(np.abs(u))+np.sqrt(np.abs(v))
        inner=np.clip((1-line)*270,0,1)[:,:,None]
        outer=np.clip((1.008-line)*270,0,1)[:,:,None]
        page=page*(1-outer)+np.float32([128,189,237])*outer
        screen=np.clip((np.sin(.84*X+.21*Y)*np.sin(.84*Y-.21*X)+.05+(line-.89)*4)*4,0,1)
        ink=1-.68*screen[:,:,None]*np.clip((line[:,:,None]-.68)*4,0,1)
        put('director/print'+letter+'.png',page*(1-inner)+battle*ink*inner)
def rgba(h=H,w=W):return np.zeros((h,w,4),'f')
def over(a,b):
    t=b[:,:,3:4]/255
    a[:,:,:3]=a[:,:,:3]*(1-t)+b[:,:,:3]*t
def paste(a,b,x,y,scale,angle=0,anchor=None,aspect=1):
    h,w=b.shape[:2]
    if anchor is None:anchor=(w/2,h/2)
    M=cv.getRotationMatrix2D(anchor,angle,scale)
    M[:,1]*=aspect
    M[:,2]=[x,y]-M[:,:2]@anchor
    b=b.copy()
    b[:,:,:3]*=b[:,:,3:4]/255
    p=cv.warpAffine(b,M,(W,H))
    a[:,:,:3]=p[:,:,:3]+a[:,:,:3]*(1-p[:,:,3:4]/255)
    a[:,:,3:]=p[:,:,3:]+a[:,:,3:]*(1-p[:,:,3:4]/255)
def straight(a):
    a[:,:,:3]*=255/np.maximum(.01,a[:,:,3:4])
    return a
def glow(a,x,y,r,v,flat=1):
    a+=np.exp(-((X-x)**2+((Y-y)/flat)**2)/r**2)[:,:,None]*np.float32(v)
def star(a,x,y,size,color):
    x,y=int(x),int(y)
    rr=int(size*1.4)+1
    l,r=max(0,x-rr),min(W,x+rr)
    t,b=max(0,y-rr),min(H,y+rr)
    dx,dy=abs(X[t:b,l:r]-x),abs(Y[t:b,l:r]-y)
    g=np.exp(-.008*(dx**2+dy**2)*400/size**2)
    g+=np.clip((1-np.sqrt(dx/size)-np.sqrt(dy/(1.28*size)))*5,0,1)
    a[t:b,l:r]+=g[:,:,None]*np.float32(color)
def sky(close):
    ves=read(D/'v001/art/vesper.png')
    a=cv.resize(ves,(W,H),interpolation=cv.INTER_CUBIC)
    rng=np.random.default_rng(314)
    for x,y,r in rng.random((950,3)):
        x=int(x*W);y=int(y*H)
        a[y,x]+=r**4*125
        if r>.937:star(a,x,y,2+rng.random()**4*7,[125,107,90])
    glow(a,750,580,550,[46,20,17])
    if close:a=cv.resize(a[50:805,182:1524],(W,H),interpolation=cv.INTER_CUBIC)
    return a
def parts():
    # Slant seams at y=80: midpoints x=494 and 719.5 on the 1000x160 sprite.
    blade=read(S)
    y,x=np.mgrid[:160,:1000]
    s=x+1.08*(y-80)
    for mask in (s<494,(s>=494)&(s<719),s>=719):
        piece=blade.copy()
        piece[:,:,3]*=mask
        yield piece
def blade_layer(close):
    a=rgba()
    poses=([(464,869,1.34,-7,(165,80),1.10),(1148,899,1.16,12,(606,80),1.22),
            (1532,734,1.23,32,(860,80),1.43)] if close else
           [(154,740,.87,32,(165,80),1.34),(1250,722,1.18,-23,(606,80),1.72),
            (1530,168,1.68,32,(860,80),1.95)])
    for j,(b,p) in enumerate(zip(parts(),poses)):
        # Gold ink remains on one long facet, gradually giving way to crystal.
        m=(np.mgrid[:160,:1000][0] < (70 if close else 78)) & (np.mgrid[:160,:1000][1]>205)
        b[m]=b[m]*[.47,.85,1.02,1]
        if not close:b[:,:,:3]*=[.87,.78,.78]
        else:b[:,:,:3]*=[.94,.87,.89]
        paste(a,b,*p)
    return straight(a)
def chips(close):
    a=rgba()
    # Gold and reverse violet planes of the missing joins, held apart in perspective.
    sites=([(110,855,56,-17),(208,797,18,-7),(348,908,19,12),(614,830,32,19),
            (958,898,36,-3),(1290,845,37,13),(1330,822,17,23),(1578,571,56,30),
            (1507,836,25,12),(809,848,16,2),(70,896,100,-10)] if close else
           [(30,225,78,38),(318,245,22,17),(412,695,36,43),(317,665,15,30),
            (1044,604,18,-32),(1072,636,32,-20),(1440,805,54,-32),
            (1530,880,112,-33),(1362,331,32,45),(1397,278,18,49),(98,541,18,60)])
    for i,(x,y,r,deg) in enumerate(sites):
        chip=rgba(66,180)
        colors=([(84,159,232,255),(154,222,255,255),(68,46,46,255)] if i%3 else
                [(183,140,129,255),(245,219,216,255),(132,77,63,255)])
        poly=[[(1,56),(109,8),(69,36)],[(69,36),(109,8),(178,13)],[(1,56),(69,36),(178,13),(95,47)]]
        for q,c in zip(poly,colors):cv.fillConvexPoly(chip,np.int32(q),c)
        paste(a,chip,x,y,r/90,deg-14)
    return straight(a)
def layout(id):
    close=id=='K04'
    b=sky(close)
    person=rgba()
    if close:pose=(832,468,1)
    elif id=='K03A':pose=(740,463,.827)
    else:pose=(831,465,.86)
    paste(person,read(O/'alpha'/(id+'.png')),*pose)
    straight(person)
    light=rgba()[:,:,:3].copy()
    if close:
        glow(light,365,841,195,[22,46,101])
        glow(light,365,841,52,[50,91,162])
        glow(light,365,841,316,[39,78,130],.009)
        star(light,365,841,58,[195,225,255])
        for x,y in [(451,759),(895,901),(1010,911),(1272,860),(1393,795)]:
            star(light,x,y,14,[119,142,191])
            glow(light,x,y,45,[28,52,80])
        glow(light,980,390,193,[1,5,13])
    else:
        for x,y in [(154,740),(312,610),(1144,651),(1336,274)]:
            star(light,x,y,14,[151,187,241])
            glow(light,x,y,56,[29,33,55])
    k=np.clip(Y/H,0,1)[:,:,None]
    person[:,:,:3]*=[.99,.92,.93]-k*np.float32([.032,.116,.133])
    person[:,:,:3]+=[10,3,2]
    if close:person[:,:,:3]*=[.95,.91,.89]
    # Cool screen-left rim on the silhouette only.
    ma=person[:,:,3]
    rim=cv.GaussianBlur(np.maximum(0,ma-np.roll(ma,4,axis=1)),(9,9),2)
    person[:,:,:3]+=rim[:,:,None]*np.float32([.25,.19,.14])
    blade=blade_layer(close)
    small=chips(close)
    layerdir='layers/'+id+'/'
    for label,layer in [('sky',b),('actor',person),('blade',blade),('facets',small),('add',light)]:
        put(layerdir+label+'.png',layer)
    result=b.copy()
    for p in ([person,blade,small] if close else [blade,person,small]):over(result,p)
    put('director/'+id+'.png',result+light)
if __name__=='__main__':
    matches()
    for i in ('K03A','K03B','K04'):layout(i)
    hashes={p.relative_to(O).as_posix():hashlib.sha256(p.read_bytes()).hexdigest()
            for q in ('raw','alpha','green','director','cuts','layers') for p in sorted((O/q).rglob('*.png'))}
    (O/'sha256.json').write_text(json.dumps(hashes,indent=2),'utf-8')
    print(len(hashes),'stills')
