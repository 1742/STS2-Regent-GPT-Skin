"""v312. Move through the battlefield, carry its star to the fingertips."""
import os
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v312')
from study import *
from exposure import Gate,script,writer,S,lin
from fracture import Shards
from irisprint import run
from scipy.io import wavfile
import sys,hashlib,json

base=D/'v310/final/film.mp4'
film=O/'final/film.mp4'
cut=19
extra=10
opts=['-movflags','+faststart+use_metadata_tags']
clocks=dict(prism=0,ember=1,entry=2)

def frames(path,count,fmt):
    with av.open(str(path)) as c:
        for i,f in enumerate(c.decode(video=0)):
            yield f.to_ndarray(format=fmt)
            if i+1==count:return

def camera(t,mode):
    # The source is exposed on twos. Keep the hand descending even on the paired drawings.
    n=int(np.interp(t,[11,16,21,24,25,27,28],[1,3,5,6,7,7,8]))
    x,y=[np.interp(t,[10,15,19,22,25,27],v) for v in (
        [.262,.242,.217,.193,.186,.163],
        [.359,.466,.531,.55,.588,.667])]
    z=lin(t,[(10,1.26),(15,1.41),(16,1.17),(20,1.25),(21,1.12),(24,1.185)])
    hx,hy=[(.25,.439),(.219,.509),(.186,.588),(.163,.667)][(n-1)//2]
    if mode==0:
        x-=.043*(1-S(16,24,t))
        y+=.059*(1-S(16,24,t))
    if mode==2:
        x+=.025*(1-S(17,24,t))
        y+=.06*S(11,18,t)*(1-S(21,27,t))
    if t>=25:
        return n,(1.,.006*max(0,27-t),0.)
    return n,(float(z),float(x-hx*z),max(1.-z,float(y-hy*z)))

def position(t):
    return (float(np.interp(t,[0,5,10,14,19,23,26,28],[.274,.274,.289,.28,.255,.236,.217,.178])),
            float(np.interp(t,[0,5,10,14,19,23,26,28],[.456,.456,.532,.592,.627,.645,.666,.753333])))

def render(name,w,path):
    mode=clocks[name]
    g=Gate(w)
    s=g.s
    actor=list(frames(D/'v304/actor.mkv',9,'rgba'))
    battle=s.update('sample',next(frames(base,1,'rgb24')))
    glass=Shards(s)
    draw=s.draw
    def aim(path,target,inputs,params,*args,**kwargs):
        if path==script('cel.frag'):
            params=dict(params,glint=position(t))
        return draw(path,target,inputs,params,*args,**kwargs)
    s.draw=aim
    try:
        with writer(path,s.size,crf=12) as put:
            for t in range(cut+extra):
                n,cam=camera(t,mode)
                age=t if t<5 else 5+(t-5)*[.67,1.04,.81][mode]
                # Match framing in both passes. The hand must not double at contact.
                if t>=23:
                    z,dx,dy=cam
                    cel=cv.warpAffine(actor[n],np.float32([[z,0,1920*dx],[0,z,1080*dy]]),(1920,1080))
                    cam=(1.,0.,0.)
                else:cel=actor[n]
                g.entry(n,cel)
                cell=s.targets['relit'].color_attachments[0]
                out=s.draw(script('lodestar.frag'),'threshold',dict(glass=glass.draw(age),battle=battle,cel=cell,
                    person=s.images['v302'],galaxy='v001/art/vesper.png'),
                    dict(t=float(t),view=cam,focus=position(t),version=mode,src=float(n)),'f2')
                s.draw('finish.frag','finished',dict(source=out),dict(exposure=.994,amount=.095,vignette=.178,fringe=.00024,clock=n,bleach=0.))
                put(s.pixels('finished'))
    finally:g.close()

def mix():
    from scipy import signal
    sr,src=wavfile.read(D/'v306/sound.wav')
    assert sr==48000 and len(src)==439*2000
    t=np.arange(42*2000)/sr
    b=np.zeros((449*2000,2))
    b[extra*2000:]=src/32768.
    b[:len(t)]*=np.interp(t*24,[0,23,25.95,28],[0,0,.86,1])[:,None]
    b[:len(t)]+=src[:len(t)]/32768.*np.interp(t*24,[0,8,12,15.95],[1,1,.38,0])[:,None]
    rng=np.random.default_rng(312)
    def lay(a,p):
        phi=(p+1)*np.pi*.25
        b[:len(t)]+=a[:,None]*np.stack([np.cos(phi),np.sin(phi)],axis=-1)
    # D6 partial reappears in the old F016 contact crystal.
    for hz,amp,delay,life,pan in [(1466,.071,1,.25,-.52),(1471,.036,1.35,.29,.17),
              (3189,.024,1.1,.084,-.41),(733,.042,7,.41,-.37),(1099,.023,14,.35,.24)]:
        u=np.maximum(t-delay/24,0.)
        lay(amp*np.sin(2*np.pi*hz*u)*(1-np.exp(-u/.002))*np.exp(-u/life),pan)
    for f,hz,vol,span,p in [(9,[128,573],.047,5,1),(12,[620,3260],.021,4,-1),(16,[74,175],.035,8,1)]:
        a=signal.sosfilt(signal.butter(3,hz,fs=sr,btype='bandpass',output='sos'),rng.standard_normal(len(t)))
        lay(vol*a/a.std()*np.exp(-((24*t-f)/span)**2),p*.8*np.tanh((t*24-f)/3))
    fade=np.interp(t*24,[0,34,42],[1,1,0])[:,None]
    ref=src[:32*2000].astype(float)/32768.
    b[20000:len(t)]=ref+(b[20000:len(t)]-ref)*fade[20000:]
    assert np.max(abs(b))<1
    wavfile.write(O/'sound.wav',sr,np.rint(b*32768).astype(np.int16))

def test(name):
    import tempfile
    with tempfile.TemporaryDirectory(dir=O) as tmp:
        head=Path(tmp)/'head.mp4'
        render(name,960,head)
        run('-i',head,'-i',base,'-i',O/'sound.wav','-filter_complex',
            '[1:v]trim=start_frame=19:end_frame=62,setpts=PTS-STARTPTS,scale=960:540[x];[0:v][x]concat=n=2:v=1:a=0[v]',
            '-map','[v]','-map','2:a','-map_metadata','1','-t','3','-r','24','-c:v','libx264','-crf','14',
            '-pix_fmt','yuv420p','-c:a','aac','-b:a','256k',*opts,O/(name+'.mp4'))
    contact(O/(name+'.mp4'),[6,9,12,14,16,18,19,20,21,22,24,25,26,27,28,29],name,320,4)

def finish(lead):
    import tempfile
    film.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=O) as tmp:
        reel=Path(tmp)/'picture.mp4'
        with av.open(str(base)) as a,av.open(str(lead)) as b,av.open(str(reel),'w') as dst:
            x,y=a.streams.video[0],b.streams.video[0]
            assert x.codec_context.extradata==y.codec_context.extradata
            assert x.time_base==y.time_base and y.frames==cut+extra
            tick=int(1/x.time_base/24)
            video=dst.add_stream_from_template(x)
            frame=0
            for source,offset,skip in [(b,0,0),(a,extra,cut)]:
                for p in source.demux(video=0):
                    if p.dts is None or p.pts<tick*skip:continue
                    if p.pts==skip*tick:assert p.is_keyframe
                    p.pts+=offset*tick
                    p.dts+=offset*tick
                    assert p.dts==(frame-2)*tick
                    p.stream=video
                    dst.mux(p)
                    frame+=1
            assert frame==449
        run('-i',reel,'-i',O/'sound.wav','-i',base,'-map','0:v','-map','1:a','-map_metadata','2',
            '-c:v','copy','-c:a','aac','-b:a','320k','-movie_timescale','48000',*opts,film)
    record()

def record():
    # v310 replaces the background only. The actor EDL lives in v309.
    records=json.loads((D/'v309/edit.json').read_text('utf8'))
    log=[dict(n=i,source='lodestar',actor=camera(i,2)[0] if i>=10 else None,
              view=camera(i,2)[1],focus=position(i)) for i in range(cut+extra)]
    log.extend(dict(e,n=e['n']+extra,original=e['n']) for e in records[cut:])
    (O/'edit.json').write_text(json.dumps(log,indent=1),'utf8')

def previews():
    # Both cuts begin on the battlefield. No held frames and no off-speed images.
    fmt=['-t','4','-c:v','libx264','-g','24','-crf','13','-pix_fmt','yuv420p','-map_metadata','0','-c:a','copy',*opts]
    run('-i',film,*fmt,O/'entry.mp4')
    run('-i',film,'-i',base,'-filter_complex',
        '[1:v]scale=960:540[a];[0:v]scale=960:540[b];[a][b]hstack[v]',
        '-map','[v]','-map','0:a',*fmt,O/'compare.mp4')
    contact(film,[1,5,8,10,12,14,16,18,20,22,24,25,28,30,37,43],'arrival',416,4)
    contact(O/'compare.mp4',[9,14,19,24,29],'versions',832,1)

def verify():
    def digest(p):
        with av.open(str(p)) as c:
            s=c.streams.video[0]
            s.thread_type='AUTO'
            digest=[]
            for i,f in enumerate(c.decode(s)):
                assert abs(f.time-i/24)<.0001
                if p==film and i==20:cv.imwrite(str(O/'cover.jpg'),f.to_ndarray(format='bgr24'),[1,97])
                digest.append(hashlib.sha256(f.to_ndarray()).digest())
            return digest
    x,y=map(digest,(base,film))
    assert len(y)==449 and y[cut+extra:]==x[cut:]
    assert np.array_equal(wavfile.read(O/'sound.wav')[1][84000:],wavfile.read(D/'v306/sound.wav')[1][64000:])
    with av.open(str(base)) as c:meta=c.metadata
    for fn,n,w,h in [('final/film.mp4',449,1920,1080),('entry.mp4',96,1920,1080),('compare.mp4',96,1920,540),
                     ('prism.mp4',72,960,540),('ember.mp4',72,960,540)]:
        with av.open(str(O/fn)) as c:
            v=c.streams.video[0]
            a=c.streams.audio[0]
            assert (v.frames,v.width,v.height,v.average_rate)==(n,w,h,24)
            assert abs(float(a.duration*a.time_base)-n/24)<.023 and a.rate==48000
            for k in ['AIGC','LvMetaInfo','UserComment','comment']:assert c.metadata[k]==meta[k]
            print(fn,v.frames,a.duration*a.time_base)
    print('420 identical decoded frames. WAV unchanged from F042. Source metadata intact.')

if __name__=='__main__':
    import tempfile
    if 'check' not in sys.argv:
        if (O/'sound.wav').exists() or film.exists():raise FileExistsError(O)
        mix()
        for name in ['prism','ember']:test(name)
        with tempfile.TemporaryDirectory(dir=O) as tmp:
            head=Path(tmp)/'head.mp4'
            render('entry',1920,head)
            finish(head)
        previews()
    verify()
