"""Package the alternate casting sequence and compare the 50 fps renders in sync."""
from pathlib import Path
import subprocess
import sys
from zipfile import ZipFile
from PIL import Image, ImageDraw, ImageFont

variants = {
    'v043': ('v028', 'attack', 'crush', 640, 816, 69),
    'v044': ('v029', 'guard', 'guard', 736, 816, 64),
    'v045': ('v031', 'skill', 'tune', 640, 816, 69),
    'v046': ('v032', 'power', 'awaken', 1280, 960, 99),
    'v047': ('v033', 'command', 'snap', 640, 816, 57),
    'v048': ('v036', 'dispatch', 'high', 640, 816, 40),
    'v049': ('v039', 'sweep', 'sweep', 640, 816, 45),
}
version = sys.argv[1].removeprefix('--') if len(sys.argv) > 1 else 'v043'
original, action, clip, width, height, count = variants[version]
power = action == 'power'
panel = width // 2 if power else width * 3 // 4
picture_height = height * panel // width
root = Path('assets/character/rig') / version
preview = root / 'preview'
preview.mkdir(parents=True, exist_ok=True)
cache = Path('.godot')
source = cache / f'{version}-{clip}'
ff = cache / 'rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'

with ZipFile(root / f'{action}-{version}.zip', 'w') as archive:
    for layer in (['power', 'powerBody'] if power else [action]):
        first = 28 if action == 'sweep' else 30 if action in ('command','dispatch') else 40
        for i in range(first, first + count):
            file = cache / f'{version}-{layer}-alpha' / f'{i}.png'
            with Image.open(file) as im:
                assert im.size == (width, height) and im.mode == 'RGBA'
                l, t, r, b = im.getchannel('A').getbbox()
                assert 0 < l < r < im.width and 0 < t < b < im.height, i
            archive.write(file, f'{layer}/{file.name}' if power else file.name)

labels = Image.new('RGB', (panel*2, 36), '#343d42')
draw = ImageDraw.Draw(labels)
font = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 20)
for x, text in [(panel//2, f'黑白装 · {original}'), (panel*3//2, f'第二套 · {version}')]:
    draw.text((x, 18), text, fill='#f0edf2', font=font, anchor='mm')
labels.save(source / 'labels.png')

def encode(args):
    subprocess.run([ff, '-loglevel', 'error', '-y', *args], check=True)

encode(['-i', root.parent / original / 'preview' / f'{clip}.mp4', '-framerate', '50',
        '-i', source / '%d.png', '-i', source / 'labels.png', '-filter_complex',
        f'[0:v][1:v]hstack,scale={panel*2}:{picture_height}:flags=lanczos,pad={panel*2}:{picture_height+36}:0:36[p];[p][2:v]overlay',
        '-frames:v', '200' if power else '100' if action in ('dispatch','sweep') else '150', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart', preview / 'compare.mp4'])
encode(['-i', preview / 'compare.mp4', '-filter_complex',
        'fps=25,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer',
        '-loop', '0', preview / 'compare.gif'])
crop = 430 if action == 'sweep' else 380 if action == 'guard' else 300
left = 8 if action == 'sweep' else 90 if action == 'command' else 138
crop_height = 338 if action == 'sweep' else 276
region = f'{panel}:370:0:36' if power else f'{crop}:{crop_height}:{left}:60'
rx = panel if power else panel + left
right = f'{panel}:370:{rx}:36' if power else f'{crop}:{crop_height}:{rx}:60'
encode(['-ss', '0.48' if action in ('command','dispatch','sweep') else '0.68', '-t', '2.18' if power else '1.60', '-i', preview / 'compare.mp4', '-filter_complex',
        f'split[l][r];[l]crop={region}[a];[r]crop={right}[b];'
        '[a][b]hstack,setpts=3*PTS,fps=25,split[c][d];[c]palettegen[p];[d][p]paletteuse=dither=bayer',
        '-loop', '0', preview / 'slow.gif'])
