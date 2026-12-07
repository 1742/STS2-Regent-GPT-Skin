"""Encode the v024 offline study from the deterministic 30 fps render."""
from pathlib import Path
from PIL import Image
import hashlib, json, subprocess, sys

version = 'v025' if '--v025' in sys.argv else 'v024'
src = Path('.godot') / (version+'-death')
out = Path('assets/character/rig') / version / 'preview'
out.mkdir(parents=True, exist_ok=True)
ff = Path('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')

def frame(i, size):
    with Image.open(src / f'f{i}.png') as im:
        return im.convert('RGB').resize(size, Image.Resampling.LANCZOS)

def gif(name, size):
    w, h = size
    samples = [0,21,37,48,62,78,88,99,109,118,126,135,144,155]
    strip = Image.new('RGB', (w, len(samples)*h))
    for j,i in enumerate(samples):
        strip.paste(frame(i,size), (0,j*h))
    pal = strip.quantize(256)
    frames = [frame(i,size).quantize(palette=pal,dither=Image.Dither.NONE) for i in range(180)]
    # GIF stores centiseconds. Distribute 100 ms over three frames.
    dest = out / (name+'.gif')
    frames[0].save(dest,save_all=True,append_images=frames[1:],loop=0,
                   duration=[30,40,30]*60,optimize=False)
    with Image.open(dest) as im:
        total=0
        for i in range(im.n_frames):
            im.seek(i)
            total+=im.info['duration']
        assert total==6000 and im.info['loop']==0

subprocess.run([ff,'-loglevel','error','-y','-framerate','30','-i',src/'f%d.png',
                '-frames:v','180','-c:v','libx264','-crf','16','-pix_fmt','yuv420p',
                '-movflags','+faststart',out/'death.mp4'],check=True)
subprocess.run([ff,'-loglevel','error','-i',out/'death.mp4','-f','null','-'],check=True)
gif('death',(500,550))
gif('battle-size',(320,352))
sheet=Image.new('RGB',(1200,660))
for j,i in enumerate([0,21,47,77,90,110,124,138]):
    sheet.paste(frame(i,(300,330)),(j%4*300,j//4*330))
sheet.save(out/'sequence.png')
if version == 'v025':
    # Match timestamps, camera and scale. Replay through the final bowed pose.
    old = out.parents[1]/'v024/preview/death.mp4'
    subprocess.run([ff,'-loglevel','error','-y','-i',old,'-i',out/'death.mp4',
                    '-filter_complex',
                    '[0:v][1:v]hstack,trim=start_frame=18:end_frame=113,setpts=2*(PTS-STARTPTS),scale=800:440,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none',
                    '-loop','0',out/'compare.gif'],check=True)
    with Image.open(out/'compare.gif') as proof:
        assert proof.n_frames >= 90
catalog=Path('assets/catalog.json')
data=json.loads(catalog.read_text(encoding='utf8'))
entry=dict(id='character.rig',version='v024',status='study',
           source='死亡方案 D 跪地托星。基于 v023 骨骼离线补绘跪姿，合成八环解体与白色星屑。仅预览，无独立 Spine 包，未接入游戏。',
           based_on=['character.battle@v016','character.rig@v023','character.orrery@v004'],
           files=[dict(path=p.as_posix(),sha256=hashlib.sha256(p.read_bytes()).hexdigest())
                  for p in sorted(out.iterdir()) if p.is_file() and p.suffix in ('.mp4','.gif','.png')])
if version == 'v025':
    entry.update(version=version,source='死亡方案 D 收拢跪姿。保留原上身，连续屈膝和撑地，白色星屑消散。离线预览，未接入游戏。')
data['assets']=[a for a in data['assets'] if (a['id'],a['version'])!=('character.rig',version)]+[entry]
catalog.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
