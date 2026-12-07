"""Package the offline two-handed skill study after both tune-v031.mjs renders."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from PIL import Image

src = Path('.godot/v031-tune')
out = Path('assets/character/rig/v031/preview')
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
                    '-movflags','+faststart',out/'tune.mp4'],check=True,
                   input=b''.join((src/f'{i}.png').read_bytes() for i in range(150)))
    subprocess.run([ff,'-loglevel','error','-xerror','-i',out/'tune.mp4','-f','null','-'],check=True)
    seq=Image.new('RGB',(1632,808),'#20272c')
    for j,i in enumerate([40,50,55,61,67,72,81,95]):
        seq.paste(frame(i,(404,400),(148,87,552,487)),(408*(j%4),404*(j//4)))
    seq.save(out/'sequence.png')
    gif('tune',range(150),(480,612),20)
    gif('slow',range(34,114),(480,480),60,(132,75,552,495))
if '--short-only' in sys.argv:
    sys.exit()
gif('battle-size',range(0,1200,2),(280,357),40)
catalog=Path('assets/catalog.json')
data=json.loads(catalog.read_text(encoding='utf8'))
entry=dict(id='character.rig',version='v031',status='approved',
           source='用户选定通用技能 v031 双手调星。沿用 v021 待机和 v004 星象仪，借用 v027 遮挡修补。仅离线预览，未接入游戏。',
           based_on=['character.battle@v016','character.rig@v021','character.orrery@v004','character.rig@v027'],
           files=[dict(path=p.as_posix(),sha256=hashlib.sha256(p.read_bytes()).hexdigest())
                  for p in sorted(out.iterdir()) if p.suffix in ('.png','.gif','.mp4')])
data['assets']=[a for a in data['assets'] if (a['id'],a['version'])!=('character.rig','v031')]+[entry]
catalog.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
