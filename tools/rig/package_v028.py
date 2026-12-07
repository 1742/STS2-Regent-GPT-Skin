"""Package the offline grip study after both crush-v028.mjs renders."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from PIL import Image

src = Path('.godot/v028-crush')
out = Path('assets/character/rig/v028/preview')
out.mkdir(parents=True, exist_ok=True)
ff = Path('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')

def frame(i, size, box=None):
    with Image.open(src / f'{i}.png') as im:
        assert im.size == (640, 816)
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
                    '-movflags','+faststart',out/'crush.mp4'],check=True,
                   input=b''.join((src/f'{i}.png').read_bytes() for i in range(150)))
    subprocess.run([ff,'-loglevel','error','-xerror','-i',out/'crush.mp4','-f','null','-'],check=True)
    seq=Image.new('RGB',(1440,744),'#20272c')
    for j,i in enumerate([40,52,56,58,63,70,81,92]):
        seq.paste(frame(i,(356,368),(224,48,580,416)),(360*(j%4),372*(j//4)))
    seq.save(out/'sequence.png')
    gif('crush',range(150),(480,612),20)
    gif('slow',range(34,114),(500,460),60,(184,32,584,400))
if '--short-only' in sys.argv:
    sys.exit()
gif('battle-size',range(0,1200,2),(280,357),40)
catalog=Path('assets/catalog.json')
data=json.loads(catalog.read_text(encoding='utf8'))
entry=dict(id='character.rig',version='v028',status='approved',
           source='用户选定通用攻击 v028 握掌碎星。叠加 v021 待机，手型和八环破碎、重构离线合成。未接入游戏。',
           based_on=['character.battle@v016','character.rig@v021','character.orrery@v004'],
           files=[dict(path=p.as_posix(),sha256=hashlib.sha256(p.read_bytes()).hexdigest())
                  for p in sorted(out.iterdir()) if p.suffix in ('.png','.gif','.mp4')])
data['assets']=[a for a in data['assets'] if (a['id'],a['version'])!=('character.rig','v028')]+[entry]
catalog.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
