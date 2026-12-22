"""Render v307 with the v306 mix, timing and everything from the print onward locked."""
import os, sys
slow_pull='v309' in sys.argv
joined='v308' in sys.argv
if slow_pull:
    os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v309')
    from recede import Sail
elif joined:
    os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v308')
from continuum import *
from crown import Crown
from irisprint import audio
from outward import check
from study import D
prev=D/('v308' if slow_pull else 'v307' if joined else 'v306')/'final/film.mp4'
opts=['-movflags','+faststart+use_metadata_tags']

def master():
    g=(Sail if slow_pull else JoinedRiver if joined else River)(1920)
    records=[]
    for i,(k,j) in enumerate(edit):
        if 131<=i<151:k,j=g.take,g.source(i-130)
        records.append(dict(n=i,source=k,frame=j))
    (O/'edit.json').write_text(json.dumps(records,indent=1),'utf8')
    with writer(O/'locked.mp4',(1920,1080),crf=12) as put:
        try:
            for i,a in g.flow(10,195):
                if i==10:
                    for x in field(a):put(x)
                put(a)
                if i%40==0:print('sky',i,flush=True)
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
    film.parent.mkdir(exist_ok=True)
    run('-i',O/'locked.mp4','-i',prev,'-map','0:v','-map','1:a','-map_metadata','1','-c','copy',
        '-movie_timescale','48000',*opts,film)

def compare():
    s='trim=start_frame=99:end_frame=225,setpts=PTS-STARTPTS,scale=960:540'
    fmt=['-an','-c:v','libx264','-g','24','-pix_fmt','yuv420p','-crf','14','-map_metadata','0',*opts]
    run('-i',prev,'-i',film,'-filter_complex',f'[0:v]{s}[a];[1:v]{s}[b];[a][b]hstack=shortest=1',
        '-r','24',*fmt,O/'compare.mp4')
    run('-i',film,'-vf','trim=start_frame=108:end_frame=180,setpts=(PTS-STARTPTS)*2,scale=1280:720',
        '-r','12',*fmt,O/'slow.mp4')

if __name__=='__main__':
    if slow_pull:
        Sail.verify()
        assert O.resolve() not in {(D/v).resolve() for v in ('v307','v308')}
    elif joined:
        JoinedRiver.verify()
        assert O.resolve()!=(D/'v307').resolve()
    if 'check' not in sys.argv:master();compare()
    check()
    assert audio(prev)==audio(film)
    with av.open(str(O/'slow.mp4')) as c:
        assert sum(1 for _ in c.decode(video=0))==72
    print(prev,'audio unchanged')
