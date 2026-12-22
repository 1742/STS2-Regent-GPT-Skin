"""Prepare the v334 Workshop media and script resources from a clean local release."""
from pathlib import Path
import argparse
import hashlib
import struct
import subprocess as sp
import tempfile
import sys

from theora import restore_repeats, ff, raw
from contacts import unpack, decode
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'tools/game'))
from workshop_fx import optimize_effects
LORD = ROOT / 'build/lord-v334-local'
ASTRA = ROOT / '.godot/game-build/execution-h264'
SCRIPTS = [
    'src/GPTRegent/Execution/player.gd', 'src/GPTRegent/Execution/marquee_panel.gd',
    'tools/execution/settlement/panel.gd', 'tools/execution/settlement/gaze.gd',
    'tools/execution/settlement/echo/departure.gd',
]


def with_scripts(source, target):
    # Godot 4.5 PCK v3. Keep all compressed resources and their offsets intact.
    data = bytearray(source.read_bytes())
    if data[:8] != b'GDPC\x03\0\0\0' or struct.unpack_from('<I', data, 20)[0] != 2:
        raise ValueError('Expected an unencrypted v3 PCK with relative offsets')
    base, index = struct.unpack_from('<QQ', data, 24)
    count, = struct.unpack_from('<I', data, index)
    entries = data[index+4:]
    del data[index:]
    for path in SCRIPTS:
        name = ('gpt_regent/execution/' + Path(path).name).encode()
        if name in entries:
            raise ValueError('Use a clean local PCK without Workshop scripts')
        name += bytes(-len(name) % 4)
        script = (ROOT / path).read_bytes()
        entries += struct.pack('<I', len(name)) + name
        entries += struct.pack('<QQ16sI', len(data)-base, len(script), hashlib.md5(script).digest(), 0)
        data += script
        data += bytes(-len(data) % 64)
    struct.pack_into('<Q', data, 32, len(data))
    data += struct.pack('<I', count + len(SCRIPTS)) + entries
    target.write_bytes(data)


LORD_CONTACTS = (168, 172, 175, 190, 193, 194, 195, 197, 199)


def compact_maps(dest, merge_astra=True, merge_lord=True):
    """Preserve every slot and every decoded PNG channel, including transparent UVs."""
    inserts = {'astra.start': {}, 'lord.start': {}}
    for name, folder, count in [('astra', ASTRA.parent / 'execution-contacts', 353),
                                ('lord', LORD, 436)]:
        chunks = unpack(folder / (name + '.bin'), count)
        for i, data in enumerate(chunks):
            if not data.startswith(b'\x89PNG'):
                continue
            image = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_UNCHANGED)
            ok, encoded = cv2.imencode('.png', image, [cv2.IMWRITE_PNG_COMPRESSION, 9])
            if not ok or not np.array_equal(image, cv2.imdecode(encoded, cv2.IMREAD_UNCHANGED)):
                raise ValueError((name, i))
            if encoded.size < len(data):
                chunks[i] = encoded.tobytes()
        frames = ()
        if name == 'astra' and merge_astra:
            frames = range(172, 205)
        elif name == 'lord' and merge_lord:
            frames = LORD_CONTACTS
        for f in frames:
            i = f if name == 'lord' else f + 27 + min(f - 159, 30)
            if not chunks[i].startswith(b'\xff\xd8'):
                raise ValueError((name, f, 'missing JPEG'))
            inserts[name + '.start'][f] = chunks[i]
            chunks[i] = b''
        target = dest / (name + '.bin')
        target.write_bytes(struct.pack(f'<{count}I', *map(len, chunks)) + b''.join(chunks))
        if unpack(target, count) != chunks:
            raise ValueError(target)
    return inserts


def encode(source, target, frames, inserts=()):
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        yuv = Path(temp) / 'frames.yuv'
        sp.run(ff + ['-i', str(source), '-an', '-vf',
                     'scale=in_color_matrix=bt709:out_color_matrix=bt601,format=yuv420p',
                     '-f', 'rawvideo', str(yuv)], check=True)
        if inserts:
            # Insert at final frame numbers, preserving intervening video frames.
            size = 1920 * 1620
            if yuv.stat().st_size != (frames - len(inserts)) * size or not 0 <= min(inserts) <= max(inserts) < frames:
                raise ValueError('Invalid contact timeline')
            with yuv.open('r+b') as stream:
                start = min(inserts) * size
                stream.seek(start)
                tail = memoryview(stream.read())
                stream.seek(start)
                for f in range(min(inserts), frames):
                    if f in inserts:
                        stream.write(cv2.cvtColor(decode(inserts[f]), cv2.COLOR_BGR2YUV_I420).tobytes())
                    else:
                        stream.write(tail[:size])
                        tail = tail[size:]
        if yuv.stat().st_size != frames * 1920 * 1620:
            raise ValueError(source)
        sp.run(ff + raw + ['-pix_fmt', 'yuv420p', '-i', str(yuv), '-an', '-c:v', 'libtheora',
                           '-q:v', '8', '-g', '48', '-pix_fmt', 'yuv420p', str(target)], check=True)
        # In the merged Lord Q8 stream the encoder holds F176 for F177.
        near = (177,) if source == LORD / 'lord.start.mp4' and inserts else ()
        restore_repeats(target, yuv, frames, near_repeats=near)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='A new directory under build/')
    parser.add_argument('--merge-astra', action=argparse.BooleanOptionalAction, default=True,
                        help='Include F172–204 in the Astra Q8 video (default)')
    parser.add_argument('--merge-lord', action=argparse.BooleanOptionalAction, default=True,
                        help='Include nine Lord contact frames in the Q8 video (default)')
    args = parser.parse_args()
    out = args.output.resolve()
    if ROOT / 'build' not in out.parents:
        parser.error('Use a new directory under build/')
    out.mkdir(parents=True)
    with_scripts(LORD / 'GPTRegent/GPTRegent.pck', out / 'GPTRegent.pck')
    optimize_effects(out / 'GPTRegent.pck')
    inserts = compact_maps(out, args.merge_astra, args.merge_lord)
    for name, folder, n in [('lord.start', LORD, 234), ('lord.loop', LORD, 96),
                            ('astra.start', ASTRA, 207), ('astra.loop', ASTRA, 54)]:
        extra = inserts.get(name, {})
        encode(folder / (name + '.mp4'), out / (name + '.ogv'), n + len(extra), extra)
