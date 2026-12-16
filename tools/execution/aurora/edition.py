"""Write-once projected film, alpha original and two projection speeds. 24 Hz, F000 first.
The FFV1/RGBA plate remains free of light and shutter and is premultiplied in sRGB.
"""
from balance import *
from cinema import video,ffrun
OUTROOT=SRC/'v283'

def checksum(a):
    return hashlib.sha256(np.ascontiguousarray(a)).hexdigest()

def half(infile,outfile):
    outfile.parent.mkdir(exist_ok=True,parents=True)
    ffrun('-i',infile,'-map','0:v','-c','copy','-bsf:v',
          'setts=pts=2*PTS:dts=2*DTS:duration=2*DURATION','-movflags','+faststart',outfile)
    with Frames(infile) as a,Frames(outfile) as b:
        assert a.length==b.length and a.cap.get(5)==24 and b.cap.get(5)==12
        for n in range(a.length):
            if not np.array_equal(a[n],b[n]):raise ValueError((outfile,n))
    print(outfile,'exact half speed, all frames matched',flush=True)

def save(data,dest):
    with dest.open('x',encoding='utf8',newline='\n') as f:
        f.write(json.dumps(data,indent=1,ensure_ascii=False)+'\n')

def original(out,stream):
    dest=out/'master'
    dest.mkdir(exist_ok=True,parents=True)
    records=[]
    with rgba_movie(dest/'actor.mkv') as put:
        for row,im in stream():
            t=row['t']
            if t!=len(records):raise ValueError(t)
            put(im)
            records.append(dict(row,sha256_rgba=checksum(im),
                shutter=angle(t) if t in AP else 0.,split=row.get('split',cut(t)),space=sky_camera(t)))
    assert len(records)==129
    audit(records,dest)
    save(dict(size=HD,fps=24,alpha='premultiplied sRGB',sharp=.88,rows=records),dest/'timing.json')

def audit(records,dest):
    assert [r['sha256_rgba'] for r in records]==[checksum(x) for x in read_rgba(dest/'actor.mkv')]
    print('Premultiplied RGBA round trip matched for all frames',flush=True)

def timing(out):
    return json.loads((out/'master/timing.json').read_text('utf8'))['rows']

def projected(out,expose):
    dest=out/'master'
    s=film.studio(HD)
    scores=[]
    with ExitStack() as stack:
        store=stack.enter_context(writer(dest/'film.mkv',HD))
        normal=stack.enter_context(writer(out/'edit/film.mp4',HD,24,10))
        clean=stack.enter_context(writer(out/'edit/acting.mp4',HD,24,10))
        for r,a in zip(timing(out),read_rgba(dest/'actor.mkv'),strict=True):
            assert r['sha256_rgba']==checksum(a)
            im=expose(s,r,a)
            store(im);normal(im);clean(flatten(a))
            scores.append(checksum(im))
    if scores!=[checksum(x) for x in video(dest/'film.mkv')]:raise IOError('FFV1 mismatch')
    save(dict(size=HD,fps=24,space='sRGB',sha256_rgb=scores),dest/'projection.json')
    for name in ('acting','film'):half(out/'edit'/(name+'.mp4'),out/'half'/(name+'.mp4'))
    print('Lossless projection, 129 frames verified',flush=True)

def check_film(out,expose):
    s=film.studio(HD)
    records=timing(out)
    dest=out/'master'
    saved=json.loads((dest/'projection.json').read_text('utf8'))['sha256_rgb']
    for r,a,b,k in zip(records,read_rgba(dest/'actor.mkv'),video(dest/'film.mkv'),saved,strict=True):
        t=r['t']
        assert checksum(a)==r['sha256_rgba'] and checksum(b)==k,(t,k)
        assert checksum(expose(s,r,a))==k,t
    print('Color pass reproduced at 1080p across the entire reel',flush=True)
