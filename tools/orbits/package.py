"""Create a local-only review archive. No original game files or test DLL."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED
from html.parser import HTMLParser
from hashlib import sha256
from urllib.parse import urlsplit
from review import dest
import json,shutil

home=Path("tools/orbits")
last=dest/'r21'
summary=dest.parent/'astra-orbits-review.zip'

class Links(HTMLParser):
    def __init__(self,path):
        super().__init__();self.path=path
        self.targets=set()
    def handle_starttag(self,tag,attrs):
        for k,s in attrs:
            if k not in ('src','href','poster'):continue
            u=urlsplit(s)
            assert not u.netloc and not u.scheme,s
            if u.path:self.targets.add((self.path.parent/u.path).resolve())

def digest(p):
    h=sha256()
    with p.open('rb') as f:
        while part:=f.read(1024*1024):h.update(part)
    return h.hexdigest()

def select():
    paths=[dest/'index.html']
    for r in range(1,21):
        folder=dest/f'r{r}'
        for name in ['keys.png','audition.mp4','block.mp4','sync.mp4','rush.mp4','overlap.mp4','sight.mp4','rush-76.mp4']:
            p=folder/name
            if p.is_file():paths.append(p)
    for p in last.rglob('*'):
        if p.is_file() and p.suffix in {'.mp4','.gif','.png','.jpg','.html','.json','.txt','.csv','.dll','.exe','.rgba'}:
            if p.suffix in ('.dll','.exe'):assert p.name in ['AstraStage.dll','AstraStage.exe'] and p.parent==last/'stage'
            paths.append(p)
    assert len(set(paths))==len(paths)
    resolved={p.resolve() for p in paths}
    for p in paths:
        assert p.resolve().is_relative_to(dest.resolve()) and not p.is_symlink()
        if p.suffix=='.html':
            a=Links(p);a.feed(p.read_text(encoding='utf-8'))
            assert not a.targets-resolved,a.targets-resolved
    return sorted(paths)

def generate():
    from decisions import render
    render()
    shutil.copyfile(home/'gallery.html',dest/'index.html')
    paths=select()
    # Rebuild inputs are fingerprinted only. The recipe remains in Git.
    source=[p for p in home.rglob('*') if p.is_file() and not set(p.parts)&{'bin','obj','__pycache__'}]
    inputs=list(Path('assets/character/astra/motions/attack/spine-v053-v055/export').glob('regent-study.*'))
    inputs=[p for p in inputs if p.suffix in {'.png','.json','.atlas'}]
    inputs.extend([Path('assets/character/astra/rig/v041/export/regent-study.json'),Path('backups/releases/0.2.67/GPTRegent-0.2.67.zip')])
    assert len(inputs)==5
    index=dict(base='5ab61b4',version=21,algorithm='SHA256',
       recipe={p.as_posix():digest(p) for p in sorted(source+inputs)},
       files={p.relative_to(dest).as_posix():digest(p) for p in paths})
    data=dest/'manifest.json'
    data.write_text(json.dumps(index,indent=2,ensure_ascii=False),encoding='utf-8')
    notes=dest/'阅读说明.txt'
    notes.write_text('Astra 普通打击 · 本机试映资料，不能安装为 Mod。\n请完整解压后打开 index.html。影片无声，原速录制采用固定 60 Hz。\n在 r21 下查看本轮全部影片和数据。r21/stage/AstraStage.exe 需要 Windows 与 .NET 10 桌面运行时。\n脚本和制作记录在原项目 tools/orbits。不要上传此试映包。\n',encoding='utf-8-sig')
    with ZipFile(summary,'w',allowZip64=True,compresslevel=5) as z:
        for p in [notes,data]+paths:
            kind=ZIP_STORED if p.suffix in {'.mp4','.png','.jpg','.gif'} else ZIP_DEFLATED
            z.write(p,p.relative_to(dest).as_posix(),compress_type=kind)
    with ZipFile(summary,'r') as z:
        assert z.testzip() is None
        assert len(z.namelist())==len(paths)+2
        embedded=json.loads(z.read('manifest.json'))
        assert embedded==index
        for k,v in index['files'].items():assert sha256(z.read(k)).hexdigest()==v,k
    sidecar=summary.with_suffix('.sha256')
    sidecar.write_text(f'{digest(summary)}  {summary.name}\n',encoding='ascii')
    print('Verified',len(paths),'files plus notes and manifest',summary,summary.stat().st_size)
    print(sidecar.read_text())

if __name__=='__main__':generate()
