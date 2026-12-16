"""Audit the immutable round-six follow-up. Run from the repository root."""
from pathlib import Path
import sys,json,io
from contextlib import redirect_stdout
from animate import HERE,take
take.HERE=take.render.HERE=take.plates.HERE=HERE
sys.path.insert(0,str(HERE.parent/'aurora'))
import catalogue
ROOT=HERE.parents[2]
SRC=take.MEDIA
assert ROOT==catalogue.ROOT and HERE==catalogue.HERE
catalogue.TMP=ROOT/'.godot/lord/contour'
FILE=HERE/'SHA256SUMS.txt'
def load(p):
    return json.loads(p.read_text('utf8'))
def references():
    refs=set()
    cels=sorted((HERE/'prompts').glob('*.json'))
    assert len(cels)==12
    for p in cels:
        q=load(p)
        assert q['prompt'] and Path(q['output']).stem==p.stem
        refs.update(ROOT/e for e in [q['output'],*q['images']])
    jobs={q['job']:q for q in load(HERE/'jobs.json')}
    assert set(jobs)=={p.stem for p in (HERE/'shots').glob('*.json')}
    for p in (HERE/'shots').glob('*.json'):
        spec=load(p)
        job=jobs[p.stem]
        assert (job['version'],job['count'])==(spec['version'],spec['frames'])
        log=(SRC/f'v288/raw/{p.stem}.log').read_text('utf8',errors='replace')
        assert log.splitlines()[0].endswith(job['uuid'])
        graph,a,b,others=take.render.graph(spec)
        assert graph==load(SRC/f'v288/raw/{p.stem}.api.json'),p
        refs.update([a,b,*others])
    assert all(p.is_file() for p in refs)
    return refs
def archive():
    paths=references()
    for n in (288,289,290,291):
        folder=SRC/f'v{n}'
        if n==290:folder=folder/'edit'
        files=[p for p in folder.rglob('*') if p.suffix in ('.log','.png','.jpg','.mp4','.mkv','.json')]
        print(n,len(files),sum(p.stat().st_size for p in files),'bytes')
        paths.update(files)
    return '\n'.join(catalogue.digest(p)+'  '+p.relative_to(ROOT).as_posix() for p in sorted(paths))+'\n'
def lengths():
    import cv2
    folders=['v288/proof','v289/proof','v290/edit','v291/edit','v291/half','v291/compare']
    count=0
    for folder in folders:
        for p in (SRC/folder).glob('*.mp4'):
            cap=cv2.VideoCapture(str(p))
            n={'hand':29,'tail':49,'bend':49,'shoulder':40,'right':40}.get(p.stem,129)
            assert cap.isOpened() and cap.get(5)==(12 if p.parent.name=='half' else 24),p
            try:
                for i in range(n):
                    ok,a=cap.read()
                    assert ok and a.shape[1]==1920,(p,i)
                    count+=1
                assert not cap.read()[0],p
            finally:cap.release()
    print(count,'screening frames decoded')
if __name__=='__main__':
    if sys.argv[1:] in (['sources'],['graphs']):
        original=sys.argv[1]=='sources'
        print('12 drawing prompts. Unique source and output files:',len(references()))
        # The older renderer expects a different prompts layout. We validate
        # our own keys in references() and reuse only its video / PNG checks.
        with redirect_stdout(io.StringIO()):
            catalogue.check(cache=original)
        jobs=load(HERE/'jobs.json')
        if original:assert jobs==load(catalogue.TMP/'matched.json')
        print(len(jobs),'jobs,',sum(j['count'] for j in jobs),'frames in both raw and lossless streams.')
        if original:print('Cache PNG bytes verified:',sum(j['png_bytes'] for j in jobs))
    else:
        s=archive()
        lengths()
        if sys.argv[1:]==['record']:
            with FILE.open('x',encoding='utf8',newline='\n')as f:f.write(s)
        assert FILE.read_text('utf8')==s,'Inventory mismatch'
        print(len(s.splitlines()),'paths match')
