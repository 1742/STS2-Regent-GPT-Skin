"""v323. Cut the holds around the lift, leaving the final reach in real time."""
import hashlib
import tempfile
from pathlib import Path

import av
import cv2 as cv
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.io import wavfile

import rejoin322 as prev
from cinema import ffrun, writer

OUT = prev.DAWN / 'v323'
FILM = OUT / 'final/film.mp4'
OLD_HASH = '4be12d0bd7076a9ea575a1df6fa111d6eedef4c6f6b79c6e28c5b11c030ad724'

# Zero-based v322 exposures. Keep the tear, the rushing paper, the lift itself
# and the last 19 frames under the fingertips at their native cadence.
CUT = [
    *range(21), 22, 29, *range(30, 53),
    54, 56, 59, 62, 65,
    *range(70, 81), 82, 84, 87, 90, 93, 96, 99, 102, 105,
    *range(107, 126),
]
assert len(CUT) == 90 and CUT == sorted(set(CUT))


def soundtrack(folder):
    # Rebuild the old PCM before AAC. Slide cues rather than pitch-shift the
    # crystal transients. Equal-power joins sit in the air between attacks.
    prev.mix(126, folder/'old.wav')
    rate, original = wavfile.read(folder/'old.wav')
    n = len(CUT)*2000
    f = np.arange(n)/2000
    lead = original[:n].astype(float)
    for start, end, offset in [(21, 29, 7), (43, 52, 19), (65, 68, 30), (71, 77, 36)]:
        phase = np.clip((f-start)/(end-start), 0, 1)[:, None]*np.pi/2
        new = original[offset*2000:offset*2000+n]
        lead = lead*np.cos(phase) + new*np.sin(phase)
    assert np.max(np.abs(lead)) < 32000
    mix = np.vstack((np.rint(lead).astype(np.int16), original[126*2000:]))
    assert np.array_equal(mix[77*2000:], original[113*2000:])
    wavfile.write(folder/'mix.wav', rate, mix)


def deliver():
    FILM.parent.mkdir(exist_ok=True, parents=True)
    if FILM.exists():
        raise FileExistsError(FILM)
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        d = Path(tmp)
        frames = prev.opening()
        with writer(d/'head.mp4', (1920,1080), crf=12) as put:
            for i in CUT:
                im = cv.resize(frames[i], (1920,1080), interpolation=cv.INTER_CUBIC)
                put(cv.cvtColor(im, cv.COLOR_BGR2RGB))
        del frames
        soundtrack(d)
        prev.splice(d/'head.mp4', d/'video.mp4', len(CUT))
        ffrun('-i', d/'video.mp4', '-i', d/'mix.wav', '-i', prev.FILM,
              '-map', '0:v', '-map', '1:a', '-map_metadata', 2, '-c:v', 'copy',
              '-c:a', 'aac', '-b:a', '320k', '-movie_timescale', 48000, *prev.META, FILM)
    ffrun('-i', FILM, '-t', '7.5', '-map_metadata', 0, '-c:v', 'libx264', '-crf', 13,
          '-preset', 'fast', '-c:a', 'aac', '-b:a', '288k', *prev.META, OUT/'entry.mp4')


def compare():
    title = Image.new('RGB', (1920,64), '#12101f')
    draw = ImageDraw.Draw(title)
    bold = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', 24)
    font = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 21)
    for x, name, t in [(0, 'v322   原版', '5.25'), (960, 'v323   紧凑版', '3.75')]:
        draw.text((x+28, 30), name, font=bold, fill='#fff1d4', anchor='lm')
        draw.text((x+930, 30), f'{t} 秒接回原片', font=font, fill='#d8cbe8', anchor='rm')
    frame = np.zeros((604,1920,3), np.uint8)
    frame[:64] = np.array(title)
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        video = Path(tmp)/'pair.mp4'
        with av.open(str(prev.FILM)) as a, av.open(str(FILM)) as b, writer(video, (1920,604)) as put:
            for i, pair in enumerate(zip(a.decode(video=0), b.decode(video=0))):
                if i == 180:
                    break
                for j, image in enumerate(pair):
                    x = 960*j
                    frame[64:, x:x+960] = cv.resize(image.to_ndarray(format='rgb24'), (960,540),
                                                   interpolation=cv.INTER_AREA)
                    end = 126 if j == 0 else len(CUT)
                    frame[60:64, x:x+round(960*min(1, i/end))] = [235,191,114]
                put(frame)
        ffrun('-i', video, '-i', FILM, '-map', '0:v', '-map_metadata', 1,
              '-c:v', 'copy', *prev.META, OUT/'compare.mp4')


def verify():
    with prev.FILM.open('rb') as src:
        assert hashlib.file_digest(src,'sha256').hexdigest() == OLD_HASH
    with av.open(str(prev.FILM)) as v:
        meta = v.metadata

    def inspect(path, size, total, audio=True):
        with av.open(str(path)) as video:
            stream = video.streams.video[0]
            assert (stream.width,stream.height) == size and stream.average_rate == 24
            assert all(video.metadata[k] == meta[k] for k in ('AIGC','LvMetaInfo','UserComment','comment'))
            assert len(video.streams.audio) == int(audio)
            if audio:
                a = video.streams.audio[0]
                assert abs(float(a.duration*a.time_base)-total/24) < .003
            stream.thread_type = 'AUTO'
            hashes = []
            for i, im in enumerate(video.decode(video=0)):
                assert abs(im.time-i/24) < .0001
                hashes.append(hashlib.sha256(im.to_ndarray()).digest())
            assert len(hashes) == total
            return hashes

    full = (1920,1080)
    assert inspect(FILM, full, 510)[90:] == inspect(prev.FILM, full, 546)[126:]
    inspect(OUT/'entry.mp4', full, 180)
    inspect(OUT/'compare.mp4', (1920,604), 180, False)
    print('v322 intact, v323 90 + 420 verified frames, 180-frame previews OK.')


if __name__ == '__main__':
    deliver()
    compare()
    verify()
