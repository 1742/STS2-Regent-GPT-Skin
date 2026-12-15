"""Read-back of original drawings, H3 jobs and the studio archive. No removal."""
from pathlib import Path
import hashlib,json,argparse,re
from animate import HERE,take
ROOT=HERE.parents[2]
SRC=take.MEDIA
OUT=HERE/'SHA256SUMS.txt'
def digest(path):
    with open(path,'rb') as fh:
        return hashlib.file_digest(fh,'sha256').hexdigest()

def record():
    # Deliberately no replacement mode. One archive per edition.
    assert not OUT.exists(),OUT
    files=sorted(p for i in range(246,259) for p in (SRC/f'v{i}').rglob('*')
          if p.is_file() and p.suffix not in ['.tmp','.import','.uid'] and p.name not in ['desktop.ini','Thumbs.db'])
    data=''.join(digest(p)+'  '+p.relative_to(ROOT).as_posix()+'\n' for p in files)
    with OUT.open('x',encoding='utf8',newline='\n') as h:h.write(data)
def verify(path):
    size=0
    rows=path.read_text('utf8').splitlines()
    for row in rows:
        sha,name=row.split('  ',1)
        assert digest(ROOT/name)==sha,name
        size+=(ROOT/name).stat().st_size
    print(path,len(rows),'verified',size,'bytes')

def check(raw=False,names=None):
    import cv2 as cv
    import numpy as np
    read=lambda p:json.loads(p.read_text('utf8'))
    prompts=sorted((HERE/'prompts').rglob('*.json'))
    for page in prompts:
        q=read(page)
        im=cv.imread(str(ROOT/q['output']),cv.IMREAD_COLOR)
        assert im is not None and abs(im.shape[1]/im.shape[0]-16/9)<.01,page
        assert all((ROOT/p).is_file() for p in q['references']),page
    count=0
    size=0
    secs=0.
    shots=sorted((HERE/'shots').glob('*.json')) if not names else [HERE/'shots'/(n+'.json') for n in names]
    for spec in shots:
        info=read(spec)
        label=spec.stem
        base=SRC/info['version']
        assert 246<=int(info['version'][1:])<=258,label
        generated,start,end,mid=take.render.graph(info)
        assert generated==read(base/'raw'/f'{label}.api.json'),label
        for p in (start,end,*mid):assert p.is_file(),p
        log=(base/'raw'/f'{label}.log').read_text('utf8',errors='replace')
        secs+=float(re.search(r'Inference: ([\d.]+) s',log)[1])
        cache=Path(log.splitlines()[0].removeprefix('Job directory: '))/'output/push'
        if raw:
            assert cache.is_relative_to(ROOT/'.godot/fl2va')
            assert len(list(cache.glob('frames_*.png')))==info['frames']
        for path in [base/'raw'/f'{label}.mp4',base/'rgb'/f'{label}.mkv']:
            movie=cv.VideoCapture(str(path))
            try:
                assert movie.isOpened() and movie.get(5)==24,path
                assert movie.get(3)==1024 and movie.get(4)==576,path
                for n in range(info['frames']):
                    ok,im=movie.read()
                    assert ok,(path,n)
                    if raw and path.suffix=='.mkv':
                        file=cache/f'frames_{n+1:05d}_.png'
                        assert np.array_equal(im,cv.imread(str(file),cv.IMREAD_COLOR)),(label,n)
                        size+=file.stat().st_size
                assert not movie.read()[0],path
            finally:movie.release()
        count+=info['frames']
        print(label,'OK',flush=True)
    print(len(prompts),'drawings,',len(shots),'jobs,',count,'pictures,',round(secs,2),'inference seconds,',size,'bytes PNG matched')
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('action',choices=['graphs','sources','record','verify','previous'])
    p.add_argument('stems',nargs='*')
    arg=p.parse_args()
    if arg.action=='record':record()
    if arg.action in ('record','verify'):verify(OUT)
    elif arg.action=='previous':verify(HERE.parent/'gesture'/OUT.name)
    else:check(arg.action=='sources',arg.stems)
