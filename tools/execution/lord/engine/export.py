"""Export the Lord finisher from v333 and the production layers (ComfyUI Python)."""
import os, sys, struct, json, tempfile
from pathlib import Path

import av
import cv2 as cv
import numpy as np
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[2]
os.chdir(ROOT)
TOOLS = ROOT/'tools/execution'
sys.path[:0] = [str(TOOLS/n) for n in ('corona','imprint','dawn')]
DEST = ROOT/'.godot/game-build/execution-media'
os.environ['CORONA_OUT'] = str(DEST/'lord-work')
from lakeline import corrected, Inks, Studio
import crown
from brush328 import make_sheet
from ink327 import brush_audio, W, H, SRC as CLEAN_ENTRY
from compact323 import soundtrack

DAWN = ROOT/'assets/character/execution/dawn'
EDL = json.loads((DAWN/'v309/edit.json').read_text('utf8'))
SOURCE = DAWN/'v333/final/film.mp4'
COUNT = 420+168
CUTS = range(302,344)


def jpg(rgb):
    ok,data=cv.imencode('.jpg',rgb[:,:,::-1],[cv.IMWRITE_JPEG_QUALITY,89])
    assert ok
    return data.tobytes()


def mask(rgba):
    ok,data=cv.imencode('.png',cv.cvtColor(rgba,cv.COLOR_RGBA2BGRA),[cv.IMWRITE_PNG_COMPRESSION,2])
    assert ok
    return data.tobytes()


def entrance(frames, maps):
    # Subtract exposures on black and white. Only the transmitted battlefield
    # changes with gameplay. All dry edges and the ink timing stay in the film.
    sheet=make_sheet()
    # Match film329.render_head. Using the composited v333 here would stamp
    # the demo arena into the pigment as well as the live one underneath.
    with av.open(str(CLEAN_ENTRY)) as src:
        pages=[cv.resize(fr.to_ndarray(format='rgb24'),(W,H),interpolation=cv.INTER_AREA)
               for _,fr in zip(range(3),src.decode(video=0))]
        for i in range(19):
            x=pages[max(0,i-16)]
            sheet.color.fill(0)
            sheet.aged.fill(0)
            black=sheet.frame('B',i-16,x)
            sheet.color.fill(255)
            sheet.aged.fill(255)
            white=sheet.frame('B',i-16,x)
            trans=cv.subtract(white,black)[:,:,1]
            info=np.full((H,W,4),255,np.uint8)
            info[:,:,:3]=trans[:,:,None]
            frames[i]=jpg(cv.resize(black,(1920,1080),interpolation=cv.INTER_CUBIC))
            maps[i]=mask(info)


def impact(frames,maps):
    # v333 water reflection and the matching palette/UV sheet, without the demo foe.
    studio=Studio(1920,1080)
    press=Inks(studio,21,1.)
    try:
        corrected(studio)
        cache={}
        for i in CUTS:
            cut=EDL[i-87]
            k=cut['frame']-280
            assert cut['source']=='ink' and 12<=k<=40
            if k not in cache:
                info=press.frame(k,mode=1)
                cache[k]=jpg(press.frame(k,mode=2)),mask(info)
                print('impact',i,k,np.unique(info[:,:,3]),flush=True)
            frames[i],maps[i]=cache[k]
    finally:
        press.rush.close()


def poster(frames):
    # Remove only the sample card and printed numbers. Retain the header, turn,
    # eye animation and the complete 168-frame loop underneath the live UI.
    original=crown.costume
    def clean(mode):
        path=Path(original(mode))
        code=path.read_text('utf8')
        assert 'float come=' in code and 'r=S(18.,32.,t)' in code
        path.write_text(code.replace('r=S(18.,32.,t)','r=0.')
                         .replace('type.a*S(24.,35.,t)','0.'),'utf8')
        return str(path)
    crown.costume=clean
    refs={}
    with av.open(str(DAWN/'shared/masters/lord.mkv')) as src:
        stream=src.streams.video[0]
        src.seek(int(357/24/stream.time_base),stream=stream)
        for fr in src.decode(stream):
            n=round(fr.time*24)
            if 357<=n<=365: refs[n-341]=fr.to_ndarray(format='rgb24')
            if n>=365: break
    assert len(refs)==9
    art=crown.Crown(1920)
    try:
        for i in range(391,COUNT):
            j=EDL[i-87]['frame'] if i<420 else i-420+36
            frames[i]=jpg(art.frame(j,refs.get(j)))
            if i%32==0: print('poster',i,flush=True)
    finally:
        art.s.gl.release()
        crown.costume=original


def build():
    DEST.mkdir(exist_ok=True,parents=True)
    frames=[None]*COUNT
    maps={}
    impact(frames,maps)
    poster(frames)
    entrance(frames,maps)
    with av.open(str(SOURCE)) as src:
        for i,fr in enumerate(src.decode(video=0),start=-8):
            if i>=391: break
            if i>=0 and frames[i] is None:
                frames[i]=jpg(fr.to_ndarray(format='rgb24'))
    assert set(maps)==set(range(19))|set(CUTS)
    chunks=frames+[maps[n] for n in sorted(maps)]
    with tempfile.TemporaryDirectory(dir=DEST) as tmp:
        d=Path(tmp)
        soundtrack(d)
        brush_audio(d/'paper.wav')
        sr,film=wavfile.read(d/'mix.wav')
        _,paper=wavfile.read(d/'paper.wav')
        assert sr==48000 and len(film)==510*2000
        wavfile.write(d/'dawn.wav',sr,np.vstack([paper[8*2000:],film]))
        with (d/'lord.bin').open('wb') as f:
            f.write(struct.pack('<%dI'%len(chunks),*map(len,chunks)))
            for data in chunks: f.write(data)
        for name in ('lord.bin','dawn.wav'):
            (d/name).replace(DEST/name)
    print('Lord',len(chunks),(DEST/'lord.bin').stat().st_size)


if __name__=='__main__':
    build()
