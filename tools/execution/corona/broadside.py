"""v313 · two live typographic openings. No reference footage in the render."""
import os,sys,tempfile
from pathlib import Path
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v313')
from lodestar import O,D,R,frames,run,opts,writer,script,camera,position
from study import cv,av,np,contact
from cinema import Studio
from fracture import Shards
from PIL import Image,ImageFont,ImageDraw
from scipy.io import wavfile
from scipy import signal

base=D/'v312/final/film.mp4'
cuts={'arcade':(0,14),'aurum':(1,9)}

def typeplate():
    # Each strip has its own vanishing point, pace and amount of foreshortening.
    sheet=Image.new('L',(2304,5*256))
    for i,(text,font,spacing) in enumerate([
      ('DAYBREAK','timesbd',4),('LORD','timesbd',18),('THE REGENT','arialbd',36),
      ('SHATTERED STAR','arialbd',25),('FINISHING BLOW','timesbd',32)]):
        a=Image.new('L',(5400,350))
        draw=ImageDraw.Draw(a)
        f=ImageFont.truetype('C:/Windows/Fonts/'+font+'.ttf',300)
        x=14
        for ch in text:
            draw.text((x,298),ch,255,font=f,anchor='ls')
            x+=draw.textlength(ch,font=f)+spacing
        sheet.paste(a.crop(a.getbbox()).resize((2300,248),Image.Resampling.LANCZOS),(2,i*256+4))
    return np.array(sheet)[:,:,None]

def render(name,w,path):
    v,lag=cuts[name]
    s=Studio(w,9*w//16)
    plates=list(frames(base,19,'rgb24'))
    poses=list(frames(D/'v304/actor.mkv',4,'rgba'))
    paper=s.update('text',typeplate())
    stage=s.update('stage',plates[0])
    glass=Shards(s)
    eye=s.load('v293/reference/alpha/F048.png')
    clear=s.update('empty',np.zeros((2,2,4),np.uint8))
    with writer(path,s.size,crf=12) as put:
        for f in range(19+lag):
            j=max(0,f-lag)
            poster=s.draw(script('broadside.frag'),'poster',
                dict(ground=stage,letters=paper,face=eye),dict(t=float(f),mode=v),'f2')
            sh=glass.draw(max(0,j-3.))
            # Use an unbroken sky behind the graphic transition to avoid a second shatter.
            if j<16:
                u=max(5,j)
                n,cam=camera(u,2)
                sky=s.draw(script('lodestar.frag'),'through',
                    dict(glass=clear,battle=stage,cel=clear,person=s.update('matte',poses[n]),
                         galaxy='v001/art/vesper.png'),
                    dict(t=float(u),view=cam,focus=position(u),version=2,src=float(n)),'f2')
                night=s.draw('finish.frag','light',dict(source=sky),
                    dict(exposure=.994,amount=.095,vignette=.178,fringe=.00024,clock=n,bleach=0.))
            else:night=s.update('dusk',plates[j])
            s.draw(script('breakprint.frag'),'press',
                dict(foil=poster,field=sh,night=night),
                dict(j=float(j),t=float(f),mode=v))
            put(s.pixels('press'))
    s.gl.release()

def boards(name):
    v,lag=cuts[name]
    p=R/(name+'-test.mp4')
    render(name,960,p)
    contact(p,[2,4,6,8,10,12,14,16,lag+9,lag+12,lag+14,lag+16],name,448,3)

if __name__=='__main__' and 'test' in sys.argv:
    for name in cuts:boards(name)

def track(name,filename):
    mode,lag=cuts[name]
    sr,src=wavfile.read(D/'v312/sound.wav')
    assert sr==48000 and len(src)==449*2000
    buf=np.zeros((len(src)+lag*2000,2))
    buf[lag*2000:]=src/32768.
    t=np.arange(2000*(lag+13))/sr
    rng=np.random.default_rng(313)
    def lay(a,pan):
        angle=np.pi*.25*(pan+1)
        buf[:len(t)]+=a[:,None]*np.stack([np.cos(angle),np.sin(angle)],-1)
    def gust(when,span,lo,hi,level,direction):
        u=(t*24-when)/span
        n=signal.sosfilt(signal.butter(3,[lo,hi],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
        lay(level*np.exp(-u*u)*n/n.std(),direction*.72*np.tanh(u))
    def chime(start,freq,life,amp,pan,drop):
        u=np.maximum(0,t-start/24)
        phase=freq*u+.035*drop*(1-np.exp(-u/.035))
        lay(amp*np.sin(2*np.pi*phase)*(1-np.exp(-u/.0015))*np.exp(-u/life),pan)
    chime(1.2,1466,.145,.053,-.49,115)
    chime(2.4,78,.127,.176,-.19,145)
    gust(4.5,3.1,80,1180,.047,1)
    if not mode:
        for i in range(3):
            gust(3.7+2.4*i,1.1,840,6100,.021,(-1)**i)
            chime(3+2.4*i,223+65*i,.049,.07,.4*(-1)**i,340)
        gust(12,4.,175,940,.028,-1)
    else:
        gust(5.5,2.7,1300,8400,.023,1)
        chime(5.,1099,.165,.072,.58,1020)
        chime(6.,2201,.1,.035,.72,0)
        gust(16,2.7,213,2800,.037,-1)
    orig=src[:26000]/32768.
    tail=buf[lag*2000:len(t)]
    tail[:]=orig+(tail-orig)*np.minimum(1,np.arange(26000)[::-1,None]/8000)
    assert np.max(abs(buf))<1
    wavfile.write(filename,sr,np.rint(buf*32768).astype(np.int16))

def deliver(name):
    _,lag=cuts[name]
    folder=O/name
    folder.mkdir(exist_ok=True)
    film=folder/'film.mp4'
    if film.exists():raise FileExistsError(film)
    with tempfile.TemporaryDirectory(dir=O) as tmp:
        head=Path(tmp)/'opening.mp4'
        wav=Path(tmp)/'mix.wav'
        reel=Path(tmp)/'reel.mp4'
        render(name,1920,head)
        track(name,wav)
        with av.open(str(base)) as old,av.open(str(head)) as new,av.open(str(reel),'w') as dst:
            x,y=old.streams.video[0],new.streams.video[0]
            assert x.codec_context.extradata==y.codec_context.extradata
            assert x.time_base==y.time_base and y.frames==19+lag
            tick=int(1/x.time_base/24)
            video=dst.add_stream_from_template(x)
            frame=0
            for source,offset,skip in [(new,0,0),(old,lag,19)]:
                for p in source.demux(video=0):
                    if p.dts is None or p.pts<tick*skip:continue
                    if p.pts==skip*tick:assert p.is_keyframe
                    p.pts+=offset*tick
                    p.dts+=offset*tick
                    assert p.dts==(frame-2)*tick
                    p.stream=video
                    dst.mux(p)
                    frame+=1
            assert frame==449+lag
        run('-i',reel,'-i',wav,'-i',base,'-map','0:v','-map','1:a','-map_metadata','2',
            '-c:v','copy','-c:a','aac','-b:a','320k','-movie_timescale','48000',*opts,film)
    run('-i',film,'-t','5','-map_metadata','0','-c:v','libx264','-crf','14','-g','24','-r','24',
        '-c:a','aac','-b:a','288k',*opts,O/(name+'.mp4'))
    contact(film,[0,3,5,7,10,12,lag+5,lag+8,lag+10,lag+13,lag+16,lag+20],name+'-final',368,3)
    for f in frames(film,12,'bgr24'):pass
    cv.imwrite(str(O/(name+'.jpg')),f,[1,96])

def check():
    import hashlib
    def hashes(path):
        with av.open(str(path)) as c:
            s=c.streams.video[0]
            s.thread_type='AUTO'
            assert s.width==1920 and s.height==1080 and s.average_rate==24
            a=c.streams.audio[0]
            assert abs(float(a.duration*a.time_base)-s.frames/24)<.003
            data=[]
            for i,f in enumerate(c.decode(s)):
                assert abs(f.time-i/24)<.0001
                data.append(hashlib.sha256(f.to_ndarray()).digest())
            return data,c.metadata['AIGC']
    ref,meta=hashes(base)
    for name,(_,lag) in cuts.items():
        film,tag=hashes(O/name/'film.mp4')
        assert film[19+lag:]==ref[19:] and tag==meta
        preview,tag=hashes(O/(name+'.mp4'))
        assert len(preview)==120 and tag==meta
        print(name,len(film),'frames, 430 unchanged, 120 preview.')

if __name__=='__main__' and 'test' not in sys.argv:
    if 'check' not in sys.argv:
        for name in cuts:deliver(name)
        run('-i',O/'arcade.mp4','-i',O/'aurum.mp4','-filter_complex',
            '[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack[v]',
            '-map','[v]','-map_metadata','0','-c:v','libx264','-crf','14','-g','24','-an',*opts,O/'compare.mp4')
    check()
