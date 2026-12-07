"""Package the offline palm guard study after both guard-v029.mjs renders."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from PIL import Image

refined = '--v030' in sys.argv
version = 'v030' if refined else 'v029'
src = Path('.godot') / (version+'-guard')
out = Path('assets/character/rig') / version / 'preview'
out.mkdir(parents=True, exist_ok=True)
ff = Path('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')

def frame(i, size, box=None):
    if box == 'compare':
        pair = Image.new('RGB', size, '#20272c')
        w = (size[0]-4)//2
        for j,folder in enumerate((src.with_name('v029-guard'),src)):
            with Image.open(folder/f'{i}.png') as im:
                crop = im.convert('RGB').resize((w,size[1]),Image.Resampling.LANCZOS,(385,172,565,322))
                pair.paste(crop,(j*(w+4),0))
        return pair
    with Image.open(src / f'{i}.png') as im:
        assert im.size == (736, 816)
        return im.convert('RGB').resize(size, Image.Resampling.LANCZOS, box)

def gif(name, ids, size, delay, box=None):
    samples = sorted(set(list(ids)[::max(1, len(ids)//18)] + [54, 58, 62, 78, 86]))
    strip = Image.new('RGB', (size[0], size[1]*len(samples)))
    for j,i in enumerate(samples):
        strip.paste(frame(i,size,box), (0,j*size[1]))
    pal = strip.quantize(256)
    frames = [frame(i,size,box).quantize(palette=pal,dither=Image.Dither.NONE) for i in ids]
    path = out / (name+'.gif')
    frames[0].save(path, save_all=True, append_images=frames[1:], loop=0,
                   duration=delay, optimize=False)
    with Image.open(path) as im:
        assert im.info['loop']==0
        duration=0
        for i in range(im.n_frames):
            im.seek(i)
            im.load()
            duration+=im.info['duration']
        assert duration==len(ids)*delay
        print(name,im.n_frames,duration)

if '--cycle-only' not in sys.argv:
    subprocess.run([ff,'-loglevel','error','-y','-f','image2pipe','-framerate','50','-i','pipe:0',
                    '-frames:v','150','-c:v','libx264','-crf','15','-pix_fmt','yuv420p',
                    '-movflags','+faststart',out/'guard.mp4'],check=True,
                   input=b''.join((src/f'{i}.png').read_bytes() for i in range(150)))
    subprocess.run([ff,'-loglevel','error','-xerror','-i',out/'guard.mp4','-f','null','-'],check=True)
    seq=Image.new('RGB',(1760,744),'#20272c')
    for j,i in enumerate([40,48,52,56,62,79,86,98]):
        seq.paste(frame(i,(436,368),(224,48,660,416)),(440*(j%4),372*(j//4)))
    seq.save(out/'sequence.png')
    gif('guard',range(150),(552,612),20)
    gif('slow',range(34,114),(552,432),60,(160,32,666,428))
    if refined:
        pair=Image.new('RGB',(964,480),'#20272c')
        for j,folder in enumerate((src.with_name('v029-guard'),src)):
            with Image.open(folder/'detail.png') as im:
                pair.paste(im.crop((408*4,186*4,528*4,306*4)),(484*j,0))
        pair.save(out/'compare.png')
        gif('compare',range(38,101),(724,300),60,'compare')
if '--short-only' in sys.argv:
    sys.exit()
gif('battle-size',range(0,1200,2),(322,357),40)
catalog=Path('assets/catalog.json')
data=json.loads(catalog.read_text(encoding='utf8'))
entry=dict(id='character.rig',version=version,status='study' if refined else 'approved',
           source='用户选定主动防御 v029 翻掌立盾。基于 v021 托掌待机，八环依次对齐后恢复。仅离线预览，未接入游戏。',
           based_on=['character.battle@v016','character.rig@v021','character.orrery@v004'],
           files=[dict(path=p.as_posix(),sha256=hashlib.sha256(p.read_bytes()).hexdigest())
                  for p in sorted(out.iterdir()) if p.suffix in ('.png','.gif','.mp4')])
if refined:
    entry['source']='翻掌立盾手型修订，仅保留对照。用户选定 v029。'
    entry['based_on'].append('character.rig@v029')
data['assets']=[a for a in data['assets'] if (a['id'],a['version'])!=('character.rig',version)]+[entry]
catalog.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
