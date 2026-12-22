"""v306. No insert. The wide camera cuts on the pressure accent, then stays with the opening."""
import os
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v306')
from sliver import *
from moor import glide,DOLLY
from coronacut import src,field,E
from study import contact
from irisprint import run
import json
from scipy.io import wavfile
last=D/'v305/final/film.mp4'
film=O/'final/film.mp4'
edit=E[:131]+E[154:]
# In this view we have already passed the shoulder. Keep the lake in shot.
pull=[(229,.304,.464,.526,-.035,.842),
      (234,.316,.436,.448,-.021,.776),
      (242,.332,.414,.407,-.008,.739),
      (252,.349,.401,.364,.012,.712)]+[v for v in DOLLY if v[0]>=261]

class Outward(Sliver):
    def after(self,f):
        if f>=261:return super().after(f)
        cam=arcCam(*glide(f,pull)[:4],False)
        return self.rig('fathom',f-214,cam)
    def passage(self,f,opts):
        cfg=super().passage(f,opts)
        if 229<=f<261:
            cfg['horizon']=glide(f,pull)[4]
            cfg['aRadius']*=.53+.47*S(229,244,f)
            k=1.-S(229,248,f)
            cfg['pole']=(.697+.039*k,.602+.054*k)
            cfg['slope']-=.076*k
            cfg['centerY']-=.035*k
        return cfg
    def entry(self,n,rgba):
        if n>=116:
            # Continue the pull-out over the last five original exposures before the cut.
            z=1.-.17*((n-115)/5.)**2
            h,w=rgba.shape[:2]
            p=np.array([.426,.50])
            dest=p+np.array([-.046,-.022])*(1-z)/.17
            dx,dy=(dest-z*p)*[w,h]
            rgba=cv.warpAffine(rgba,np.float32([[z,0,dx],[0,z,dy]]),(w,h))
        return super().entry(n,rgba)

def sweep(im,n):
    # Short radial exposure around the sun, strongest as the camera changes distance.
    amp={128:.009,129:.026,130:.098,131:.118,132:.048,133:.019,134:.006}.get(n)
    if not amp:return im
    h,w=im.shape[:2]
    center=(.607*w,.327*h)
    buf=im.astype('float32')*3.
    for t in np.linspace(.05,1.,10):
        mag=1+amp*t if n>=131 else 1-amp*t
        mat=cv.getRotationMatrix2D(center,0.,mag)
        buf+=cv.warpAffine(im,mat,(w,h),borderMode=cv.BORDER_REFLECT_101)
    if n<131:
        # Never mirror a second horizon or a second edge into the shot.
        x=np.minimum(np.arange(w),np.arange(w)[::-1])/(w*amp*.66)
        y=np.minimum(np.arange(h),np.arange(h)[::-1])/(h*amp*.72)
        mask=np.clip(np.minimum(y[:,None],x[None,:]),0,1).astype('float32')[:,:,None]
        buf=buf*mask+im*(13.*(1.-mask))
    return cv.convertScaleAbs(buf,alpha=1./13)

def proof():
    a=Outward(896)
    pairs=[]
    try:
        for j,fr in enumerate(src(D/'v304/actor.mkv')):
            if j>=114:
                pairs.append((j+10,sweep(a.entry(j,fr.to_ndarray(format='rgba')),j+10)))
        for f in [229,230,231,232,234,236,239,242,246,251,255,261]:
            pairs.append((f-98,sweep(a.frameAt(f),f-98)))
        board(R/'exit.jpg',pairs,416,4)
    finally:a.close()

def mix():
    sr,a=wavfile.read(D/'v303/sound.wav')
    assert sr==48000 and len(a)==len(E)*2000
    # Keep the cut and all later attacks at native speed. Overlap the two air tails before the surge.
    hop=23*2000
    i,j=121*2000,129*2000
    phase=np.linspace(0,np.pi/2,j-i)[:,None]
    blend=a[i:j]*np.cos(phase)+a[i+hop:j+hop]*np.sin(phase)
    assert abs(blend).max()<32767
    b=np.concatenate([a[:i],np.rint(blend).astype(a.dtype),a[j+hop:]])
    assert len(b)==len(edit)*2000
    wavfile.write(O/'sound.wav',sr,b)

def printcut():
    from crown import Crown
    g=Outward(1920)
    (O/'edit.json').write_text(json.dumps([dict(n=n,source=k,frame=i) for n,(k,i) in enumerate(edit)],indent=1),'utf8')
    with writer(O/'locked.mp4',(1920,1080),crf=12) as put:
        try:
            for n,f in enumerate(src(D/'v304/actor.mkv')):
                im=g.entry(n,f.to_ndarray(format='rgba'))
                if not n:
                    for x in field(im):put(x)
                put(sweep(im,n+10))
            assert n==120
            for f in range(229,294):put(sweep(g.frameAt(f),f-98))
            print('F195 wide')
        finally:g.close()
        poster=Crown(1920)
        ref={}
        for i,fr in enumerate(src(D/'shared/masters/lord.mkv')):
            if i<280:continue
            a=fr.to_ndarray(format='rgb24')
            if i>356:ref[i-341]=a
            for _ in range(edit.count(('ink',i))):put(a)
            if i>=365:break
        for j in range(16,36):
            a=poster.frame(j,ref.get(j))
            for _ in range(edit.count(('turn',j))):put(a)
        for j in range(106):put(poster.frame(j+36))
    mix()
    mux(film)
    opts=['-movflags','+faststart+use_metadata_tags']
    comparison(opts)

def mux(target):
    target.parent.mkdir(exist_ok=True)
    opts=['-movflags','+faststart+use_metadata_tags']
    run('-i',O/'locked.mp4','-i',O/'sound.wav','-i',last,'-map','0:v','-map','1:a','-map_metadata','2',
        '-c:v','copy','-c:a','aac','-b:a','320k','-movie_timescale','48000',*opts,target)

def comparison(opts):
    # Both clocks start with the same sword stroke, and diverge after F130.
    side='trim=start_frame=99:end_frame=225,setpts=PTS-STARTPTS,scale=960:540'
    run('-i',last,'-i',film,'-filter_complex',f'[0:v]{side}[a];[1:v]{side}[b];[a][b]hstack=shortest=1',
        '-an','-r','24','-g','24','-pix_fmt','yuv420p','-c:v','libx264','-crf','14','-map_metadata','0',*opts,O/'compare.mp4')

def check():
    meta=json.loads((D/'v304/origin.json').read_text('utf8'))['metadata']['AIGC']
    for p,cnt in [(film,439),(O/'compare.mp4',126)]:
        with av.open(str(p)) as c:
            v=c.streams.video[0]
            assert v.average_rate==24 and v.width==1920 and v.height==(1080 if p==film else 540)
            assert c.metadata['AIGC']==meta
            v.thread_type='AUTO'
            for n,fr in enumerate(c.decode(video=0)):
                assert abs(fr.time-n/24)<.0001
                if n==150 and p==film:cv.imwrite(str(O/'cover.jpg'),fr.to_ndarray(format='bgr24'),[1,96])
            assert n==cnt-1
    with av.open(str(film)) as c:
        audio=c.streams.audio[0]
        assert abs(float(audio.duration*audio.time_base)-439/24)<.002
        assert sum(f.samples for f in c.decode(audio=0))>=439*2000
    contact(film,[108,115,125,128,129,130,131,132,135,140,143,150,155,160,170,177,190,195,196,221,259,305,333,438],'film',368,4)
    print('Validated 439 frames | 24 fps | stereo | metadata | first ink at',edit.index(('ink',280)))
if __name__=='__main__':
    if 'film' in sys.argv:printcut();check()
    elif 'check' in sys.argv:check()
    else:proof()
