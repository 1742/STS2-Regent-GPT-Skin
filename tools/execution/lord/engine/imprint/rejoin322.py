"""v322. Join the four native H3 shots to the original, starting on the K05 keyframe."""
import hashlib
from pathlib import Path
import sys
import tempfile

import av
import cv2 as cv
import numpy as np
from scipy import signal
from scipy.io import wavfile

from refold import DAWN, read, tag
from throughprint import lead

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'dawn'))
from cinema import writer, ffrun

OUT = DAWN / 'v322'
BASE = DAWN / 'v312/final/film.mp4'
FILM = OUT / 'final/film.mp4'
CUT = 29
META = ['-movflags', '+faststart+use_metadata_tags']


def opening():
    print_cut = lead()
    push = read(DAWN/'v320/rgb/throughprint.mkv')
    lift = read(DAWN/'v321/rgb/starcall321.mkv')
    touch = read(OUT/'rgb/starlight322.mkv')
    assert list(map(len, (print_cut, push, lift, touch))) == [28, 39, 39, 22]
    # K04 is already the last frame of v321. K05 is supplied by the source film.
    return print_cut + push + lift + touch[1:-1]


def mix(count, path):
    sr, src = wavfile.read(DAWN/'v312/sound.wav')
    assert sr == 48000 and src.shape == (449*2000, 2)
    t = np.arange(count*2000)/sr
    f = t*24
    buf = np.zeros((len(t), 2))
    rng = np.random.default_rng(322)

    def place(a, pan):
        phi = (1+pan)*np.pi/4
        buf[:] += a[:, None]*np.stack([np.cos(phi), np.sin(phi)], axis=-1)

    def air(mid, width, band, gain, pan):
        x = (f-mid)/width
        sos = signal.butter(3, band, fs=sr, btype='bandpass', output='sos')
        n = signal.sosfilt(sos, rng.standard_normal(len(t)))
        place(gain*n/n.std()*np.exp(-x*x), pan*np.tanh(x))

    def crystal(start, hz, decay, gain, pan):
        u = np.maximum(0, t-start/24)
        place(gain*np.sin(2*np.pi*hz*u)*(-np.expm1(-u/.002))*np.exp(-u/decay), pan)

    # Place v312's first impact on the sheet opening. Let the old contact
    # sound rise into K05 independently, without replaying the impact.
    buf[9*2000:39*2000] = src[:30*2000]/32768.*np.interp(
        np.arange(60000)/2000, [0, 14, 24], [.82, .82, 0])[:, None]
    air(8, 4, [90, 640], .035, -.5)
    crystal(.9, 1466, .23, .052, -.27)
    air(22, 6, [700, 5900], .032, .75)
    air(43, 16, [80, 400], .055, .48)
    air(49, 10, [750, 3700], .019, .85)
    crystal(40, 2199, .26, .028, .44)
    air(77, 10, [130, 820], .052, -.64)
    air(83, 7, [950, 4300], .018, -.75)
    crystal(85, 1099, .31, .038, -.19)
    crystal(98, 1466, .36, .064, -.58)
    crystal(99, 2936, .19, .024, -.4)
    air(count-9, 9, [100, 1050], .042, -.48)
    buf *= np.interp(f, [0, .6, count-8, count-1], [0, 1, 1, 0])[:, None]
    buf[-CUT*2000:] += src[:CUT*2000]/32768.*np.interp(
        np.arange(CUT*2000)/2000, [0, 15, 24], [0, 0, 1])[:, None]
    assert np.max(np.abs(buf)) < .98
    wavfile.write(path, sr, np.vstack([np.rint(buf*32768).astype(np.int16), src[CUT*2000:]]))


def splice(head, reel, count):
    with av.open(str(BASE)) as old, av.open(str(head)) as new, av.open(str(reel), 'w') as out:
        x, y = old.streams.video[0], new.streams.video[0]
        assert x.codec_context.extradata == y.codec_context.extradata
        assert x.time_base == y.time_base and y.frames == count
        tick = int(1/x.time_base/24)
        stream = out.add_stream_from_template(x)
        frame = 0
        for source, offset, skip in [(new, 0, 0), (old, count-CUT, CUT)]:
            for p in source.demux(video=0):
                if p.dts is None or p.pts < tick*skip:
                    continue
                if p.pts == skip*tick:
                    assert p.is_keyframe
                p.pts += offset*tick
                p.dts += offset*tick
                assert p.dts == (frame-2)*tick
                p.stream = stream
                out.mux(p)
                frame += 1
        assert frame == count+420


def deliver():
    if FILM.exists():
        raise FileExistsError(FILM)
    FILM.parent.mkdir(exist_ok=True)
    images = opening()
    count = len(images)
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        head, reel, wav = (Path(tmp)/name for name in ['head.mp4', 'reel.mp4', 'mix.wav'])
        with writer(head, (1920, 1080), crf=12) as put:
            for im in images:
                put(cv.cvtColor(cv.resize(im, (1920, 1080), interpolation=cv.INTER_CUBIC), cv.COLOR_BGR2RGB))
        del images
        mix(count, wav)
        splice(head, reel, count)
        ffrun('-i', reel, '-i', wav, '-i', BASE, '-map', '0:v', '-map', '1:a', '-map_metadata', 2,
              '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-movie_timescale', 48000, *META, FILM)
    ffrun('-i', FILM, '-t', '7.5', '-map_metadata', 0, '-c:v', 'libx264', '-preset', 'fast',
          '-crf', 13, '-c:a', 'aac', '-b:a', '288k', *META, OUT/'entry.mp4')
    verify(count)


def verify(count):
    with av.open(str(BASE)) as v:
        meta = v.metadata

    def check(path, length):
        hashes = []
        with av.open(str(path)) as v:
            s, a = v.streams.video[0], v.streams.audio[0]
            s.thread_type = 'AUTO'
            assert (s.width, s.height, s.average_rate) == (1920, 1080, 24)
            assert abs(float(a.duration*a.time_base)-length/24) < .003
            assert all(v.metadata[k] == meta[k] for k in ('AIGC', 'LvMetaInfo', 'UserComment', 'comment'))
            for j, frame in enumerate(v.decode(s)):
                assert abs(frame.time-j/24) < .0001
                hashes.append(hashlib.sha256(frame.to_ndarray()).digest())
            assert len(hashes) == length
        return hashes

    assert check(FILM, count+420)[count:] == check(BASE, 449)[CUT:]
    check(OUT/'entry.mp4', 180)
    ids = [count+i for i in (-23,-21,-19,-17,-15,-13,-11,-9,-7,-5,-3,-2,-1,0,1,2,3,5,8,12)]
    panels = []
    with av.open(str(FILM)) as video:
        for i, frame in enumerate(video.decode(video=0)):
            if i in ids:
                small = cv.resize(frame.to_ndarray(format='bgr24'), (416,234), interpolation=cv.INTER_AREA)
                label = f'F{i:03}' if i < count else f'F{i:03}   /   V312 F{i-count+CUT:03}'
                panels.append(tag(small, label))
            if i == ids[-1]:
                break
    sheet = np.vstack([np.hstack(panels[n:n+4]) for n in range(0,20,4)])
    assert cv.imwrite(str(OUT/'seam.jpg'), sheet, [cv.IMWRITE_JPEG_QUALITY, 96])
    print(f'{count} new + 420 identical source frames, timing and metadata verified.')


if __name__ == '__main__':
    deliver()
