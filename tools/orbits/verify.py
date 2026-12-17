"""Decode all R21 movies, compare slow motion with its source and audit test logs."""
import sys, json, csv
import cv2,numpy as np
from PIL import Image
from review import dest

out=dest/'r21'
ids=['68','69','70','72','75','76']
lead=['68','75','76']
expected={i:(1280,720,1418) for i in ['B',*ids]}
expected.update({f'rush-{i}':(1280,720,565) for i in ids})
expected.update({f'sustain-{i}':(1280,720,2199) for i in lead})
expected.update(dict(cut=(1600,900,2058),trio=(1560,674,371),duet=(1240,784,330),sight=(1398,618,607),quad=(1920,1080,1418),
                     sync=(2716,486,1347),sustain=(1164,486,2199),rush=(2328,486,565),
                     audition=(1836,448,438),overlap=(1836,448,393)))
slow_map={i+'-slow':(i,[(585,654),(727,783),(893,1050)]) for i in ['B',*ids]}
slow_map['slow']=('sync',[(172,250),(531,627),(678,750),(841,1015)])
slow_map['rush-slow']=('rush',[(83,129),(184,249),(388,505)])
selected={}
for i,(src,intervals) in slow_map.items():
    selected[src]=[n for a,b in intervals for n in range(a,b+1)]
    expected[i]=(*expected[src][:2],len(selected[src])*4)

def check_media():
    assert set(p.stem for p in out.glob('*.mp4'))==set(expected)
    thumbs={}
    table={}
    for key,(w,h,n) in expected.items():
        p=out/(key+'.mp4')
        c=cv2.VideoCapture(str(p))
        assert c.isOpened(),p
        assert tuple(round(c.get(i)) for i in (3,4,5,7))==(w,h,60,n),key
        test=set(selected.get(key,[]))
        if test:thumbs[key]=[]
        error=[]
        j=0
        while c.grab():
            if j in test or key in slow_map:
                ok,a=c.retrieve()
                assert ok
                b=cv2.resize(a,(180,80),interpolation=cv2.INTER_AREA)
                if j in test:thumbs[key].append(b)
                else:
                    compare=thumbs[slow_map[key][0]][j//4]
                    error.append(float(cv2.absdiff(b,compare).mean()))
            j+=1
        c.release()
        assert j==n,(key,j,n)
        table[key]=dict(width=w,height=h,frames=n,hz=60)
        if error:
            assert len(error)==n and max(error)<2,(key,max(error),int(np.argmax(error)))
            table[key]['maxThumbnailMAE']=round(max(error),4)
        print(key,j,table[key].get('maxThumbnailMAE',''),flush=True)
    for p in out.iterdir():
        if p.suffix not in ('.png','.jpg','.gif'):continue
        with Image.open(p) as im:
            if p.suffix=='.gif':
                assert im.n_frames>=110
                for i in range(im.n_frames):im.seek(i);im.load()
            else:im.load()
    return table

def check_runs():
    def rows(file):
        return json.loads((out/(file+'.json')).read_text(encoding='utf-8'))
    sets=[rows(f) for f in ['proof','rush','sustain']]
    total=miss=cancel=0
    assert [list(t) for t in sets]==[['B',*ids],ids,lead]
    for k,t in enumerate(sets):
        for i,r in t.items():
            phase=r['phases']
            assert sum(row[2] for row in phase)==r['frames']
            total+=len(r['contactsMs'])
            assert r['callbacksMs']==[150.0]*(1 if k==2 else 5)
            assert r['contactsMs']==[283.33]*(1 if k==2 else 5)
            note='\n'.join(r['checks'])
            cancel+=note.count('cancel passed')
            miss+=len(r['diagnostics']['beforeRoom'])
            if i!='B':
                assert 'same=False' not in note and note.count('same=True')==len(r['contactsMs'])
            if k==0:
                assert r['commit']==606
                assert all(check in note for check in ['early energy=23 hand=5 hp=47','held energy=23 hand=5 hp=47','interrupt energy=18 hand=5 hp=29'])
                if i!='B':
                    assert [s[2] for s in phase if s[1]=='aim']==[13,67,359,5,38,13,23,46]
                    assert [s[0] for s in phase if s[1]=='strike']==[606,742,920,953,996]
                    assert note.count('aim from fire at 0.33333')==2 and note.count('[orbit] sight ')==8
            if k==1:
                assert r['inputGapFrames']==[12,16,21] and r['acceptedToStartFrames']==[11,18,20]
                assert note.count('pending=0')==3
                assert note.count('[orbit] sight ')==10
            if k==2:
                assert r['surveyFrames']==[81,461,803,833,1133,1521]
                assert r['frames']==2199 and note.count('[orbit] sight ')==5
    assert total==68 and cancel==42
    raster=rows('audit/raster')
    for i in ids:
        summary=(out/'audit'/f'{i}-summary.txt').read_text()
        assert 'cases=459' in summary and 'residual=0.000' in summary
        for filename,n in [('rates',975),('joints',1600),('sight',607)]:
            with (out/'audit'/f'{i}-{filename}.csv').open(encoding='utf-8-sig') as f:
                data=list(csv.DictReader(f))
                assert len(data)==n
                if filename=='rates' and i in ['75','76']:assert min(float(x['minTailMarginPx']) for x in data)>0
                if filename=='sight' and i=='76':assert max(float(x['ringErrorPx']) for x in data[65:534])<.01
        assert raster[i]['rasterFrames']==768 and min(raster[i]['marginLTRB'])>0
    return dict(runs=16,contacts=total,cancellations=cancel,preRoomTaskWarnings=miss,offlineCases=6*(459+975))

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Run without -O')
    summary=check_runs()
    print(summary,flush=True)
    if '--runs-only' not in sys.argv:
        summary['movies']=check_media()
        (out/'verified.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf8')
        print('Media and exercise checks passed')
