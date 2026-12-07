"""Package the offline outward sleeve gesture study after both sweep-v037.mjs renders."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from PIL import Image

straight = '--straight' in sys.argv
low = straight or '--low' in sys.argv
version = 'v039' if straight else 'v038' if low else 'v037'
src = Path(f'.godot/{version}-sweep')
out = Path(f'assets/character/rig/{version}/preview')
out.mkdir(parents=True, exist_ok=True)
ff = Path('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')

def frame(i, size, box=None):
    with Image.open(src / f'{i}.png') as im:
        assert im.size == (640, 816)
        return im.convert('RGB').resize(size, Image.Resampling.LANCZOS, box)

def gif(name, ids, size, delay, box=None):
    samples = sorted(set(list(ids)[::max(1, len(ids)//18)] + [36, 38, 40, 41, 42, 44, 46]))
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
                    '-frames:v','100','-c:v','libx264','-crf','15','-pix_fmt','yuv420p',
                    '-movflags','+faststart',out/'sweep.mp4'],check=True,
                   input=b''.join((src/f'{i}.png').read_bytes() for i in range(100)))
    subprocess.run([ff,'-loglevel','error','-xerror','-i',out/'sweep.mp4','-f','null','-'],check=True)
    seq=Image.new('RGB',(1692,760),'#20272c')
    for j,i in enumerate([30,36,39,41,43,45,52,64]):
        seq.paste(frame(i,(420,378),(0,12,560,516)),(424*(j%4),382*(j//4)))
    seq.save(out/'sequence.png')
    gif('sweep',range(100),(480,612),20)
    gif('slow',range(26,80),(560,504),60,(0,12,560,516))
    if low:
        pairs=[]
        previous='v038' if straight else 'v037'
        size=(448,404) if straight else (360,459)
        box=(0,12,560,517) if straight else None
        for i in range(100):
            pair=Image.new('RGB',(2*size[0]+4,size[1]),'#252c31')
            with Image.open(Path(f'.godot/{previous}-sweep')/f'{i}.png') as old:
                pair.paste(old.convert('RGB').resize(size,Image.Resampling.LANCZOS,box),(0,0))
            pair.paste(frame(i,size,box),(size[0]+4,0))
            pairs.append(pair.quantize(256))
        pairs[0].save(out/('hand.gif' if straight else 'height.gif'),save_all=True,append_images=pairs[1:],duration=20,loop=0,optimize=False)
if '--short-only' in sys.argv:
    sys.exit()
gif('battle-size',range(0,1200,2),(280,357),40)
catalog=Path('assets/catalog.json')
data=json.loads(catalog.read_text(encoding='utf8'))
entry=dict(id='character.rig',version=version,status='approved' if straight else 'study',
           source={'v037':'收臂拂袖原高度，保留作对照。','v038':'收臂拂袖低位版，保留作手型对照。',
                   'v039':'用户选定收臂拂袖直掌版。'}[version]+'仅离线预览，未接入游戏。',
           based_on=['character.battle@v016','character.rig@v021','character.orrery@v004','character.rig@v027']+(['character.rig@v038'] if straight else ['character.rig@v037'] if low else []),
           files=[dict(path=p.as_posix(),sha256=hashlib.sha256(p.read_bytes()).hexdigest())
                  for p in sorted(out.iterdir()) if p.suffix in ('.png','.gif','.mp4')])
data['assets']=[a for a in data['assets'] if (a['id'],a['version'])!=('character.rig',version)]+[entry]
catalog.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
