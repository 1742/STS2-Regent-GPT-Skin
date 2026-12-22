"""Export Marquee with a live battle, projected enemy and a clean H-7 loop."""
import hashlib
import os
from pathlib import Path
import shutil
import struct
import subprocess
import sys
import tempfile

import av
import cv2 as cv
import numpy as np
from imageio_ffmpeg import get_ffmpeg_exe

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SOURCE = ROOT / 'assets/execution/lord/v334'
MOVIE = ROOT / 'design/execution/lord/v334/Marquee.mp4'
DEST = ROOT / 'build/lord-v334-local'
FF = get_ffmpeg_exe()
INTRO, LOOP = 243, 96
CONTACTS = {168, 172, 175, 190, 193, 194, 195, 197, 199}


def poster(tmp):
    # Preserve the canvas renderer's six-level relative paths without writing to assets.
    base = tmp / 'ending' / 'H' / 'print'
    src = SOURCE / 'studies/ending-wipe-turn'
    for name in ('edit/film.cjs', 'edit/wind.cjs', 'edit/steel.cjs', 'layout-study/proof.cjs'):
        (base / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src / name, base / name)
    take = SOURCE / 'redesign/ending/H-7'
    for name in ('rush', 'art'):
        shutil.copytree(take / name, base / name)
    shutil.copyfile(take / 'edit/H.wav', base / 'edit/H.wav')
    subprocess.run(['node', 'edit/film.cjs', 'H', 'final', 'H-7'], cwd=base,
                   env=dict(os.environ, CLEAN_PLATE='1'), check=True)
    return base / 'rush/clean-H-7.mp4'


def second_cut():
    # Only after the inverted flashes does Marquee rejoin v333 F328..351.
    digest = '5153609fa03d6f33218ead3ff432d8873ab5d83638fbb6b8a69bcc0d1fab352c'
    for path in (ROOT / '.godot/game-build/execution-media/lord.bin',
                 ROOT / 'build/h264-repro/reference/lord.bin'):
        if not path.is_file():
            continue
        with path.open('rb') as src:
            if hashlib.file_digest(src, 'sha256').hexdigest() != digest:
                continue
            src.seek(0)
            lengths = struct.unpack('<649I', src.read(649 * 4))
            def slot(i):
                src.seek(649 * 4 + sum(lengths[:i]))
                return src.read(lengths[i])
            return [(slot(i), slot(607 + i - 302)) for i in range(320, 344)]
    raise ValueError('Rebuild the locked v333 stream with tools/game/lord.py')


def decode(buf):
    return cv.imdecode(np.frombuffer(buf, np.uint8), cv.IMREAD_UNCHANGED)


def png(im):
    ok, data = cv.imencode('.png', im, [cv.IMWRITE_PNG_COMPRESSION, 3])
    if not ok:
        raise ValueError('Mask encoding failed')
    return data.tobytes()


def mirror():
    """Render the sword-free lake, then separate the live target from the print."""
    engine = HERE.parent / 'engine/dawn'
    horizon = SOURCE / 'studies/horizon'
    sys.path[:0] = [str(engine), str(ROOT / '.godot/lord/py')]
    from cinema import Studio, VERT
    layers = [engine/'shaders/common.glsl', horizon/'ink.glsl', horizon/'paper.glsl',
              horizon/'daylight.glsl', HERE/'mirror.frag']
    shader = '#version 330\n' + '\n'.join(p.read_text('utf8') for p in layers)
    studio = Studio(1920,1080)
    try:
        program = studio.gl.program(vertex_shader=VERT, fragment_shader=shader)
        studio.programs['lake'] = (program, studio.gl.vertex_array(program, []))
        with av.open(str(MOVIE)) as film:
            stream = film.streams.video[0]
            film.seek(int(158/24/stream.time_base), stream=stream)
            for fr in film.decode(stream):
                n = round(fr.time*24)
                if n < 158:
                    continue
                if n >= 176:
                    break
                inputs = {'printFrame': studio.update('print', fr.to_ndarray(format='rgb24'))}
                studio.draw('lake','clean',inputs,dict(f=float(n+35), mapping=False))
                studio.draw('lake','map',inputs,dict(f=float(n+35), mapping=True))
                image = cv.cvtColor(studio.pixels('clean'), cv.COLOR_RGB2BGR)
                uv = cv.cvtColor(studio.pixels('map',4), cv.COLOR_RGBA2BGRA)
                yield image, png(uv)
    finally:
        studio.gl.release()


def opening(tmp, masks):
    match = tmp / 'match.png'
    subprocess.run([FF, '-v', 'error', '-i', SOURCE / 'redesign/marquee/source/B-H7.mp4',
                    '-vf', r'select=eq(n\,85)', '-frames:v', '1', match], check=True)
    cmd = ['node', HERE / 'marquee.cjs', match, SOURCE / 'redesign/marquee/source/Finale.png']
    with subprocess.Popen(cmd + ['black'], stdout=subprocess.PIPE) as black, \
         subprocess.Popen(cmd + ['white'], stdout=subprocess.PIPE) as white:
        def read(proc):
            return np.frombuffer(proc.stdout.read(1920*1080*4), np.uint8).reshape(1080,1920,4)
        for n in range(52):
            a, b = read(black), read(white)
            if n < 51:
                mask = cv.subtract(b[:,:,1], a[:,:,1])
                masks.append(png(cv.resize(mask, (960,540), interpolation=cv.INTER_AREA)))
            yield cv.cvtColor(a, cv.COLOR_RGBA2BGR)
        if black.wait() or white.wait():
            raise RuntimeError('Marquee render failed')


def frames(path, count):
    with av.open(str(path)) as film:
        stream = film.streams.video[0]
        if stream.average_rate != 24 or stream.frames != count:
            raise ValueError((path, stream.frames, stream.average_rate))
        for fr in film.decode(stream):
            yield fr.to_ndarray(format='bgr24')


def render(tmp, ending, slots, masks):
    lake = list(mirror())
    if len(lake) != 18:
        raise ValueError('Expected Marquee F158–175')
    yield from opening(tmp, masks)
    for n, im in enumerate(frames(MOVIE, 435)):
        if n < 52:
            continue
        if n >= 158:
            break
        if n >= 154:
            # Same shear, zoom and lake offset as lake-bridge.frag. Project both
            # the clean water and the UV plate through the opening in the skyline.
            t = n - 153
            y, x = np.mgrid[:1080,:1920].astype(np.float32)
            inside = np.abs((x-960)*np.sin(.228)+(y-538)*np.cos(.228)) < [0,21,90,242,475][t]
            u = (x-1019)/(1+.006*(5-t))+1019
            v = (y-721)/(1+.006*(5-t))+721+5*(t-5)
            water, uv = lake[0][0], decode(lake[0][1])
            im[inside] = cv.remap(water,u,v,cv.INTER_LINEAR,borderMode=cv.BORDER_REPLICATE)[inside]
            plate = cv.remap(uv,u*(uv.shape[1]/1920),v*(uv.shape[0]/1080),cv.INTER_NEAREST)
            plate[~inside] = 0
            masks.append(png(plate))
        yield im
    for n,(image,mask) in enumerate(lake,158):
        masks.append(mask)
        if n in CONTACTS:
            ok, data = cv.imencode('.jpg',image,[cv.IMWRITE_JPEG_QUALITY,95])
            if not ok:
                raise ValueError('Invalid Marquee contact frame')
            slots[n] = data.tobytes()
        yield image
    for n,(jpg,mask) in enumerate(second_cut(),176):
        masks.append(mask)
        if n in CONTACTS:
            slots[n] = jpg
        yield decode(jpg)
    for n, im in enumerate(frames(ending,235)):
        if n >= 43 + LOOP:
            break
        yield im


def encode(target, count):
    return subprocess.Popen([FF,'-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080',
        '-r','24','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an','-c:v',
        'libx264','-threads','8','-crf','16','-g','48','-frames:v',str(count),
        '-movflags','+faststart',target], stdin=subprocess.PIPE)


def build():
    DEST.mkdir(parents=True, exist_ok=True)
    cv.setNumThreads(1)
    with tempfile.TemporaryDirectory(dir=DEST) as work:
        tmp = Path(work)
        ending = poster(tmp)
        slots, masks = [b''] * (INTRO + LOOP), []
        seq = render(tmp, ending, slots, masks)
        for part, first, end in [('start',0,INTRO),('loop',INTRO,INTRO+LOOP)]:
            count = sum(n not in CONTACTS for n in range(first,end))
            target = tmp / ('lord.' + part + '.mp4')
            with encode(target,count) as proc:
                for n in range(first,end):
                    frame = next(seq)
                    if n not in CONTACTS:
                        proc.stdin.write(memoryview(frame))
            if proc.returncode:
                raise RuntimeError('Encoding failed')
            with av.open(str(target)) as film:
                assert sum(1 for _ in film.decode(video=0)) == count
            print(part, count, flush=True)
        seq.close()
        assert len(masks) == 51+46 and sum(map(bool,slots)) == len(CONTACTS)
        chunks = slots + masks
        (tmp/'lord.bin').write_bytes(struct.pack('<436I',*map(len,chunks))+b''.join(chunks))
        subprocess.run([FF,'-v','error','-i',MOVIE,'-vn','-ac','2','-ar','48000',
                        '-af','atrim=end_sample=870000','-c:a','pcm_s16le',tmp/'dawn.wav'],check=True)
        for name in ('lord.start.mp4','lord.loop.mp4','lord.bin','dawn.wav'):
            (tmp/name).replace(DEST/name)


if __name__ == '__main__':
    build()
