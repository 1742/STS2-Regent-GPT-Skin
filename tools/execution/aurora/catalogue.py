"""Lord V. Read-only source audit and append-once file manifest. No cleanup here."""
import argparse,hashlib,json,re
from pathlib import Path
from animate import HERE,take

ROOT=HERE.parents[2]
MEDIA=take.MEDIA
FILE=HERE/'SHA256SUMS.txt'
TMP=ROOT/'.godot/lord/aurora'
def digest(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def load(path):
    return json.loads(path.read_text('utf8'))
def verify(path):
    total=0
    lines=path.read_text('utf8').splitlines()
    for line in lines:
        d,p=line.split('  ',1)
        if digest(ROOT/p)!=d:raise ValueError(p)
        total+=(ROOT/p).stat().st_size
    print(path,len(lines),'entries verified',total,'bytes')
def record(top):
    # Local media is ignored. Hash both the assets produced here and the
    # dependencies on the previous production, not just the screening copies.
    paths=set()
    from anchors import traced
    refs=traced()
    for e in refs:paths.add(ROOT/e['reel'])
    for v in range(259,top+1):
        paths.update(p for p in (MEDIA/f'v{v}').rglob('*')
            if p.is_file() and p.suffix not in ['.tmp','.uid','.import'] and p.name not in ('desktop.ini','Thumbs.db'))
    for e in (HERE/'prompts').glob('v*/*.json'):
        paths.update(ROOT/p for p in load(e)['references'] if not p.startswith('.godot/'))
    for spec in (HERE/'shots').glob('*.json'):
        _,a,b,others=take.render.graph(load(spec))
        paths.update([a,b,*others])
    from splice import C,B,film
    for edit in (C,B):
        for shot,idx in edit['shots']:
            paths.add(film.footage(shot))
    for movie in ('rain','inside'):
        paths.update(MEDIA/'v258/edit'/(movie+end) for end in ('.json','.mp4'))
    entries=sorted((p.relative_to(ROOT).as_posix(),digest(p)) for p in paths)
    with FILE.open('x',encoding='utf8',newline='\n') as log:
        for name,d in entries:log.write(d+'  '+name+'\n')
    with (HERE/'sources.json').open('x',encoding='utf8',newline='\n') as h:
        h.write(json.dumps(refs,ensure_ascii=False,indent=1)+'\n')
    verify(FILE)

def check(cache=False,labels=None):
    import cv2 as cv,numpy as np
    count=0
    totals=[]
    prompts=list((HERE/'prompts').glob('v*/*.json'))
    for prompt in prompts:
        q=load(prompt)
        src=cv.imread(str(ROOT/q['output']),cv.IMREAD_COLOR)
        assert src is not None and abs(src.shape[1]/src.shape[0]-16/9)<.012,prompt
        assert all((ROOT/p).is_file() for p in q['references'] if not p.startswith('.godot/')),prompt
    shots=sorted((HERE/'shots').glob('*.json'))
    for spec in shots:
        label=spec.stem
        if labels and label not in labels:continue
        rec=load(spec)
        root=MEDIA/rec['version']
        assert int(rec['version'][1:])>=261 and root.parent==MEDIA
        graph,a,b,others=take.render.graph(rec)
        assert graph==load(root/'raw'/f'{label}.api.json'),label
        assert all(p.is_file() for p in (a,b,*others))
        log=(root/'raw'/f'{label}.log').read_text('utf8',errors='replace')
        clock=float(re.search(r'Inference: ([0-9.]+) s',log)[1])
        p=Path(log.splitlines()[0].removeprefix('Job directory: ')).resolve()
        n=rec['frames']
        size=0
        if cache:
            assert p.parent==(ROOT/'.godot/fl2va').resolve() and re.fullmatch('[a-f0-9-]{36}',p.name)
            for src,name in [(a,'start.png'),(b,'end.png')]+[(o,o.name) for o in others]:
                target=p/'input'/name
                assert np.array_equal(cv.imread(str(src),-1),cv.imread(str(target),-1)),target
            frames=p/'output/push'
            assert len(list(frames.glob('frames_*.png')))==n,p
        for video in [root/'raw'/f'{label}.mp4',root/'rgb'/f'{label}.mkv']:
            v=cv.VideoCapture(str(video))
            try:
                assert v.isOpened() and (v.get(3),v.get(4),v.get(5))==(1024,576,24),video
                for f in range(n):
                    ok,image=v.read()
                    assert ok,(video,f)
                    if cache and video.suffix=='.mkv':
                        frame=frames/f'frames_{f+1:05d}_.png'
                        assert np.array_equal(image,cv.imread(str(frame),cv.IMREAD_COLOR)),(video,f)
                        size+=frame.stat().st_size
                assert not v.read()[0],video
            finally:v.release()
        totals.append(dict(job=label,version=rec['version'],uuid=p.name,count=n,elapsed=clock,png_bytes=size))
        count+=n
        print(label,n,clock,'seconds; PNG bytes checked:',size,flush=True)
    if labels:assert set(labels)=={x['job'] for x in totals}
    assert len(totals)==len({x['uuid'] for x in totals})
    print(len(prompts),'cels;',len(totals),'jobs;',count,'frames;',round(sum(x['elapsed'] for x in totals),2),
          'inference seconds;',sum(x['png_bytes'] for x in totals),'bytes of images verified')
    if cache:
        TMP.mkdir(parents=True,exist_ok=True)
        (TMP/'matched.json').write_text(json.dumps(totals,indent=1),'utf8')
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('action',choices=['record','verify','previous','graphs','sources'])
    parser.add_argument('labels',nargs='*')
    parser.add_argument('--top',type=int,default=285)
    args=parser.parse_args()
    if args.action=='record':record(args.top)
    elif args.action=='verify':verify(FILE)
    elif args.action=='previous':verify(HERE.parent/'unsheathe'/FILE.name)
    else:check(args.action=='sources',args.labels)
