"""Package the independent floating death study. Effects are preview-only."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib, json, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

version='v042' if '--v042' in sys.argv else 'v027' if '--v027' in sys.argv else 'v026'
root=Path('assets/character/rig')/version
src=Path('.godot')/(version+'-death')
assert all((src/f'f{i}.png').is_file() for i in range(180)), 'Finish death-v026.mjs before packaging'
out=root/'preview'
parts=root/'parts'
parts.mkdir(exist_ok=True)
base=root/'export/regent-study'
with Image.open(base.with_suffix('.png')) as tex:
    for name,x,y,w,h in re.findall(r'^([\w-]+)\nbounds:(\d+),(\d+),(\d+),(\d+)',base.with_suffix('.atlas').read_text(),re.M):
        x,y,w,h=map(int,(x,y,w,h))
        tex.crop((x,y,x+w,y+h)).save(parts/(name+'.png'))
j=json.loads(base.with_suffix('.json').read_text())
assert all((parts/(a+'.png')).exists() for slot in j['skins'][0]['attachments'].values() for a in slot)
with ZipFile(root/f'Spine-{version}.zip','w',ZIP_DEFLATED) as z:
    for folder in [parts,root/'export']:
        for p in sorted(folder.iterdir()):
            if p.is_file() and p.suffix!='.import':
                z.write(p,p.relative_to(root))
with ZipFile(root/f'Spine-{version}.zip') as z:
    assert z.testzip() is None
ff=Path('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
if version=='v042':
    # Compare the original approved render against the alternate at the same frame.
    old=root.parent/'v027'
    assert j['animations']['death']==json.loads((old/'export/regent-study.json').read_text())['animations']['death']
    labels=Image.new('RGB',(1120,36),'#343d42')
    pen=ImageDraw.Draw(labels)
    font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',20)
    for x,label in [(280,'黑白装 · v027'),(840,'第二套 · v042')]:
        pen.text((x,18),label,fill='#eeeaf1',font=font,anchor='mm')
    labels.save(src/'labels.png')
    args=[ff,'-loglevel','error','-y','-filter_complex_threads','1']
    for frames in [src.with_name('v027-death'),src]:
        args+=['-framerate','30','-i',frames/'f%d.png']
    subprocess.run(args+['-i',src/'labels.png','-filter_complex',
        '[0:v][1:v]hstack,scale=1120:728:flags=lanczos,pad=1120:764:0:36[body];[body][2:v]overlay',
        '-frames:v','180','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out/'compare.mp4'],check=True)
    subprocess.run([ff,'-loglevel','error','-y','-i',out/'compare.mp4','-filter_complex',
        'fps=20,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer',
        '-loop','0',out/'compare.gif'],check=True)
    for folder in [src,src.with_name('v027-death')]:
        with Image.open(folder/'f179.png') as last:
            assert len(last.convert('RGB').getcolors())==1
    sys.exit(0)
subprocess.run([ff,'-loglevel','error','-y','-framerate','30','-i',src/'f%d.png','-frames:v','180',
                '-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out/'death.mp4'],check=True)
subprocess.run([ff,'-loglevel','error','-i',out/'death.mp4','-f','null','-'],check=True)

def frame(i,size):
    with Image.open(src/f'f{i}.png') as im:
        return im.convert('RGB').resize(size,Image.Resampling.LANCZOS)

key=[0,21,42,65,91,114,129,144]
sheet=Image.new('RGB',(1080,702))
for j,i in enumerate(key):
    sheet.paste(frame(i,(270,351)),(j%4*270,j//4*351))
sheet.save(out/'sequence.png')
if version=='v027':
    old=root.parent/'v026'
    assert json.loads((old/'export/regent-study.json').read_text())['animations']==json.loads(base.with_suffix('.json').read_text())['animations']
    comparison=Image.new('RGB',(808,1216),'#182126')
    for col,folder in enumerate([src.with_name('v026-death'),src]):
        for row,(i,box) in enumerate([(91,(250,265,450,465)),(0,(245,760,445,960)),(91,(225,640,425,840))]):
            with Image.open(folder/f'f{i}.png') as im:
                comparison.paste(im.crop(box).resize((400,400),Image.Resampling.LANCZOS),(408*col,408*row))
    comparison.save(out/'repairs.png')
for name,size in [('death',(500,650)),('battle-size',(320,416))]:
    w,h=size
    samples=key+[52,76,103,122,136,152]
    strip=Image.new('RGB',(w,h*len(samples)))
    for j,i in enumerate(samples):
        strip.paste(frame(i,size),(0,j*h))
    pal=strip.quantize(256)
    seq=[frame(i,size).quantize(palette=pal,dither=Image.Dither.NONE) for i in range(180)]
    dest=out/(name+'.gif')
    seq[0].save(dest,save_all=True,append_images=seq[1:],duration=[30,40,30]*60,loop=0,optimize=False)
    with Image.open(dest) as im:
        total=0
        for i in range(im.n_frames):
            im.seek(i)
            total+=im.info['duration']
        assert total==6000 and im.info['loop']==0
assert len(frame(179,(800,1040)).getcolors())==1
catalog=Path('assets/catalog.json')
data=json.loads(catalog.read_text(encoding='utf8'))
entry=dict(id='character.rig',version='v026',status='study',
           source='死亡方案 C 悬浮消散。基于 v023 单独修补遮挡并导出人物 death。八环解体和白色星屑仅在离线预览合成，未接入游戏。',
           based_on=['character.battle@v016','character.rig@v023','character.orrery@v004'],
           files=[dict(path=p.as_posix(),sha256=hashlib.sha256(p.read_bytes()).hexdigest())
                  for p in sorted(root.rglob('*')) if p.is_file() and p.suffix!='.import'])
if version=='v027':
    entry.update(version=version,status='approved',source='用户选定新版死亡方案 C「悬浮消散」。修补右小腿、裙摆和右臂展开处的拆件。沿用 v026 动作，星象仪与白色星屑仅离线合成，未接入游戏。')
    entry['based_on'].append('character.rig@v026')
data['assets']=[a for a in data['assets'] if (a['id'],a['version'])!=('character.rig',version)]+[entry]
catalog.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
