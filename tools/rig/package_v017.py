"""Package the offline Spine render. Run after render-v017.mjs from repo root."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from PIL import Image, ImageDraw
import hashlib,json,sys
version="v018" if "--v018" in sys.argv else "v017"
battle="v014" if version=="v018" else "v013"
d=Path('assets/character/rig')/version
out=d/'preview'
frames=Path(f'.godot/{version}-frames')
def frame(i):
    with Image.open(frames/f'{i}.png') as im:
        return im.convert('RGB')
for name,size in [('idle',(420,612)),('battle-size',(210,306))]:
    pal=frame(0).quantize(256)
    seq=[frame(i).resize(size,Image.Resampling.LANCZOS).quantize(palette=pal,dither=Image.Dither.NONE) for i in range(192)]
    path=out/(name+'.gif')
    seq[0].save(path,save_all=True,append_images=seq[1:],duration=50,loop=0,optimize=False)
    with Image.open(path) as gif:
        assert gif.info['loop']==0
        total=0
        for i in range(gif.n_frames):
            gif.seek(i)
            total+=gif.info['duration']
        assert total==9600
if '--compare' in sys.argv:
    # Local reference only. Never include Claude in the Spine archive.
    pal=Image.open(frames/'pair-0.png').convert('RGB').quantize(256)
    seq=[Image.open(frames/f'pair-{i}.png').convert('RGB').quantize(palette=pal,dither=Image.Dither.NONE) for i in range(192)]
    dest=Path('references')/f'{version}-claude.gif'
    seq[0].save(dest,save_all=True,append_images=seq[1:],duration=50,loop=0,optimize=False)
sheet=Image.new('RGB',(4*260,4*144),'#343d42')
for col,i in enumerate([24,39,72,168]):
    im=frame(i)
    for row,(x,y) in enumerate([(337,166),(436,306),(270,405),(152,460)]):
        sheet.paste(im.crop((x-130,y-72,x+130,y+72)),(260*col,144*row))
sheet.save(out/'joints.png')
tiles=sorted((d/'parts').glob('*.png'))
sheet=Image.new('RGB',(900,800),'#46535c')
draw=ImageDraw.Draw(sheet)
for i,p in enumerate(tiles):
    im=Image.open(p).convert('RGBA')
    im.thumbnail((164,126))
    x,y=i%5*180,i//5*160
    sheet.paste(im,(x+90-im.width//2,y+64-im.height//2),im)
    draw.text((x+12,y+134),p.stem,fill='white')
sheet.save(out/'parts.png')
archive=d/f'Spine-{version}.zip'
with ZipFile(archive,'w',ZIP_DEFLATED) as z:
    for p in tiles+sorted((d/'export').glob('regent-study.*')):
        if p.suffix!='.import':z.write(p,p.relative_to(d))
with ZipFile(archive) as z:
    assert z.testzip() is None
catalog=Path('assets/catalog.json')
data=json.loads(catalog.read_text(encoding='utf8'))
if version=='v018':
    src=Path('assets/character/battle/v014/source/idle.png')
    art=dict(id='character.battle',version=battle,status='study',source='第一版手绘平涂试稿 cel-study-01，保留卷发和分层裙摆。',based_on=['character.battle@v013'],files=[dict(path=src.as_posix(),sha256=hashlib.sha256(src.read_bytes()).hexdigest())])
    data['assets']=[a for a in data['assets'] if (a['id'],a['version'])!=('character.battle',battle)]+[art]
entry=dict(id='character.rig',version=version,status='study',source='托掌待机 Spine 4.2 骨骼，补画待机遮挡，离线回放。',based_on=['character.battle@'+battle],files=[
    dict(path=p.as_posix(),sha256=hashlib.sha256(p.read_bytes()).hexdigest())
    for p in sorted(d.rglob('*')) if p.is_file() and p.suffix!='.import'])
data['assets']=[a for a in data['assets'] if (a['id'],a['version'])!=('character.rig',version)]+[entry]
catalog.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
