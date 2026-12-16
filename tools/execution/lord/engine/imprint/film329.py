"""v329: match the v328 proof and rejoin the full v323 at its first following IDR."""
from pathlib import Path
import tempfile
import hashlib

import av
import cv2 as cv
import numpy as np
from scipy.io import wavfile

from brush328 import make_sheet
from compact323 import soundtrack
from ink327 import DAWN, SRC, W, H, META, brush_audio, writer, ffrun

OUT = DAWN/'v329'
FILM = OUT/'final/film.mp4'
OFFSET = 24  # Eight preview frames on the battle and sixteen before the print.
JOIN = 12


def render_head(path):
    sheet = make_sheet()
    with av.open(str(SRC)) as base, writer(path,(1920,1080),crf=12) as put:
        for i,frame in zip(range(JOIN),base.decode(video=0)):
            full = frame.to_ndarray(format='rgb24')
            if i >= 3:
                put(full)
                continue
            page = cv.resize(full, (W,H), interpolation=cv.INTER_AREA)
            for t in range(i if i else -OFFSET, i+1):
                image = sheet.frame('B',t,page)
                put(cv.resize(image,(1920,1080),interpolation=cv.INTER_CUBIC))


def join(head, path):
    with av.open(str(SRC)) as src, av.open(str(head)) as opening, av.open(str(path),'w') as dst:
        x, y = src.streams.video[0], opening.streams.video[0]
        assert x.codec_context.extradata == y.codec_context.extradata and x.time_base == y.time_base
        assert y.frames == JOIN+OFFSET and x.frames == 510
        step = int(1/x.time_base/24)
        out = dst.add_stream_from_template(x)
        n = 0
        for part, skip, shift in [(opening,0,0), (src,JOIN,OFFSET)]:
            for pkt in part.demux(video=0):
                if pkt.dts is None or pkt.pts < skip*step:
                    continue
                if pkt.pts == skip*step:
                    assert pkt.is_keyframe
                pkt.pts += shift*step
                pkt.dts += shift*step
                assert pkt.dts == (n-2)*step
                pkt.stream = out
                dst.mux(pkt)
                n += 1
        assert n == 510+OFFSET


def deliver():
    FILM.parent.mkdir(exist_ok=True,parents=True)
    if FILM.exists():
        raise FileExistsError(FILM)
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        d = Path(tmp)
        render_head(d/'head.mp4')
        join(d/'head.mp4',d/'video.mp4')
        brush_audio(d/'paper.wav')
        soundtrack(d)
        sr, paper = wavfile.read(d/'paper.wav')
        rate, original = wavfile.read(d/'mix.wav')
        assert sr == rate == 48000 and len(paper)==48000 and len(original)==510*2000
        wavfile.write(d/'sound.wav',sr,np.vstack([paper,original]))
        ffrun('-i',d/'video.mp4','-i',d/'sound.wav','-i',SRC,'-map','0:v','-map','1:a',
              '-map_metadata',2,'-c:v','copy','-c:a','aac','-b:a','320k',
              '-movie_timescale',48000,*META,FILM)


def verify():
    def check(path, count):
        with av.open(str(path)) as src:
            v,a = src.streams.video[0],src.streams.audio[0]
            assert (v.width,v.height,v.average_rate,a.rate)==(1920,1080,24,48000)
            assert abs(float(a.duration*a.time_base)-count/24)<.001
            v.thread_type = 'AUTO'
            hashes = []
            for n,frame in enumerate(src.decode(video=0)):
                assert abs(frame.time-n/24)<.0001
                hashes.append(hashlib.sha256(frame.to_ndarray()).digest())
            assert len(hashes)==count
            return hashes, [src.metadata[k] for k in ('AIGC','LvMetaInfo','UserComment','comment')]
    old,m0=check(SRC,510)
    new,m1=check(FILM,510+OFFSET)
    assert m0==m1 and old[JOIN:]==new[JOIN+OFFSET:]
    with av.open(str(FILM)) as a, av.open(str(DAWN/'v328/entry.mp4')) as b:
        cells = []
        diffs = []
        for n,x,y in zip(range(48),a.decode(video=0),b.decode(video=0)):
            im = cv.resize(x.to_ndarray(format='bgr24'), (W,H), interpolation=cv.INTER_AREA)
            diffs.append(float(cv.absdiff(im,y.to_ndarray(format='bgr24')).mean()))
            if n in (0,8,11,13,15,17,19,21,24,27,31,35,36,38,42,47):
                cells.append(cv.resize(im,(384,216),interpolation=cv.INTER_AREA))
        assert len(diffs)==48 and max(diffs)<5, diffs
        grid=np.vstack([np.hstack(cells[k:k+4]) for k in range(0,len(cells),4)])
        assert cv.imwrite(str(OUT/'entry.jpg'),grid,[1,95])
    print('534 frames, 498 unchanged. Max preview frame MAE:',max(diffs))


if __name__=='__main__':
    deliver()
    verify()
