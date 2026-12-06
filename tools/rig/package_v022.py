"""Package the offline v022 Spine study and previews after hurt-v022.mjs."""
import hashlib
import sys
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from PIL import Image

version = 'v023' if '--v023' in sys.argv else 'v022'
root = Path('assets/character/rig') / version
out = root / 'preview'
tmp = Path('.godot') / (version+'-hurt')
out.mkdir(parents=True, exist_ok=True)

def frame(i, prefix=''):
    with Image.open(tmp / f'{prefix}{i}.png') as im:
        return im.convert('RGB')

def pair(i):
    canvas = Image.new('RGB', (720, 490))
    with Image.open(Path('.godot/v022-hurt') / f'{i}.png') as old:
        for j, im in enumerate((old.convert('RGB'), frame(i))):
            canvas.paste(im.resize((360,490), Image.Resampling.LANCZOS), (360*j,0))
    return canvas

def gif(name, indices, delay, prefix=''):
    get = pair if name == 'compare' else lambda i: frame(i, prefix)
    # A shared palette prevents flat colors flickering across frames.
    samples = [get(i) for i in indices[::max(1, len(indices)//12)]]
    w, h = samples[0].size
    strip = Image.new('RGB', (w, h*len(samples)))
    for j, im in enumerate(samples):
        strip.paste(im, (0, j*h))
    palette = strip.quantize(256)
    frames = [get(i).quantize(palette=palette, dither=Image.Dither.NONE)
              for i in indices]
    path = out / (name + '.gif')
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=delay,
                   loop=0, optimize=False)
    with Image.open(path) as gif:
        assert gif.info['loop'] == 0
        total = 0
        for i in range(gif.n_frames):
            gif.seek(i)
            total += gif.info['duration']
        assert total == len(indices)*delay
        print(path, gif.n_frames, total)

gif('hurt', range(150), 20)
gif('slow', range(37, 90), 80)
sheet = Image.new('RGB', (4*300, 408))
for j, i in enumerate([50, 55, 61, 72]):
    sheet.paste(frame(i).resize((300, 408), Image.Resampling.LANCZOS), (300*j, 0))
sheet.save(out / 'sequence.png')
gif('battle-size', range(600), 40, 'small-')

if version == 'v023':
    gif('compare', range(37, 90), 80)
archive = root / f'Spine-{version}.zip'
with ZipFile(archive, 'w', ZIP_DEFLATED) as z:
    for folder in ('parts', 'export'):
        for p in sorted((root / folder).iterdir()):
            if p.is_file() and p.suffix != '.import':
                z.write(p, p.relative_to(root))
with ZipFile(archive) as z:
    assert z.testzip() is None
catalog = Path('assets/catalog.json')
data = json.loads(catalog.read_text(encoding='utf8'))
entry = dict(id='character.rig', version=version, status='study',
             source='受击方案 A，破盾共用。v021 待机叠加 0.44 秒 hurt，v004 星象仪仅在预览合成。未接入游戏。',
             based_on=['character.battle@v016', 'character.rig@v021', 'character.orrery@v004'],
             files=[dict(path=p.as_posix(), sha256=hashlib.sha256(p.read_bytes()).hexdigest())
                    for p in sorted(root.rglob('*')) if p.is_file() and p.suffix != '.import'])
if version == 'v023':
    entry['status'] = 'approved'
    entry['source'] = '用户选定新版受击，破盾共用。加大尾摆，尾尖延迟回摆。其余沿用 v022，星象仪仅在预览合成。未接入游戏。'
    entry['based_on'].append('character.rig@v022')
data['assets'] = [a for a in data['assets'] if (a['id'], a['version']) !=
                  (entry['id'], entry['version'])] + [entry]
catalog.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf8')
