"""Recut Astra from the lossless takes in an empty workspace, then compare the deliverables."""
import argparse
import hashlib
import json
import re
import wave
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[3]
MEDIA = Path('assets/execution/astra/v015')
STUDIO = Path('tools/execution/astra')
NODE = Path('.godot/rig-analysis/node_modules')
FF = NODE / '@ffmpeg-installer/win32-x64/ffmpeg.exe'
RECIPE = Path('tools/inventory/astra.json')


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def stage(work):
    # Never stage edited movies, held frames, settlement artwork, audio or game exports.
    if work.resolve() != work or work.exists():
        raise ValueError(f'Choose a new workspace under build/: {work}')
    work.mkdir(parents=True)
    files = [RECIPE, Path('tools/game/execution.mjs'), Path('tools/rig/raster.mjs'),
             Path('tools/vfx/orrery-orb.mjs')]
    for part in [NODE, STUDIO, Path('assets/character/astra/rig/v041/idle/export'),
                 MEDIA/'scene', MEDIA/'entry', MEDIA/'film/rgb', MEDIA/'film/clean',
                 MEDIA/'impact/art', *[p.relative_to(ROOT) for p in (ROOT/MEDIA/'film').glob('v*/keys')]]:
        files.extend(p.relative_to(ROOT) for p in (ROOT/part).rglob('*')
                     if p.is_file() and '__pycache__' not in p.parts)
    for rel in files:
        dest = work/rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT/rel, dest)
    (work/MEDIA/'audio').mkdir()


def run(work, *args):
    print(*args, flush=True)
    subprocess.run(args, cwd=work, check=True)


def rebuild(work):
    def node(script, *args):
        run(work, 'node', STUDIO/script, *args)

    shots = sorted(f.stem for f in (work/STUDIO/'eclipse/shots').glob('*.json'))
    if len(shots) != 9:
        raise ValueError('Expected nine actor takes')
    run(work, sys.executable, '-B', STUDIO/'eclipse/render.py', *shots,
        '--dry-run', '--dest', 'graphs')
    node('eclipse/prologue.mjs', MEDIA/'film/cut', '--hd')
    node('impact/render.mjs', 'v012', 'return', MEDIA/'impact/return')
    node('impact/render-inversion.mjs', 'v015', MEDIA/'impact')
    node('settlement/plates.mjs', '--hd')
    node('settlement/engrave.mjs')
    run(work, sys.executable, '-B', STUDIO/'settlement/echo/chime.py')
    run(work, 'node', 'tools/game/execution.mjs', '--hd')


def verify(work):
    reference = ROOT/MEDIA
    rebuilt = work/MEDIA
    files = {}
    for part in ('film/cut', 'impact/return', 'impact/direct', 'settlement', 'audio'):
        for path in (reference/part).rglob('*'):
            if path.is_file() and path.name != 'rewards.png':
                files[path] = rebuilt/path.relative_to(reference)
    files[reference/'preview/acting.mp4'] = rebuilt/'film/cut/acting.mp4'
    files[reference/'preview/strike.mp4'] = rebuilt/'impact/direct/strike.mp4'
    for path in (reference/'film').glob('v*/raw/*.api.json'):
        files[path] = work/'graphs'/path.name
    mismatch = [str(p.relative_to(ROOT)) for p, q in files.items()
                if not q.is_file() or digest(p) != digest(q)]
    if mismatch:
        raise ValueError('Missing or changed outputs: ' + str(mismatch))
    print('Matching recut files:', len(files), flush=True)
    for rel, expected in [('film/cut/astra.mp4', 284), ('impact/return/astra.mp4', 291),
                          ('impact/direct/astra.mp4', 294), ('settlement/clean.mp4', 86)]:
        def frames(path):
            out = subprocess.check_output([work/FF, '-loglevel', 'error', '-xerror',
                    '-i', path, '-map', '0:v:0', '-vsync', '0', '-f', 'framemd5', '-'])
            return [s for s in out.splitlines() if s.startswith(b'0,')]
        sources = frames(reference/rel)
        if len(sources) != expected or sources != frames(rebuilt/rel):
            raise ValueError('Decoded frame mismatch: ' + rel)
        print(rel, len(sources), 'decoded frames match', flush=True)
    for rel in ('audio/sky.wav', 'audio/return.wav'):
        with wave.open(str(rebuilt/rel), 'rb') as wav:
            if wav.getframerate() != 48000 or wav.getnchannels() != 2:
                raise ValueError(rel)
            print(rel, wav.getnframes(), 'stereo samples match')
    stream = work/'.godot/game-build/execution-media/astra.bin'
    if digest(stream) != json.loads((ROOT/RECIPE).read_text('utf8'))['streamSHA256']:
        raise ValueError('astra.bin differs from the 0.2.67 release')
    print('astra.bin 353 entries verified', digest(stream))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('name', help='New isolated directory name under build/')
    parser.add_argument('--verify-only', action='store_true', help='Recheck an existing recut')
    args = parser.parse_args()
    if not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9_-]*', args.name):
        parser.error('Use a simple name')
    work = ROOT/'build'/args.name
    if not args.verify_only:
        stage(work)
        rebuild(work)
    verify(work)
