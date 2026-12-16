"""Extract v302 at native exposure. Straight RGBA, no frame synthesis."""
from study import *
import subprocess as sp,imageio_ffmpeg as ff,json
cv.setNumThreads(3)
def clip(x):return np.clip(x,0,1)
def blur(x,s):return cv.GaussianBlur(x,(0,0),s)
def calm(a,b,c):
    # Strict rejection when colour changes. No averaging across swept contours.
    total=b.astype('float32')*3
    norm=np.full(b.shape[:2],3,np.float32)
    for x in [a,c]:
        weight=clip(1.-cv.absdiff(b,x).max(2).astype('float32')/9)**2
        total+=x*weight[...,None]
        norm+=weight
    return total/norm[...,None]
def extract(src,mark):
    b,g,r=cv.split(src)
    # Estimate backing from obvious screen pixels, never track exposure across face fills.
    diff=g-r
    z=diff[::8,::8]; z=z[z>154]
    screen=np.clip(np.median(z),168,179) if len(z)>120 else 174.
    matte=clip((screen-10-diff)/(screen-7))
    # Recover chroma-subsampled edges with full-resolution luma where reliable.
    gray=cv.cvtColor(src,cv.COLOR_BGR2GRAY)
    luma=gray-132
    matte=np.maximum(matte,clip((abs(luma)-9.)/111.))
    # Match nearest foreground in a narrow band; never divide by vanishing coverage.
    support=np.uint8((diff>-4)&(matte<.997))
    d,idx=cv.distanceTransformWithLabels(support,cv.DIST_L2,5,labelType=cv.DIST_LABEL_PIXEL)
    paint=src.copy()
    if idx.max()>0:
        band=(d>0)&(d<6)
        anchor=src[support==0][idx[band]-1]
        yy=anchor@np.float32([.114,.587,.299])-132.
        ay=clip(luma[band]*yy/(yy*yy+1))
        ac=clip((screen-8-diff[band])/(screen-8+np.clip(anchor[:,2]-anchor[:,1],3,50)))
        w=clip((abs(yy)-25.)/46)*clip((6-d[band])/3)*.76
        w*=clip(1.4-abs(ac-ay)*2)
        ma=ay*w+ac*(1-w)
        matte[band]=ma
        edge=src[band]-(1-ma[:,None])*np.array([148,193,19],np.float32)
        ratio=clip((ma-.17)*1.2)[:,None]
        paint[band]=anchor*(1-ratio)+ratio*edge/np.maximum(ma[:,None],.14)
    # Despill the green channel even on broad motion-blurred tufts.
    q=paint[:,:,1]-paint[:,:,2]
    paint[:,:,2]+=np.maximum(q,0)*.70
    paint[:,:,1]-=np.maximum(q,0)*.38
    matte=clip((matte-.032)*1.058)
    # Keep the original on-screen AI mark. Its translucent strokes and backing
    # travel with the frame even when they lie over otherwise clear green.
    mh,mw=mark.shape
    region=src[:mh,:mw]
    fg=clip((screen-(region[:,:,1]-region[:,:,2]))/screen)
    mask=mark>.055
    a=matte[:mh,:mw]
    out=paint[:mh,:mw]
    dark=region[:,:,1]<189
    over=mask&(fg<.55)
    a[over]=np.maximum(mark[over],fg[over])
    mcol=np.where((region[:,:,1]<182),.22,.99)*255
    out[over]=mcol[over,None]
    # Sharpen only coherent contours, in associated colour. Preserve flat values.
    prem=np.dstack((np.clip(paint,0,255)*matte[:,:,None],matte*255))
    hi=cv.resize(prem,(1920,1080),interpolation=cv.INTER_CUBIC)
    band=hi-blur(hi,.89)
    hi+=.34*np.clip(band,-16,16)
    a=np.clip(hi[:,:,3:]/255,0,1)
    hi[:,:,:3]/=np.maximum(a,.015)
    hi[a[:,:,0]<.012]=0
    return np.uint8(np.clip(hi+.5,0,255))
def frames():
    with av.open(str(files['lord'])) as c:
        for f in c.decode(video=0):yield f.to_ndarray(format='bgr24')
def main(frame_source=frames,preserve_mark=True):
    with av.open(str(files['lord'])) as c:
        (O/'origin.json').write_text(json.dumps({'source':str(files['lord']),'metadata':c.metadata,'pts':[f.time for f in c.decode(video=0)]},indent=2),'utf8')
    v=iter(frame_source()); b=a=next(v)
    crop=b[:76,:154].astype('float32')
    mark=clip((169-(crop[:,:,1]-crop[:,:,2]))/169)
    if not preserve_mark:mark.fill(0)
    out=O/'actor.mkv'
    proc=sp.Popen([ff.get_ffmpeg_exe(),'-loglevel','error','-n','-f','rawvideo','-pixel_format','bgra','-s','1920x1080','-r','24','-i','-','-c:v','ffv1','-level','3','-threads','4','-pix_fmt','bgra',str(out)],stdin=sp.PIPE)
    for i in range(121):
        c=next(v,b)
        z=extract(calm(a,b,c),mark)
        proc.stdin.write(z.data)
        a,b=b,c
        if i%30==0:print(i,flush=True)
    proc.stdin.close()
    assert proc.wait()==0
if __name__=='__main__':main()
