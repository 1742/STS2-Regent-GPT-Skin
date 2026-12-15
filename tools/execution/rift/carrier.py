"""A small, independent projection index. By default only the replacement cut is compressed.
The byte ranges refer to three original ink layers and the v156 sample, all read only.
Run --flatten when handing the reel to a host that needs a single file."""
from stock import *
from concurrent.futures import ThreadPoolExecutor
from collections import deque
BASE='v222/press'
END_OLD=TURNIN+25
BODIES=36+42
FIRST=11
def encode(frame):
    def compress(q):
        ok,packet=cv.imencode('.jpg',cv.cvtColor(frame,cv.COLOR_RGB2BGR),[
           cv.IMWRITE_JPEG_SAMPLING_FACTOR,cv.IMWRITE_JPEG_SAMPLING_FACTOR_444,
           cv.IMWRITE_JPEG_QUALITY,q,cv.IMWRITE_JPEG_OPTIMIZE,1])
        if not ok:raise IOError('JPEG')
        a=cv.cvtColor(cv.imdecode(packet,cv.IMREAD_COLOR),cv.COLOR_BGR2RGB)
        d=cv.absdiff(a,frame)
        return packet.tobytes(),round(float(cv.PSNR(a,frame)),3),round(float(d.mean()),4)
    q=94
    packet,psnr,err=compress(q)
    if psnr<41.15:
        q=97
        packet,psnr,err=compress(q)
    return q,packet,psnr,err

def write_delta(output):
    cv.setNumThreads(2)
    jobs=deque()
    path=output/'rift.bin'
    transfers=[]
    index=[]
    with path.open('xb') as f, ThreadPoolExecutor(max_workers=5) as pool:
        def land():
            n,job=jobs.popleft()
            q,chunk,psnr,err=job.result()
            transfers.append((n,q,len(chunk),psnr,err))
            index.append([f.tell(),len(chunk),hashlib.sha256(chunk).hexdigest()])
            f.write(chunk)
        for i,a in enumerate(video(SRC/EDIT/'rift.mkv')):
            jobs.append((i+PULL,pool.submit(encode,a)))
            if len(jobs)>8:land()
        while jobs:land()
    assert len(transfers)==BREAK-PULL
    with (output/'transfer.csv').open('w',encoding='utf8',newline='') as f:
        c=csv.writer(f)
        c.writerow(['frame','quality','bytes','psnr','mae'])
        c.writerows(transfers)
    print('RGB',len(index),path.stat().st_size,'min PSNR',min(t[3] for t in transfers),'max MAE',max(t[-1] for t in transfers))
    return index

def sha(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()
def prepare(directory=BASE):
    p=new(directory)
    index=write_delta(p)
    return write_index(p,index)
def write_index(p,index):
    id_old=OLD/'stream'
    base=json.loads((id_old/'reel.json').read_text('utf8'))
    assert base['stream']['sha256']==sha(id_old/'lord.bin')
    plates={}
    fields={}
    with (id_old/'directory.csv').open('r',encoding='utf-8-sig',newline='') as f:
        for row in csv.DictReader(f):
            if row['kind'] in ('map','jpeg'):
                record=[0,int(row['offset']),int(row['bytes']),row['sha256']]
                (fields if row['kind']=='map' else plates)[int(row['cell'])]=record
    data=[]
    maps={}
    for f in range(END_OLD):
        if PULL<=f<BREAK:
            data.append([1,*index[f-PULL]])
            continue
        k=f if f<PULL else f-SHIFT
        data.append(plates[k])
        if k in fields:
            maps[str(f)]=[int(base['maps'][str(k)]),*fields[k]]
    manifest=dict(rate=24,gate=SIZE,turn=TURNIN,drawn=HOLD,wind=84,impact=BREAK,overlap=[FIRST,END_OLD-TURNIN],
                  streams=['v156/stream/lord.bin',str(p.relative_to(SRC).as_posix())+'/rift.bin'],
                  lengths=[int(base['stream']['size']),(p/'rift.bin').stat().st_size],
                  checks=[base['stream']['sha256'],sha(p/'rift.bin')],
                  plates=data,maps=maps,edition=['v216/folio','v217/plume'],
                  actor_range=[FIRST,BODIES],gaze='v216/folio/gaze.json',
                  blade='v211/keys/swordtype.png',track='v206/splinter/mix.wav')
    assert len(maps)==41 and len(data)==380
    (p/'cuts.json').write_text(json.dumps(manifest,separators=(',',':')),'utf8')
    audit(p)
    return p

def audit(p):
    raw=json.loads((p/'cuts.json').read_text('utf8'))
    with ExitStack() as group:
        streams=[group.enter_context((SRC/f).open('rb')) for f in raw['streams']]
        for src,offset,size,digest in raw['plates']+[x[1:] for x in raw['maps'].values()]:
            f=streams[src]
            f.seek(offset)
            buf=f.read(size)
            assert hashlib.sha256(buf).hexdigest()==digest
            img=cv.imdecode(np.frombuffer(buf,dtype=np.uint8),cv.IMREAD_UNCHANGED)
            assert img.shape[:2]==SIZE[::-1]
        print('checked',len(raw['plates'])+len(raw['maps']),'records')

def flatten(out,folder=BASE):
    p=new(out)
    raw=json.loads((SRC/folder/'cuts.json').read_text('utf8'))
    with ExitStack() as group,(p/'picture.bin').open('xb') as f:
        streams=[group.enter_context((SRC/f).open('rb')) for f in raw['streams']]
        def move(record):
            src,offset,size,digest=record
            g=streams[src]
            g.seek(offset)
            image=g.read(size)
            assert hashlib.sha256(image).hexdigest()==digest
            dest=[0,f.tell(),size,digest]
            f.write(image)
            return dest
        for i,record in enumerate(raw['plates']):
            raw['plates'][i]=move(record)
            key=str(i)
            if key in raw['maps']:
                m=raw['maps'][key]
                raw['maps'][key]=[m[0],*move(m[1:])]
    raw['streams']=[(p/'picture.bin').relative_to(SRC).as_posix()]
    raw['lengths']=[(p/'picture.bin').stat().st_size]
    raw['checks']=[sha(p/'picture.bin')]
    (p/'cuts.json').write_text(json.dumps(raw,separators=(',',':')),'utf8')
    audit(p)
if __name__=='__main__':
    if '--flatten' in sys.argv:flatten(sys.argv[sys.argv.index('--flatten')+1])
    else:prepare()
