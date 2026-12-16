"""Local archive. Assets stay in their original directories outside of Git."""
from desk import *
import hashlib
FILE=Path(__file__).with_name('SHA256SUMS.txt')
REPO=FILE.resolve().parents[3]
def collect():
    total=0;records=[]
    for version in ['v286','v287']:
        paths=sorted(p for p in (SRC/version).rglob('*') if p.suffix in ('.png','.jpg','.mp4','.mkv','.json'))
        for p in paths:
            with p.open('rb')as f:d=hashlib.file_digest(f,'sha256').hexdigest()
            if p.suffix=='.mp4':
                with Frames(p)as f:
                    n={'reach':37,'waist':49,'hand':28,'tail':49}.get(p.stem,129)
                    rate=12 if p.parent.name=='half' else 24
                    assert f.length==n and f.cap.get(5)==rate,p
                    assert f[0].shape==f[n-1].shape,p
            records.append(d+'  '+p.relative_to(REPO).as_posix())
        size=sum(p.stat().st_size for p in paths)
        print(version,len(paths),size)
        total+=size
    print(len(records),'files',total,'bytes')
    return '\n'.join(records)+'\n'
if __name__=='__main__':
    s=collect()
    if sys.argv[1:]==['record']:
        with FILE.open('x',encoding='utf8',newline='\n')as log:log.write(s)
    assert FILE.read_text('utf8')==s
    print('File inventory and edit lengths verified.')
