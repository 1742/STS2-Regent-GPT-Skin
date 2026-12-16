"""v332. Reprint six water images without changing the historical ink shader."""
import os,sys,json,tempfile
from pathlib import Path
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v332')
import skycut
from study import D,O,R,cv,np,av,contact
from irisprint import run,audio,film
from cinema import HERE,Studio,writer
from printshop import Inks

base=D/'v331/final/film.mp4'
first,stop=310,321  # consecutive IDRs. Last exposure is the first splash.
pick=[310,312,313,315,317,318]

def corrected(studio):
    # Work in reflected coordinates BEFORE partitioning the two halves. This
    # keeps the eye above the back plate in the image below the waterline.
    src=HERE/'shaders'
    code=(src/'afterimage.glsl').read_text('utf8')
    mark='g.y+=.023;'
    assert code.count(mark)==1
    code=code.replace(mark,'g.y=height-q.y;')
    ink=(src/'ink.frag').read_text('utf8')
    assert ink.count('#include "afterimage.glsl"')==1
    path=O/'waterprint.frag'
    path.write_text(ink.replace('#include "afterimage.glsl"',code),'utf8')
    draw=studio.draw
    def painted(shader,*args,**kwargs):
        return draw(str(path.resolve()) if shader=='ink.frag' else shader,*args,**kwargs)
    studio.draw=painted

def plates():
    cut=json.loads((D/'v309/edit.json').read_text('utf8'))[first-95:stop-95]
    ids=[r['frame']-280 for r in cut]
    assert ids==[12,12,13,14,14,15,15,16,17,17,18]
    studio=Studio(1920,1080)
    press=Inks(studio,21,1.)
    try:
        original={i:press.frame(i) for i in range(12,19)}
        with av.open(str(D/'v156/masters/lord.mkv')) as master:
            stream=master.streams.video[0]
            stream.thread_type='AUTO'
            master.seek(int(292/24/stream.time_base),stream=stream)
            seen=set()
            for fr in master.decode(stream):
                k=round(fr.time*24)-280
                if k in original:
                    assert np.array_equal(fr.to_ndarray(format='rgb24'),original[k]),k
                    seen.add(k)
                if k>=18:break
            assert seen==set(original)
        corrected(studio)
        fixed={i:press.frame(i) for i in range(12,19)}
        assert np.array_equal(original[18],fixed[18])
        rows=[]
        for n in pick:
            k=ids[n-first]
            a,b=original[k],fixed[k]
            y,x=np.where(np.any(a!=b,axis=2))
            print(n,k,(int(x.min()),int(y.min()),int(x.max()),int(y.max())))
            pair=np.hstack([cv.resize(im[100:,470:1510],(400,377),interpolation=cv.INTER_AREA) for im in (a,b)])
            cv.putText(pair,f'F{n}',(7,26),0,.65,(255,232,184),1,cv.LINE_AA)
            rows.append(pair)
        cv.imwrite(str(R/'proof.jpg'),cv.cvtColor(np.vstack(rows),cv.COLOR_RGB2BGR),[1,96])
        return [fixed[i] for i in ids]
    finally:
        press.rush.close()

def assemble():
    frames=plates()
    with tempfile.TemporaryDirectory(dir=O) as temp:
        skycut.old,skycut.film,skycut.patch=base,film,Path(temp)/'ink.mp4'
        skycut.first,skycut.stop=first,stop
        with writer(skycut.patch,(1920,1080),crf=12) as put:
            for frame in frames:put(frame)
        skycut.join()

def previews():
    opts=['-c:v','libx264','-crf','12','-preset','fast','-g','24','-pix_fmt','yuv420p',
          '-movie_timescale','48000','-map_metadata','0','-movflags','+faststart+use_metadata_tags']
    for name,a,b in [('impact',280,352),('sky',194,314)]:
        run('-i',film,'-vf',f'trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS',
            '-af',f'atrim=start_sample={a*2000}:end_sample={b*2000},asetpts=PTS-STARTPTS',
            '-r','24','-fps_mode','cfr','-c:a','aac','-b:a','256k',*opts,O/(name+'.mp4'))
    v='trim=start_frame=304:end_frame=328,setpts=4*(PTS-STARTPTS),crop=960:1080:480:0'
    run('-i',base,'-i',film,'-filter_complex',f'[0:v]{v}[l];[1:v]{v}[r];[l][r]hstack[out]',
        '-map','[out]','-an','-r','6','-fps_mode','cfr',*opts,O/'parallel.mp4')

def check():
    x,y=map(skycut.hashes,(base,film))
    assert len(x)==len(y)==534 and x[:first]==y[:first] and x[stop:]==y[stop:]
    assert audio(base)==audio(film)
    with av.open(str(base)) as c:tags=c.metadata
    for p,count,rate in [(film,534,24),(O/'impact.mp4',72,24),(O/'sky.mp4',120,24),(O/'parallel.mp4',24,6)]:
        with av.open(str(p)) as c:
            v=c.streams.video[0]
            print(p,v.average_rate,float(v.duration*v.time_base),flush=True)
            assert (v.width,v.height,v.average_rate)==(1920,1080,rate)
            assert abs(v.duration*v.time_base-count/rate)<.001
            assert all(tags[k]==c.metadata[k] for k in ('AIGC','LvMetaInfo','UserComment','comment'))
            if rate==24:
                a=c.streams.audio[0]
                assert abs(a.duration*a.time_base-count/rate)<.002
            v.thread_type='AUTO'
            for i,f in enumerate(c.decode(v)):
                assert abs(f.time-i/rate)<.0001
                if (p==film and i==313) or (rate==6 and i==9):
                    name='F313' if rate==24 else 'pair'
                    assert cv.imwrite(str(R/(name+'.png')),f.to_ndarray(format='bgr24'))
            assert i+1==count
    info=dict(reference='v331',fixed=[310,319],encoded=[first,stop-1],frames=len(y),
              identicalOutside=first+len(y)-stop,audioSHA256=audio(film))
    (O/'verified.json').write_text(json.dumps(info,indent=2),'utf8')
    print(info)

if __name__=='__main__':
    act=sys.argv[1]
    if act=='test':plates()
    elif act in ('finish','check','previews'):
        if act=='finish':assemble()
        if act!='check':previews()
        check()
    else:raise ValueError(act)
