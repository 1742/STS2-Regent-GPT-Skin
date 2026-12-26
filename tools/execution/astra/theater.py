"""Mux the existing F000-aligned main mix for the theater only."""
from pathlib import Path
import subprocess
from imageio_ffmpeg import get_ffmpeg_exe

root = Path(__file__).resolve().parents[3]
source = root / 'assets/execution/astra/v015'
output = root / 'design/execution/astra/direct.mp4'
output.parent.mkdir(exist_ok=True, parents=True)
subprocess.run([get_ffmpeg_exe(), '-v', 'error', '-y',
                '-i', source/'impact/direct/astra.mp4', '-i', source/'audio/sky.wav',
                '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac',
                '-b:a', '256k', '-af', 'apad=whole_len=588000', '-movflags', '+faststart',
                output], check=True)
