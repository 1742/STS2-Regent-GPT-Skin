"""Keep the original big WebP inside each imported Godot 4.5 card texture."""
import io
import struct
import sys
from pathlib import Path

from PIL import Image
from workshop_fx import read_pack, write_pack


def compact(source, target, art):
    header, files = read_pack(source)
    ids = files['GPTRegentCards/ids.txt'].decode().splitlines()
    seen = set()
    for key, texture in files.items():
        if not key.startswith('.godot/imported/') or '.webp-' not in key:
            continue
        name = Path(key).name.split('.webp-')[0]
        if name not in ids or name in seen:
            raise ValueError(key)
        seen.add(name)
        big = (art / (name + '.big.webp')).read_bytes()
        small = (art / (name + '.small.webp')).read_bytes()
        if small != files['GPTRegentCards/small/' + name + '.bin']:
            raise ValueError('Small portrait mismatch: ' + name)
        # Exactly one WebP payload, no mipmaps. Retain dimensions, flags and remaps.
        if (texture[:4] != b'GST2' or texture[56:60] != b'RIFF' or texture[64:68] != b'WEBP'
                or struct.unpack_from('<I', texture, 52)[0] != len(texture)-56):
            raise ValueError('Unexpected CTEX format: ' + name)
        before = Image.open(io.BytesIO(texture[56:])).convert('RGBA')
        after = Image.open(io.BytesIO(big)).convert('RGBA')
        if before.size != after.size or before.tobytes() != after.tobytes():
            raise ValueError('Changed portrait: ' + name)
        files[key] = texture[:52] + struct.pack('<I', len(big)) + big
    if len(seen) != 95 or seen != set(ids):
        raise ValueError('Expected 95 card pairs')
    write_pack(target, header, files)


if __name__ == '__main__':
    compact(*map(Path, sys.argv[1:]))
