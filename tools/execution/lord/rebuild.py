"""Re-cut Lord from the selected plates and stems, then export the in-game layers."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys

import av

from workspace import HERE, ROOT, stage

DAWN = Path('assets/character/execution/dawn')
MEDIA = Path('.godot/game-build/execution-media')
STEPS = (303, 306, 309, 310, 312, 323, 329, 330, 331, 333)
BASELINE = json.loads((HERE / 'baseline.json').read_text('utf8'))


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def verify_film(path, baseline):
    with av.open(str(path)) as film:
        audio = hashlib.sha256()
        if film.streams.audio[0].rate != 48000:
            raise ValueError(f'{path}: audio sample rate')
        for packet in film.demux(audio=0):
            audio.update(bytes(packet))
        if audio.hexdigest() != baseline['aac']:
            raise ValueError(f'{path}: AAC content differs')
    with av.open(str(path)) as film:
        stream = film.streams.video[0]
        if (stream.width, stream.height, stream.average_rate) != (1920, 1080, 24):
            raise ValueError(f'{path}: video format')
        stream.thread_type = 'AUTO'
        hashes = []
        for n, frame in enumerate(film.decode(stream)):
            if abs(frame.time - n / 24) > 0.0001:
                raise ValueError(f'{path}: timestamp at F{n:03}')
            h = hashlib.sha256(frame.to_ndarray()).hexdigest()
            hashes.append(h)
            if 'frames' in baseline and (n >= len(baseline['frames']) or h != baseline['frames'][n]):
                raise ValueError(f'{path}: decoded frame F{n:03} differs')
        yuv = hashlib.sha256(''.join(hashes).encode('ascii')).hexdigest()
        if len(hashes) != baseline['count'] or yuv != baseline['yuv']:
            raise ValueError(f'{path}: decoded frames differ')
    return {'frames': len(hashes), 'yuv': yuv, 'aac': audio.hexdigest()}


def verify(project):
    report = {}
    for step in STEPS:
        key = f'v{step}'
        expected = BASELINE[key]
        folder = project / DAWN / key
        actual = report[key] = {}
        if 'count' in expected:
            actual.update(verify_film(folder / 'final/film.mp4', expected))
        actual['files'] = {name: digest(folder / name) for name in expected['files']}
        if actual['files'] != expected['files']:
            raise ValueError(f'{key}: file digests differ, got {actual["files"]}')
        print(key, 'verified', actual.get('frames', ''), flush=True)
    report['game'] = {name: digest(project / MEDIA / name) for name in BASELINE['game']}
    if report['game'] != BASELINE['game']:
        raise ValueError(f'Game media differ: {report["game"]}')
    return report


def render(project):
    stage(project, cut=True)
    # The legacy layout is a private copy. No previous film, cut or mix may be staged.
    for step in STEPS:
        key = f'v{step}'
        if (project / DAWN / key).exists():
            raise ValueError(f'Unexpected prior output in {key}')
    (project / '.lord-render').touch(exist_ok=False)
    cmd = [sys.executable, '-B', '-X', 'utf8']
    # The lake pass is transient. Only the finished white-column cut is exported.
    for step in (*STEPS[:-1], 'lake', STEPS[-1]):
        print('Rendering', step, flush=True)
        subprocess.run([*cmd, str(HERE / 'render_step.py'), str(step)], cwd=project, check=True)
    game = project / 'tools/game'
    game.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(HERE / 'engine/export.py', game / 'lord.py')
    subprocess.run([*cmd, 'tools/game/lord.py'], cwd=project, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('name', help='New directory name under build/')
    parser.add_argument('--check', action='store_true', help='Only verify an existing run')
    args = parser.parse_args()
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]*', args.name):
        parser.error('Use a simple name, without a path')
    target = ROOT / 'build' / args.name
    project = target / 'project'
    if project.resolve() != project:
        raise ValueError(project)
    if not args.check:
        target.mkdir(parents=True, exist_ok=False)
        (target.parent / '.gdignore').touch(exist_ok=True)
        render(project)
    report = verify(project)
    if not args.check:
        (target / 'verified.json').write_text(json.dumps(report, indent=2)+'\n', 'utf8')
    print('Verified Lord v333, 534 frames, 48 kHz audio and both game exports', target)


if __name__ == '__main__':
    main()
