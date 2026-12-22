"""Repack Workshop BC7 banks losslessly and encode wing and guard sheets at Q90."""
from pathlib import Path
import cv2
import numpy as np
import hashlib
import json
import struct
import subprocess
import tempfile


SHEETS = ['guard_back', 'guard_front', 'wing-star', 'wing0', 'wing1', 'wing2', 'wing3']


def encode_sheet(png):
    if not png.startswith(b'\x89PNG\r\n\x1a\n'):
        raise ValueError('Use the original PNG sheet, not a previously encoded WebP')
    image = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_UNCHANGED)
    ok, result = cv2.imencode('.webp', image, [cv2.IMWRITE_WEBP_QUALITY, 90])
    if not ok:
        raise ValueError('WebP encoding failed')
    decoded = cv2.imdecode(result, cv2.IMREAD_UNCHANGED)
    if decoded.shape != image.shape or not np.array_equal(decoded[:, :, 3], image[:, :, 3]):
        raise ValueError('WebP size or alpha mismatch')
    return result.tobytes()


def read_pack(path):
    files = {}
    with path.open('rb') as f:
        header = f.read(40)
        if header[:8] != b'GDPC\x03\0\0\0' or struct.unpack_from('<I', header, 20)[0] != 2:
            raise ValueError('Expected relative, unencrypted Godot v3 PCK')
        base, index = struct.unpack_from('<QQ', header, 24)
        f.seek(0)
        header = bytearray(f.read(base))
        f.seek(index)
        count, = struct.unpack('<I', f.read(4))
        for _ in range(count):
            length, = struct.unpack('<I', f.read(4))
            key = f.read(length).rstrip(b'\0').decode()
            offset, size, digest, flags = struct.unpack('<QQ16sI', f.read(36))
            pos = f.tell()
            f.seek(base + offset)
            data = f.read(size)
            if flags or key in files or hashlib.md5(data).digest() != digest:
                raise ValueError(key)
            files[key] = data
            f.seek(pos)
    return header, files


def write_pack(target, header, files):
    index = bytearray(struct.pack('<I', len(files)))
    with target.open('wb') as stream:
        stream.write(header)
        for key, data in files.items():
            name = key.encode()
            name += bytes(-len(name) % 4)
            index += struct.pack('<I', len(name)) + name
            index += struct.pack('<QQ16sI', stream.tell()-len(header), len(data), hashlib.md5(data).digest(), 0)
            stream.write(data)
            stream.write(bytes(-stream.tell() % 64))
        pos = stream.tell()
        stream.write(index)
        stream.seek(32)
        stream.write(struct.pack('<Q', pos))
    if read_pack(target)[1] != files:
        raise ValueError('PCK did not round-trip')


def repack(source, target, work):
    header, files = read_pack(source)
    prefix = 'gpt_regent/'
    indexes = []
    for key, data in list(files.items()):
        if not key.startswith(prefix):
            continue
        name = key[len(prefix):]
        if name.endswith('.tsv') and b'gpt_regent/fx071/' in data:
            indexes.append(name)
        elif name.startswith('fx071/') and name.endswith('.zst'):
            del files[key]
        else:
            continue
        if work.resolve() not in (work/name).resolve().parents:
            raise ValueError(key)
        (work/name).parent.mkdir(parents=True, exist_ok=True)
        (work/name).write_bytes(data)
    if not indexes:
        raise ValueError('No effect indexes')
    (work/'indexes.json').write_text(json.dumps(indexes))
    out = work/'out'
    (out/'fx071').mkdir(parents=True)
    for name in indexes:
        (out/name).parent.mkdir(exist_ok=True, parents=True)
    subprocess.run(['node', str(Path(__file__).with_name('workshop-fx.cjs')), str(work)], check=True)
    for path in sorted(out.rglob('*')):
        if path.is_file():
            files[prefix + path.relative_to(out).as_posix()] = path.read_bytes()
    for name in SHEETS:
        key = prefix + name + '.sheet'
        files[key] = encode_sheet(files[key])
    write_pack(target, header, files)


def optimize_effects(pack):
    with tempfile.TemporaryDirectory(dir=pack.parent) as temp:
        repack(pack, pack, Path(temp))
        (pack.parent/'checks.tsv').write_bytes((Path(temp)/'checks.tsv').read_bytes())
