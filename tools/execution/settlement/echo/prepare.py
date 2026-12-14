"""Rebuild the offline lead and reward plate only. Keep this out of the mod."""
from pathlib import Path
import subprocess
from shutil import copyfile
a=Path('assets/character/execution/echo/v001')
reward=Path('.godot/game-build/run-20261214-201934/rewards.png')
assert reward.is_file() or (a/'rewards.png').is_file()
(a/'lead').mkdir(parents=True,exist_ok=True)
subprocess.run(['.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',
    '-n','-loglevel','error','-i','assets/character/execution/impact/v015/direct/astra.mp4',
    '-frames:v','208','-vf','scale=1280:720:flags=lanczos','-q:v','2','-start_number','0',
    a/'lead/%03d.jpg'],check=True)
if not (a/'rewards.png').exists():
    copyfile(reward,a/'rewards.png')
