"""v330. One aperture lighting pass in v310's unaltered camera."""
import os
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v330')
from fixedsky import *
from irisprint import audio
import hashlib,tempfile
base=D/'v329/final/film.mp4'
offset=95
first,stop=207,278
class Window(LocalSky):
    def refine(self,frame,cfg):
        super().refine(frame,cfg)
        cfg['filmTick']=float(frame+offset)
class Through(Local):
    fieldClass=Window
    def profile(self,code):
        code=super().profile(code)
        for key,replacement in [
            ('void main(){',Path(script('transmission.glsl')).read_text('utf8')+'\nvoid main(){'),
            ('if(debug==1)result=cold;', 'result=sunlightThrough(m,result,B);\n    if(debug==1)result=cold;')]:
            assert code.count(key)==1
            code=code.replace(key,replacement)
        return code
def print_light(path,width):
    g=Through(width)
    try:
        with writer(path,g.s.size,crf=12 if width==1920 else 15) as put:
            for i,a in g.flow(first-offset,stop-offset-1):
                assert all(g.ocean.log[i][k]==v for k,v in g.ocean.anchor.items())
                assert abs(g.ocean.log[i]['clockStars']-(i-110)*.006)<.00001
                put(a)
    finally:g.close()
def test(name):
    path=O/(name+'.mp4')
    print_light(path,1024)
    contact(path,[i-first for i in [216,223,229,233,238,243,248,252,256,260,263,266]],name,480,3)

def finish():
    # Reuse the checked v310 IDR splice: no demux/re-encode of the soundtrack.
    import skycut
    assert base.resolve()!=film.resolve()
    if film.exists():raise FileExistsError(film)
    with tempfile.TemporaryDirectory(dir=O) as work:
        patch=Path(work)/'light.mp4'
        print_light(patch,1920)
        skycut.old,skycut.patch,skycut.film=base,patch,film
        skycut.first,skycut.stop=first,stop
        skycut.join()

def proofs():
    # 120 exposures; start a little before the stroke, finish on the print.
    opts=['-r','24','-fps_mode','cfr','-c:v','libx264','-crf','13','-preset','fast','-g','24','-pix_fmt','yuv420p',
          '-c:a','aac','-b:a','256k','-movie_timescale','48000','-map_metadata','0',
          '-movflags','+faststart+use_metadata_tags']
    view='trim=start_frame=194:end_frame=314,setpts=PTS-STARTPTS'
    sound='atrim=start_sample=388000:end_sample=628000,asetpts=PTS-STARTPTS'
    run('-i',film,'-vf',view,'-af',sound,*opts,O/'sky.mp4')
    v=view+',scale=960:540'
    run('-i',film,'-i',base,'-filter_complex',
        f'[1:v]{v}[l];[0:v]{v}[r];[l][r]hstack=shortest=1[out];[0:a]{sound}[mix]',
        '-map','[out]','-map','[mix]',*opts,O/'parallel.mp4')

def check():
    import skycut
    def inspect(fn,n,h):
        with av.open(str(fn)) as c:
            v=c.streams.video[0]
            a=c.streams.audio[0]
            assert (v.width,v.height,v.average_rate,a.rate)==(1920,h,24,48000)
            assert abs(float(a.duration*a.time_base)-n/24)<.002
            v.thread_type='AUTO'
            for i,fr in enumerate(c.decode(v)):
                assert abs(fr.time-i/24)<.0001
            assert i==n-1
            return [c.metadata[k] for k in ('AIGC','LvMetaInfo','UserComment','comment')]
    tags=inspect(base,534,1080)
    for fn,n,h in [(film,534,1080),(O/'sky.mp4',120,1080),(O/'parallel.mp4',120,540)]:
        assert inspect(fn,n,h)==tags
    assert audio(base)==audio(film)
    x,y=map(skycut.hashes,(base,film))
    assert x[:first]==y[:first] and x[stop:]==y[stop:]
    ids=[207,216,224,231,239,246,253,260,265,268,274,282]
    contact(film,ids,'sky',512,3)
    rows=[]
    with av.open(str(O/'parallel.mp4')) as c:
        for n,fr in enumerate(c.decode(video=0),194):
            if n not in (224,239,246,253,260,265):continue
            row=fr.reformat(1344,378,'bgr24').to_ndarray()
            for px,name in [(12,'v329'),(684,'v330')]:
                for color,w in [((12,7,13),3),((230,239,254),1)]:
                    cv.putText(row,f'{name}    F{n}',(px,25),0,.58,color,w,cv.LINE_AA)
            rows.append(row)
    assert cv.imwrite(str(R/'parallel.jpg'),np.vstack(rows),[1,96])
    with av.open(str(film)) as c:
        for n,fr in enumerate(c.decode(video=0)):
            if n in ids:assert cv.imwrite(str(R/f'F{n:03d}.png'),fr.to_ndarray(format='bgr24'))
            if n==ids[-1]:break
    result=dict(size=[1920,1080],frames=len(y),fps=24,seconds=534/24,light=[212,267],
        encoded=[first,stop-1],identicalOutside=first+534-stop,audioSHA256=audio(film),
        sky=[194,313],unchangedMetadata=True)
    (O/'verified.json').write_text(json.dumps(result,indent=2),'utf8')
    print(result)

if __name__=='__main__':
    action=sys.argv[1]
    if action=='test':test(sys.argv[2])
    elif action=='finish':
        finish()
        proofs()
        check()
    elif action=='previews':
        proofs()
        check()
    elif action=='check':check()
    else:raise ValueError(action)
