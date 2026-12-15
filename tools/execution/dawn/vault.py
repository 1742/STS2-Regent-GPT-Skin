"""Two private, portable ZIP64 archives. Keep source separate from playback.
Paths inside both archives are relative to the checkout. No third-party reels,
hidden state, model weights, binaries, caches or ComfyUI logs enter the source.
"""
from pathlib import Path
from zipfile import ZipFile, ZIP_STORED
import argparse, hashlib, json, re, shutil, sys
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
SRC=ROOT/'assets/character/execution/dawn'
SUMS='SHA256SUMS.txt'

def read(p):return json.loads(p.read_text('utf-8-sig'))

def sources(label):
    import take
    code={'.py','.ps1','.html','.md','.gd','.gdshader','.godot','.tscn','.glsl',
          '.mjs','.frag','.vert','.json','.txt','.csv','.cmd'}
    for p in HERE.rglob('*'):
        if p.is_file() and p.suffix in code and all(i not in p.parts for i in ['__pycache__','.godot']):yield p
    for n in ('eclipse/render.py','eclipse/plates.py','fl2va.py','fl2va-return-wide.api.json','rock-beetle.mjs'):
        yield HERE.parent/n
    yield ROOT/'docs/30-lord-daybreak.md'
    yield ROOT/'assets/.gdignore'
    yield ROOT/'assets/vfx/sovereign/orbit/v001/sprite-large.png'
    for ext in ('cmd','html'):yield ROOT/'design'/f'GPT-execution-dawn-{label}.{ext}'
    for p in (HERE/'prompts').rglob('*.json'):
        item=read(p)
        yield SRC/(item['name']+'.png')
        for ref in item['references']:yield ROOT/ref
    for p in (HERE/'shots').glob('*.json'):
        spec=read(p)
        graph,start,stop,guides=take.render.graph(spec)
        yield from (start,stop,*guides)
        folder=SRC/spec['version']
        api=folder/'raw'/(p.stem+'.api.json')
        if read(api)!=graph:raise ValueError('Graph differs from archived take: '+p.stem)
        yield api
        yield api.with_name(p.stem+'.mp4')
        yield folder/'rgb'/(p.stem+'.mkv')
        hd=folder/'clean'/(p.stem+'.mkv')
        if hd.exists():yield hd
    for key in ('card','guide','gate','plates','prints','art'):
        yield from SRC.glob('v[0-9][0-9][0-9]/'+key+'/*.png')
    yield SRC/'v017/press/subject.png'
    yield SRC.parent/'echo/v001/rewards.png'
    text=(HERE/'theater/stage.gd').read_text('utf-8')
    cards=re.findall(r'"key":"([a-z0-9_]+)"',text)
    if len(cards)!=5:raise ValueError('Card samples')
    for card in cards:yield ROOT/'assets/cards/game'/(card+'.big.webp')

def screens(label):
    page=ROOT/'design'/f'GPT-execution-dawn-{label}.html'
    yield page
    yield ROOT/'docs/30-lord-daybreak.md'
    yield HERE/'README.md'
    for path in re.findall(r"'(v[0-9]{3,5}/[\w\-/]+)'",page.read_text('utf-8')):
        yield SRC/(path+'.mp4')
    link=re.search(r'href="\.\./assets/character/execution/dawn/'+label+r'/(Lord-Daybreak-'+label+r'(?:-r\d+)?\.zip)"',page.read_text('utf-8'))
    if not link:raise ValueError("Missing preview download in "+str(page))
    yield SRC/label/link[1]
    for folder in ('gallery','print','edit','review'):
        for p in (SRC/label/folder).rglob('*'):
            if p.is_file() and p.suffix in ('.mp4','.wav','.png','.jpg','.txt','.csv','.json'):yield p

def export(label,path,kind):
    make=sources if kind=='source' else screens
    files=sorted(set(p.resolve(strict=True) for p in make(label)))
    paths=[p.relative_to(ROOT).as_posix() for p in files]
    if any(i.startswith(('references/','.godot/','.git/')) for i in paths):raise ValueError('Wrong root')
    print('Inputs',len(files),sum(p.stat().st_size for p in files),'bytes',flush=True)
    memo=(
        '碎星开天   /   Lord   ·   '+label+'\n\n'+
        ('制作底稿。请解到一个空目录。复剪步骤见 tools/execution/dawn/README.md。\n'
         '含原画、提示词、种子、工作流、无损原片、高清镜头和独立预览代码。\n'
         '已保存的 RGB 可以直接用于重剪。仅重新推理需要本地模型和 ComfyUI。\n'
         '本包没有导出的成片。历史链接指向完整工程，审片另取放映包。\n' if kind=='source' else
         '本地放映包。解压后打开 design/GPT-execution-dawn-'+label+'.html。\n'
         '含高反差闪切。原速成片在 assets/character/execution/dawn/'+label+'/print/film.mp4。\n'
         '如需交互，请再解压同级独立预览 ZIP 并打开 START.cmd。需要另备 Godot 4.5.1。\n'
         '随附完整制作记录，文中未入放映室的历史素材链接仅适用于原工程。\n')+
        '私人审阅使用，含项目设定与示例战场。未接入或安装游戏。\n'
        'SHA256SUMS.txt 按包内路径记录所有文件，不含该表本身。\n')
    with ZipFile(path,'x',compression=ZIP_STORED,allowZip64=True) as z:
        rows=[]
        for p,name in zip(files,paths):
            h=hashlib.sha256()
            with z.open(name,'w',force_zip64=p.stat().st_size>=2**31) as out,p.open('rb') as f:
                while b:=f.read(2**20):
                    out.write(b)
                    h.update(b)
            rows.append(h.hexdigest()+'  '+name+'\n')
        note=memo.replace('\n','\r\n').encode('utf-8-sig')
        z.writestr('START-HERE.txt',note)
        rows.append(hashlib.sha256(note).hexdigest()+'  START-HERE.txt\n')
        z.writestr(SUMS,''.join(rows))

def verify(path,dest=None):
    if dest:dest.mkdir(exist_ok=False,parents=True)
    with ZipFile(path) as z:
        expected={line[66:]:line[:64] for line in z.read(SUMS).decode('utf-8').splitlines()}
        members=z.namelist()
        if len(expected)+1!=len(members) or set(members)!={SUMS,*expected}:raise ValueError('Invalid directory')
        for name in members:
            if not name or ':' in name or '\\' in name or name.startswith('/') or '..' in name.split('/'):
                raise ValueError('Invalid path')
            if dest:
                target=dest/name
                target.parent.mkdir(exist_ok=True,parents=True)
                if not target.resolve().is_relative_to(dest.resolve()):raise ValueError(name)
                with z.open(name) as f,target.open('xb') as out:shutil.copyfileobj(f,out,2**20)
            if name==SUMS:continue
            with ((dest/name).open('rb') if dest else z.open(name)) as f:
                actual=hashlib.file_digest(f,'sha256').hexdigest()
            if actual!=expected[name]:raise ValueError(name)
    print('Verified',len(expected),path,path.stat().st_size,'bytes',flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('kind',choices=('source','screen'))
    p.add_argument('label')
    p.add_argument('--output',type=Path)
    p.add_argument('--verify-only',action='store_true')
    p.add_argument('--extract',type=Path)
    a=p.parse_args()
    if not re.fullmatch('v[0-9]{3,5}',a.label):raise ValueError('Bad version')
    file=a.output or SRC/a.label/('Lord-'+a.kind+'-'+a.label+'.zip')
    if not a.verify_only:export(a.label,file,a.kind)
    verify(file,a.extract)
