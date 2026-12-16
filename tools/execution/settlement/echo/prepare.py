"""Prepare the small offline preview. Its 208 frames are not game inputs."""
from pathlib import Path
import subprocess
import tempfile

root = Path(__file__).resolve().parents[4]
media = root / 'assets/execution/astra/v015'
work = root / 'build/astra-echo'
work.mkdir(parents=True, exist_ok=True)
if work.resolve() != work or (work / 'lead').resolve() != work / 'lead':
    raise ValueError(work)
if not (media/'audio/rewards.png').is_file():
    raise FileNotFoundError('Missing reward plate')
with tempfile.TemporaryDirectory(dir=work) as tmp:
    subprocess.run([root / '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',
        '-n','-loglevel','error','-i',media/'impact/direct/astra.mp4',
        '-frames:v','208','-vf','scale=1280:720:flags=lanczos','-q:v','2','-start_number','0',
        Path(tmp)/'%03d.jpg'], check=True)
    (work/'lead').mkdir(exist_ok=True)
    for i in range(208):
        frame = f'{i:03}.jpg'
        (Path(tmp)/frame).replace(work/'lead'/frame)
print('Prepared 208 preview frames')
