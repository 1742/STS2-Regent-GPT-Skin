"""Validate a detached rebuild or report the exact footprint of an artwork retake."""
from cinema import SRC,ROOT,WORK,HERE,cv,np,video
from conform import digest
from pathlib import Path
from itertools import zip_longest
import argparse,json,hashlib,csv

def match(label,other):
    d=SRC/label
    proofs=d/'review'
    proofs.mkdir(exist_ok=True)
    entries={}
    for folder in ['exhibit','sound','swallow','edit','stream','print','comparison']:
        group=d/folder
        left={p.relative_to(d).as_posix():p for p in group.rglob('*') if p.is_file()}
        loc=other/d.relative_to(ROOT)
        right={p.relative_to(loc).as_posix():p for p in (loc/folder).rglob('*') if p.is_file()}
        if left.keys()!=right.keys() or not left:
            raise ValueError((folder,left.keys()^right.keys()))
        entries[folder]={'files':len(left),'bytes':0,'manifest':{}}
        for path,p in sorted(left.items()):
            h=digest(p)
            if h!=digest(right[path]):raise ValueError('Different files: '+path)
            entries[folder]['manifest'][path]=h
            entries[folder]['bytes']+=p.stat().st_size
        print('Identical',folder,len(left),flush=True)
    viewport={}
    for task in ['run','loop']:
        raw=WORK/'tests'/(task+label[1:])/'1920x1080.rgb'
        second=other/raw.relative_to(ROOT)
        h=digest(raw)
        if h!=digest(second):raise ValueError('Different viewport: '+task)
        viewport[task]={'sha256':h,'frames':raw.stat().st_size//(1920*1080*3)}
    data={'label':label,'files':sum(t['files'] for t in entries.values()),'sets':entries,'viewport':viewport}
    with (proofs/'rebuild.json').open('x',encoding='utf8') as f:
        json.dump(data,f,indent=2)
    print('All',data['files'],'files and',viewport,flush=True)

def retake(before,after):
    out=SRC/after/'review'
    out.mkdir(exist_ok=True)
    detail={}
    for stream in ['scene','actor','empty']:
        compare=[]
        movies=[video(WORK/x/(stream+'.mkv')) for x in (before,after)]
        for i,(a,b) in enumerate(zip_longest(*movies)):
            if a is None or b is None:raise ValueError('Different lengths')
            if np.array_equal(a,b):continue
            change=cv.absdiff(a,b).max(2)
            x,y,w,h=cv.boundingRect(change)
            compare.append({'cell':i,'region':[x,y,w,h],'pixels':int(np.count_nonzero(change)),
                'above_8':int(np.count_nonzero(change>8)),'maximum':int(change.max())})
        detail[stream]=compare
        print(stream,'of',i+1,[c['cell'] for c in compare],flush=True)
    with (out/('retake-'+before+'.json')).open('x',encoding='utf8') as f:json.dump(detail,f,indent=2)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('label')
    p.add_argument('--previous')
    p.add_argument('--tree',type=Path)
    a=p.parse_args()
    if a.previous:retake(a.previous,a.label)
    if a.tree:match(a.label,a.tree.resolve(strict=True))
