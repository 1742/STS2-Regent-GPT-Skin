"""Rebuild the 181-frame water and painted sky study without the inference cache."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import av

from water_grade import make_grade

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
TAKE = ROOT / 'assets/execution/lord/v334/redesign'
FILM = ROOT / 'assets/execution/lord/v333'
ENGINE = HERE.parent / 'engine'
CORONA = ENGINE / 'corona'
FF = ROOT / '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
FIRST = 35  # F035 in actor.mkv falls on F140 in v333 and F095 in the short cut.
START = FIRST + 60
FORMAT = 'format=yuv420p,setsar=1,settb=1/24,setpts=N'
ENCODE = ['-r', '24', '-c:v', 'libx264', '-crf', '13', '-pix_fmt', 'yuv420p',
          '-movflags', '+faststart']


def rise(work):
    """Recreate the accepted short cut, including its soundtrack and colour grade."""
    grade = make_grade(work)
    scale = 'scale=1920:1080:flags=lanczos'
    # n=0 after trimming the two VAE endpoints is F001 of the forward shot.
    cut = "select='eq(n,2)+eq(n,5)+eq(n,8)+eq(n,10)+gte(n,12)'"
    filters = [
        f'[0:v]{scale},{FORMAT}[opening]',
        f'[1:v]trim=start_frame=1:end_frame=38,reverse,{grade}{cut},{scale},{FORMAT}[move]',
        f'[2:v]trim=start_frame=75:end_frame=226,{FORMAT}[air]',
        '[opening][move][air]concat=n=3:v=1:a=0,settb=1/24,setpts=N[out]',
        # F045–225 at 2,000 samples/frame, with short fades at the cut boundaries.
        '[2:a]atrim=start_sample=90000:end_sample=452000,asetpts=PTS-STARTPTS,'
        'afade=t=in:ss=0:ns=4800,afade=t=out:ss=356000:ns=6000[sound]',
    ]
    prev = work / 'rise.mp4'
    subprocess.run([
        FF, '-v', 'error', '-n', '-framerate', '24', '-i', TAKE / 'water-idle.png',
        '-framerate', '24', '-start_number', '1', '-i', TAKE / 'h3/frames_%05d_.png',
        '-i', FILM / 'final/film.mp4', '-filter_complex', ';'.join(filters),
        '-map', '[out]', '-map', '[sound]', '-c:a', 'aac', '-b:a', '256k',
        *ENCODE, prev,
    ], cwd=work.parent, check=True)
    return prev


def swing(work, pipe):
    """Substitute the painted sky before the existing slit and cel passes."""
    os.environ['CORONA_OUT'] = str(work)
    sys.path[:0] = [str(CORONA), str(ENGINE / 'imprint'), str(ROOT / '.godot/lord/py')]
    import transmission as tx
    from cinema import read

    shader = (HERE / 'lake_sky.glsl').read_text('utf8')
    layers = json.loads((ROOT / 'tools/inventory/lord-cut.json').read_text('utf8'))['mounts']

    class Painted(tx.Through):
        def profile(self, code):
            code = super().profile(code)
            old = 'vec3 cold=heavens(uv,m,dv);'
            if code.count(old) != 1:
                raise ValueError('Expected one sky pass in the v333 composite')
            return code.replace('void main(){', shader + '\nvoid main(){').replace(
                old, 'vec3 cold=paintedNight(uv,dv,realShot-75.);')

    g = Painted(1920)
    try:
        # Drop the second, rotating early star layer. Keep glints and edge lighting.
        cel = (CORONA / 'cel.frag').read_text('utf8')
        cel = (cel[:cel.index(' vec2 offset=')] + ' float speed=S(42.,78.,n);\n'
               + cel[cel.index(' vec2 d=(uv-glint)'):])
        plate = work / 'plate-lake.frag'
        plate.write_text(cel, 'utf8')
        draw, load = g.s.draw, g.s.load
        paint = g.s.update('lakeSky', read(FILM / 'entry/layers/K03A/sky.png')[:, :, :3])

        def mounted(name):
            return load(ROOT / layers[(tx.D / name).as_posix()])

        def staged(program, target, inputs, params, dtype='f1'):
            if Path(program).name == 'cel.frag':
                program = str(plate)
            if Path(program).name == 'redsky.frag':
                inputs = dict(inputs, lakeSky=paint)
            return draw(program, target, inputs, params, dtype)

        g.s.load, g.s.draw = mounted, staged
        count = 0
        with av.open(str(FILM / 'source/v304/actor.mkv')) as actor:
            actor.streams.video[0].thread_type = 'AUTO'
            for n, frame in enumerate(actor.decode(video=0)):
                if n >= FIRST:
                    pipe.write(g.entry(n, frame.to_ndarray(format='rgba')).tobytes())
                    count += 1
        if count != 181 - START:
            raise ValueError(f'Unexpected actor length: {count}')
    finally:
        g.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='New MP4 path for the study')
    out = parser.parse_args().output.resolve()
    if out.exists() or out.suffix.lower() != '.mp4':
        parser.error('Choose a new .mp4 path')
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        work = Path(tmp)
        prev = rise(work)
        final = work / 'sky.mp4'
        filters = (f'[1:v]trim=end_frame={START},setsar=1,settb=1/24,setpts=N[a];'
                   f'[0:v]scale=out_color_matrix=bt709:out_range=tv,{FORMAT}[b];'
                   '[a][b]concat=n=2:v=1:a=0,settb=1/24,setpts=N[out]')
        cmd = [FF, '-v', 'error', '-n', '-f', 'rawvideo', '-s', '1920x1080',
               '-pix_fmt', 'rgb24', '-r', '24', '-i', '-', '-i', prev,
               '-filter_complex', filters, '-map', '[out]', '-map', '1:a:0',
               '-c:a', 'copy', *ENCODE, final]
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
            swing(work, proc.stdin)
        if proc.returncode:
            raise subprocess.CalledProcessError(proc.returncode, cmd)
        with av.open(str(final)) as movie:
            video = movie.streams.video[0]
            sound = movie.streams.audio[0]
            if (video.frames != 181 or video.average_rate != 24 or
                    abs(float(sound.duration * sound.time_base) - 181 / 24) > .002):
                raise ValueError('Unexpected duration or frame rate')
        final.rename(out)
    print(out)


if __name__ == '__main__':
    main()
