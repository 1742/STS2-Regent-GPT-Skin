"""Render the complete action cycles, including lead-in and recovery."""
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from PIL import Image
from imageio_ffmpeg import get_ffmpeg_exe

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / "build/character-hd"
ACTIONS = ("power", "death", "guard", "command", "dispatch", "sweep")
INVENTORY = json.loads((ROOT / "tools/inventory/character.json").read_text(encoding="utf8"))
LABELS = ("drawtext=fontfile='C\\:/Windows/Fonts/msyh.ttc':text=Lord:fontsize=23:fontcolor=white:x=360-tw/2:y=14,"
          "drawtext=fontfile='C\\:/Windows/Fonts/msyh.ttc':text=Astra C:fontsize=23:fontcolor=white:x=1080-tw/2:y=14")


def config(outfit, action):
    prefix = f"assets/character/{outfit}/motions/{action}/"
    path, = (p for group in INVENTORY["groups"] for p in group.get("build", [])
             if p.startswith(prefix) and p.endswith("/config/clip.json"))
    return json.loads((ROOT / path).read_text(encoding="utf8"))


def export(job):
    action, outfit, frames = job
    script, *args = config(outfit, action)["renderer"].split()
    folder = frames / action / outfit
    folder.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ, GPT_FRAME_DIR=folder.as_posix()+"/",
               GPT_PREVIEW_C="1" if outfit=="astra" else "0")
    subprocess.run(["node", f"tools/rig/{script}.mjs", *args], cwd=ROOT, env=env, check=True)
    print(action, outfit, "OK", flush=True)


def framing(action, i):
    # Match the 1980-unit viewport of the Spine and card actors.
    scale, x, y = 864 / 990, 367, 815
    if action == "death":
        scale = .79
    if action == "power":
        # Pull back around the shared centre as the wings unfold.
        u = min(1, max(0, min((i-38)/34, (129-i)/30)))
        blend = u*u*(3-2*u)
        scale += (.58-scale)*blend
        x += 28*blend
        y -= 117*blend
    return scale, x, y


def compose(action, frames):
    outfits = ("lord", "astra")
    left, right = [config(o, action) for o in outfits]
    if (left["anchor"], left["fps"]) != (right["anchor"], right["fps"]):
        raise ValueError(f"Different actor timing or anchors for {action}")
    ax, ay = left["anchor"]
    prefix = "f" if action == "death" else ""
    count = dict(death=180, power=200, guard=150, command=150, dispatch=100, sweep=100)[action]
    target = WORK / (action+".mp4")
    command = [get_ffmpeg_exe(), "-loglevel", "error", "-y", "-f", "rawvideo",
               "-pix_fmt", "rgb24", "-s", "1440x864", "-framerate", str(left["fps"]),
               "-i", "-", "-vf", LABELS, "-c:v", "libx264", "-crf", "14",
               "-pix_fmt", "yuv420p", "-movflags", "+faststart", target]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for i in range(count):
            scale, x, y = framing(action, i)
            frame = Image.new("RGB", (1440,864), "#333d41")
            for j, outfit in enumerate(outfits):
                with Image.open(frames / action / outfit / f"{prefix}{i}.png") as img:
                    box = img.getbbox()
                    if not box:
                        if action != "death":
                            raise ValueError(f"Empty {action} frame {i}")
                        continue
                    body = img.resize((round(img.width*scale), round(img.height*scale)), Image.Resampling.LANCZOS)
                    left_px = round(x-ax*scale)
                    top = round(y-ay*scale)
                    if (x+(box[0]-ax)*scale<0 or x+(box[2]-ax)*scale>720 or
                            y+(box[1]-ay)*scale<45 or y+(box[3]-ay)*scale>864):
                        raise ValueError((action, outfit, i, box, left_px, top))
                    frame.paste(body, (j*720+left_px, top), body)
            encoder.stdin.write(frame.tobytes())
    if encoder.returncode:
        raise RuntimeError(action)
    target.replace(ROOT / "design/character/current" / target.name)
    print(action, "HD OK", flush=True)


def render_cycles(actions):
    if not actions:
        return
    WORK.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=WORK) as folder, ThreadPoolExecutor(max_workers=4) as pool:
        jobs = {a: [pool.submit(export, (a, o, Path(folder))) for o in ("lord","astra")] for a in actions}
        for a, pair in jobs.items():
            for job in pair:
                job.result()
            compose(a, Path(folder))


if __name__ == "__main__":
    render_cycles(ACTIONS)
