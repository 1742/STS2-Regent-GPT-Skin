"""Extract Lord frames from the local Workshop upload, without starting the game."""
from pathlib import Path
import argparse
import cv2
import numpy as np
import struct
import subprocess
import sys
from imageio_ffmpeg import get_ffmpeg_exe

root = Path(__file__).resolve().parents[4]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("frame", nargs="?", type=int, default=267, choices=range(339),
                    metavar="0-338")
frame = parser.parse_args().frame
out = root / "build" / "lord-settlement" / f"F{frame:03}"
out.mkdir(parents=True, exist_ok=True)
upload = root / "build/workshop-080-c1/content/GPTRegent"
quality = root / "build/workshop-075/quality"
sources = [("工坊 0.2.80", upload)]
section, offset = ("start", frame) if frame < 243 else ("loop", frame - 243)
if section == "loop":
    sys.path.insert(0, str(root / "tools/game"))
    from workshop_fx import read_pack
    layers = read_pack(upload / "GPTRegent.pck")[1]["gpt_regent/execution/lord.layers"]
    if layers[:4] != b"FG01":
        raise ValueError("Expected indexed WebP portraits")
    start, size = struct.unpack_from("<II", layers, 4 + offset * 8)
    actor = cv2.imdecode(np.frombuffer(layers, np.uint8, size, start), cv2.IMREAD_UNCHANGED)
    alpha = actor[:, :, 3:4].astype(np.float32) / 255
    sources.extend((f"旧版试编码 Q{q}", quality / f"q{q}") for q in (8, 9, 10))

links = []
for label, folder in sources:
    video = folder / f"lord.{section}.ogv"
    if folder != upload and not video.exists():
        continue
    # Theora holds some frames without a new packet. Sample by presentation time.
    data = subprocess.check_output([
        get_ffmpeg_exe(), "-v", "error", "-i", str(video), "-an", "-vf",
        rf"fps=24,select=eq(n\,{offset}),scale=in_color_matrix=bt601",
        "-frames:v", "1", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"])
    pixels = np.frombuffer(data, np.uint8).reshape(1080, 1920, 3)
    if section == "loop" and folder == upload:
        pixels = np.rint(actor[:, :, :3] * alpha + pixels * (1 - alpha)).astype(np.uint8)
    name = folder.name + ".png"
    (out / name).write_bytes(cv2.imencode(".png", pixels)[1].tobytes())
    links.append(f"""<button onclick="showFrame(this,'{name}')">{label}</button>""")

page = out / "index.html"
page.write_text(f"""<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>Lord · F{frame:03}</title>
<style>body{{background:#14141b;color:#eee;margin:0;font:16px system-ui}}
nav{{position:sticky;top:0;left:0;padding:12px;background:#14141b;width:fit-content}}
button{{padding:6px 12px;margin:4px;border:none;cursor:pointer}}.active{{background:#facb73}}
img{{display:block;width:100%;cursor:zoom-in}}img.full{{width:auto;cursor:zoom-out}}</style>
<nav>Lord · F{frame:03}　{''.join(links)}　点击切换原尺寸 · 无实时面板和鼠标视差</nav>
<img id="shot" onclick="this.classList.toggle('full')" alt="Lord">
<script>function showFrame(button,url){{
document.querySelector('#shot').src=url;
document.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===button))
}}document.querySelector('button').click()</script></html>""", encoding="utf-8")
print(page)
