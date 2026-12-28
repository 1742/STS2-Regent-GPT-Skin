"""Prepare the two local actor bundles and a shared lossless mip cache."""
from pathlib import Path
from tempfile import TemporaryDirectory
import gzip
import io
import struct
import subprocess
import sys
import zlib

ASTRA = set("tail hair far lining farLeg nearLeg body panel near erosion half closed openHand cuff".split())
BUILD = Path(__file__).resolve().parents[3] / "build"


def blob(stream):
    size, = struct.unpack("<I", stream.read(4))
    data = stream.read(size)
    if len(data) != size:
        raise ValueError("Short actor resource")
    return data


def put(stream, data):
    stream.write(struct.pack("<I", len(data)))
    stream.write(data)


def split(source, prefix, folder):
    # Preserve C1 region metadata even for images moved into the shared cache.
    astra = prefix == "A"
    data = source.read_bytes()
    src = io.BytesIO(data if astra else gzip.decompress(data))
    out = io.BytesIO()
    put(out, blob(src))
    if astra:
        put(out, blob(src))
    moved = set()
    while src.tell() < len(src.getbuffer()):
        key = blob(src)
        if not key:
            break
        name = key.decode("ascii")
        if astra:
            put(out, key)
            out.write(src.read(16))
        png = blob(src)
        if not astra or name in ASTRA:
            if not name.isalnum() or name in moved or len(key) > 125:
                raise ValueError(name)
            (folder / (prefix + name + ".png")).write_bytes(png)
            moved.add(name)
            png = b""
        if astra:
            put(out, png)
    if (astra and moved != ASTRA) or (not astra and len(moved) != 106):
        raise ValueError(f"Unexpected {prefix} actor layout")
    return out.getvalue() if astra else gzip.compress(out.getvalue(), compresslevel=6, mtime=0)


def pack(folder):
    entries = sorted(folder.glob("*.mip"))
    if len(entries) != 120:
        raise ValueError("Missing wardrobe frames")
    result = io.BytesIO()
    result.write(struct.pack("<I", len(entries)))
    for entry in entries:
        key = entry.stem.encode("ascii")
        data = entry.read_bytes()
        width, height = struct.unpack("<II", data[:8])
        raw = data[8:]
        packed = zlib.compress(raw, 5)
        if zlib.decompress(packed) != raw or not (0 < len(raw) <= 16 * 1024**2):
            raise ValueError(entry.name)
        result.write(bytes([len(key)]) + key)
        result.write(struct.pack("<IIII", width, height, len(raw), len(packed)))
        result.write(packed)
    return result.getvalue()


def bake(dest, godot):
    dest.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=dest) as name:
        temp = Path(name).resolve()
        astra = split(BUILD / "c1-local/c1.bin", "A", temp)
        lord = split(BUILD / "lord-081/lord.bin", "L", temp)
        (temp / "project.godot").write_text("config_version=5\n")
        subprocess.run([godot, "--headless", "--path", temp, "--script",
                        Path(__file__).with_name("prepare.gd").resolve(), "--", temp], check=True)
        cache = pack(temp)
    (dest / "A.bin").write_bytes(astra)
    (dest / "L.bin").write_bytes(lord)
    (dest / "wardrobe.bin").write_bytes(cache)


if __name__ == "__main__":
    bake(Path(sys.argv[1]), sys.argv[2])
