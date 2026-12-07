"""Package one minion preview. Comparisons need the previous reference frames."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from PIL import Image

mode = sys.argv[1]
assert mode in ('snap','wave','point','high')
snap = mode == 'snap'
version, count = {'snap':('v033',150),'wave':('v034',100),'point':('v035',100),'high':('v036',100)}[mode]
keys = [30,39,46,53,54,57,65,76] if snap else [30,36,40,43,46,50,55,62]
if mode in ('point','high'):
    keys=[30,35,39,43,46,51,58,65]
src = Path(f'.godot/{version}-{mode}')
out = Path(f'assets/character/rig/{version}/preview')
out.mkdir(parents=True, exist_ok=True)
ff = Path('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')

def frame(i, size, box=None):
    with Image.open(src / f'{i}.png') as im:
        assert im.size == (640, 816)
        return im.convert('RGB').resize(size, Image.Resampling.LANCZOS, box)

def gif(name, ids, size, delay, box=None):
    samples = sorted(set(list(ids)[::max(1, len(ids)//18)] + keys))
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
                    '-frames:v',str(count),'-c:v','libx264','-crf','15','-pix_fmt','yuv420p',
                    '-movflags','+faststart',out/(mode+'.mp4')],check=True,
                   input=b''.join((src/f'{i}.png').read_bytes() for i in range(count)))
    subprocess.run([ff,'-loglevel','error','-xerror','-i',out/(mode+'.mp4'),'-f','null','-'],check=True)
    box=(6,12,566,516)
    seq=Image.new('RGB',(1692,760),'#20272c')
    for j,i in enumerate(keys):
        seq.paste(frame(i,(420,378),box),(424*(j%4),382*(j//4)))
    seq.save(out/'sequence.png')
    gif(mode,range(count),(480,612),20)
    gif('slow',range(26,88 if snap else 69 if mode=='wave' else 72),(560,504),60,box)
if '--short-only' in sys.argv:
    sys.exit()
gif('battle-size',range(0,1200,2),(240,306),40)
if not snap:
    if mode=='high':
        left,ids,delay,name='v035-point',range(count),20,'height.gif'
    else:
        left,ids,delay,name='v033-snap',range(0,300,2),40,'pair.gif'
    pairs=[]
    for i in ids:
        pair=Image.new('RGB',(724,459),'#252c31')
        for x,folder in [(0,Path('.godot')/left),(364,src)]:
            with Image.open(folder/f'{i}.png') as im:
                pair.paste(im.convert('RGB').resize((360,459),Image.Resampling.LANCZOS),(x,0))
        pairs.append(pair.quantize(256))
    pairs[0].save(out/name,save_all=True,append_images=pairs[1:],duration=delay,loop=0,optimize=False)
# Update the shared catalog in serial after rendering.
catalog=Path('assets/catalog.json')
data=json.loads(catalog.read_text(encoding='utf8'))
label={'snap':'用户选定储君号令「响指召令」。','wave':'仆从执行「轻挥遣使」，仅作对照。',
       'point':'仆从执行「前指遣使」，保留作低位对照。',
       'high':'用户选定仆从执行「前指遣使」抬手版。'}[mode]
entry=dict(id='character.rig',version=version,status='approved' if mode in ('snap','high') else 'study',
           source=label+'仅离线预览，未接入游戏。',
           based_on=['character.battle@v016','character.rig@v021','character.orrery@v004','character.rig@v027']
                    + (['character.rig@v007'] if snap else ['character.rig@v035'] if mode=='high' else []),
           files=[dict(path=p.as_posix(),sha256=hashlib.sha256(p.read_bytes()).hexdigest())
                  for p in sorted(out.iterdir()) if p.suffix in ('.png','.gif','.mp4')])
for i,old in enumerate(data['assets']):
    if (old['id'],old['version'])==('character.rig',version):
        data['assets'][i]=entry
        break
else:
    data['assets'].append(entry)
catalog.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
