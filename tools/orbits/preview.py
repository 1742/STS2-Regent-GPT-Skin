"""Render full-resolution comparison clips from the isolated study rigs."""
from pathlib import Path
import os
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

from imageio_ffmpeg import get_ffmpeg_exe
from preview_cycles import ACTIONS, LABELS, render_cycles

root = Path(__file__).resolve().parents[2]
os.chdir(root)
out = Path("design/character/current")
out.mkdir(exist_ok=True)
work = Path("build/character-hd")
work.mkdir(parents=True, exist_ok=True)
ff = get_ffmpeg_exe()
actor = work / "bin/Orbits/release/Orbits.exe"
clips = {
    "attack": (60, "0.25:a 1.45:f 3:x", 27, 69),
    "skill": (60, "0.25:a 1.15:c 2:a 3.25:f 4.8:x", 1, 80),
    "hurt": (60, 2),
    "idle": (30, 24),
}

def render(action):
    fps, cue, *version = clips[action]
    processes = []
    try:
        for outfit, rig in [("lord", "lord-orbits"), ("astra", "astra-c")]:
            if version:
                round_id, motion = version
                cmd = [actor, str(round_id), cue, str(fps), "720", "864", str(motion)]
            else:
                cmd = ["node", "tools/orbits/preview-spine.mjs", outfit, action, str(fps), str(fps*cue)]
            processes.append(subprocess.Popen(cmd, env=dict(os.environ, ORBITS_RIG="build/"+rig),
                                              stdout=subprocess.PIPE, bufsize=720*864*4))
        target = work / (action+".mp4")
        # Each pipe contributes one full RGBA frame. FFmpeg reads them as
        # a vertical pair and places Lord on the left before compositing.
        graph = ("[0:v]split[a][b];[a]crop=720:864:0:0[l];[b]crop=720:864:0:864[r];[l][r]hstack[pair];"
                 f"color=c=0x333d41:s=1440x864:r={fps}[bg];[bg][pair]overlay=shortest=1:format=rgb,{LABELS}")
        with subprocess.Popen([ff, "-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgba",
                "-s","720x1728","-framerate",str(fps),"-i","-","-filter_complex",graph,
                "-c:v","libx264","-crf","14","-pix_fmt","yuv420p",
                "-movflags","+faststart",target], stdin=subprocess.PIPE) as encoder:
            while True:
                frames = [p.stdout.read(720*864*4) for p in processes]
                if not any(frames):
                    break
                for frame in frames:
                    if len(frame)!=720*864*4:
                        raise RuntimeError("Incomplete frame")
                    encoder.stdin.write(frame)
        if encoder.returncode or any(p.wait() for p in processes):
            raise RuntimeError(action)
        target.replace(out / target.name)
        print(action, "OK", flush=True)
    finally:
        for p in processes:
            if p.poll() is None:
                p.kill()
            p.wait()

selected = sys.argv[1:] or [*clips, *ACTIONS]
unknown = set(selected).difference(clips, ACTIONS)
if unknown:
    raise SystemExit(f"Unknown actions: {unknown}")
subprocess.run(["node","tools/orbits/current.mjs"],check=True)
if any(a in selected for a in ("attack","skill")):
    subprocess.run(["dotnet","build","tools/orbits/Orbits.csproj","-c","Release","--artifacts-path",work],check=True)
with ThreadPoolExecutor(max_workers=2) as pool:
    list(pool.map(render, [a for a in selected if a in clips]))
render_cycles([a for a in ACTIONS if a in selected])
if not sys.argv[1:]:
    shutil.copyfile("assets/character/astra/battle/style-c/source/idle.png", out / "astra.png")
