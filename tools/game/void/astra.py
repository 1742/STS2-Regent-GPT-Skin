"""Rebuild the pinned local character PCK with Astra as the only base actor."""
from hashlib import md5
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
import json
import re
import struct
import subprocess
import sys


def unpack(stream):
    header = stream.read(128)
    base, index = struct.unpack_from("<QQ", header, 24)
    assert header[:8] == b"GDPC\x03\0\0\0" and base == 128
    stream.seek(index)
    count, = struct.unpack("<I", stream.read(4))
    entries = {}
    for _ in range(count):
        size, = struct.unpack("<I", stream.read(4))
        key = stream.read(size).rstrip(b"\0").decode()
        offset, length, digest, flags = struct.unpack("<QQ16sI", stream.read(36))
        resume = stream.tell()
        stream.seek(base + offset)
        data = stream.read(length)
        assert md5(data).digest() == digest and key not in entries and not flags, key
        entries[key] = data
        stream.seek(resume)
    return header, entries


def pack(path, header, entries):
    records = []
    with path.open("wb") as out:
        out.write(header)
        for key, data in entries.items():
            out.write(bytes(-out.tell() % 32))
            offset = out.tell() - 128
            out.write(data)
            name = key.encode()
            name += bytes(-len(name) % 4)
            records.append(struct.pack("<I", len(name)) + name +
                           struct.pack("<QQ16sI", offset, len(data), md5(data).digest(), 0))
        out.write(bytes(-out.tell() % 32))
        index = out.tell()
        out.write(struct.pack("<I", len(entries)))
        out.writelines(records)
        out.seek(32)
        out.write(struct.pack("<Q", index))
    with path.open("rb") as check:
        assert unpack(check)[1] == entries


def terrace(scene):
    lines = scene.decode().splitlines()
    shader = next(line for line in lines if line.startswith("code = ")).replace("\\n", "\n")
    shader = shader[:shader.index("uniform sampler2D plate")] + "uniform float preview_time = -1.0;\n" + \
        shader[shader.index("float hash("):shader.index("vec2 wind(")] + shader[shader.index("uniform sampler2D regalia"):]
    shader = shader[:shader.index(" if(alternate)")] + ' COLOR *= terrace_night(terrace_scene(uv,t),uv,t);\n}"'
    result = []
    for line in lines:
        if line.startswith(("[ext_resource", "shader_parameter/")) and '"regalia"' not in line:
            continue
        result.append(shader.replace("\n", "\\n") if line.startswith("code = ") else line)
    return ("\n".join(result) + "\n").encode()


def trim_writing(files):
    # The first bank has both costumes in one Godot compressed block.
    table = "gpt_regent/cosmic.tsv"
    bank = "gpt_regent/fx071/cosmic-0.zst"
    rows = [line.split(b"\t") for line in files[table].splitlines() if line.startswith(b"1\t")]
    start = int(rows[0][10])
    data = files[bank]
    magic, mode, block, size, length = struct.unpack_from("<4sIIII", data)
    assert magic == data[-4:] == b"GCPF" and mode == 2 and block > size and length == len(data)-24
    script = """const z=require('node:zlib'),fs=require('node:fs');
const raw=z.zstdDecompressSync(fs.readFileSync(0)).subarray(Number(process.argv[1]));
const buf=z.zstdCompressSync(raw);
if (!raw.equals(z.zstdDecompressSync(buf))) throw Error('Zstd readback');
process.stdout.write(buf);"""
    payload = subprocess.run(["node", "-e", script, str(start)], input=data[20:-4],
                             stdout=subprocess.PIPE, check=True).stdout
    size -= start
    files[bank] = struct.pack("<4sIIII", magic, mode, size+1, size, len(payload)) + payload + magic
    for row in rows:
        if row[9].decode() == bank:
            row[10] = str(int(row[10])-start).encode()
            row[11] = str(size).encode()
    files[table] = b"".join(b"\t".join(row)+b"\n" for row in rows)


def add_drawings(files, data):
    # Store the compact index and use the same native Zstd cache as the other FX.
    r = BytesIO(data)

    def number():
        return struct.unpack("<I", r.read(4))[0]

    assert r.read(4) == b"INK3"
    r.seek(1024 + 240 * 8, 1)
    for _ in range(number()):
        r.seek(number(), 1)
        first, last = struct.unpack("<ii", r.read(8))
        r.seek(16 + 12 * (last-first+1), 1)
    count = number()
    index = bytearray(data[:r.tell()])
    for i in range(count):
        size, length = number(), number()
        payload = r.read(length)
        assert len(payload) == length and 0 < size <= 704 * 1024
        index.extend(struct.pack("<I", size))
        files[f"gpt_regent/ink/{i}.zst"] = (
            struct.pack("<4sIIII", b"GCPF", 2, size+1, size, length) + payload + b"GCPF")
    assert r.tell() == len(data)
    files["gpt_regent/ink/index.bin"] = bytes(index)


def build(archive, target):
    with ZipFile(archive) as old:
        header, files = unpack(BytesIO(old.read("GPTRegent/GPTRegent.pck")))
    for key in list(files):
        if key.startswith(("gpt_regent/select/", "gpt_regent/shop/", "gpt_regent/rest/",
                           "gpt_regent/hands/", "gpt_regent/wing", "gpt_regent/regent-study.")):
            if key.endswith(".import"):
                files.pop(re.search(rb'path="res://([^"]+)"', files[key])[1].decode(), None)
            del files[key]
    scene = "scenes/screens/char_select/char_select_bg_regent.tscn"
    files[scene] = terrace(files[scene])
    # Keep Astra's bone clock and orb anchor for Spine events, never render a second body.
    source = Path("assets/character/lord/void/v093/source/astra/regent-study.spine-json")
    rig = json.loads(source.read_bytes())
    clock = {k: rig[k] for k in ("skeleton", "bones")}
    clock["animations"] = {k: {"bones": v["bones"]} for k, v in rig["animations"].items()
                           if k in ("idle_loop", "hurt")}
    files["gpt_regent/regent-study.spine-json"] = json.dumps(clock, separators=(",", ":")).encode()
    trim_writing(files)
    add_drawings(files, (target.parent / "assets/ink.bin").read_bytes())
    pack(target, header, files)
    print("Verified Astra PCK", len(files), target.stat().st_size)


if __name__ == "__main__":
    build(Path(sys.argv[1]), Path(sys.argv[2]))
