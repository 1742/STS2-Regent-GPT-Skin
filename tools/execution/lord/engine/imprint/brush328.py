"""Keep v327 B's ink and timing. Sweep straight through the battle figure."""
from pathlib import Path
import tempfile

import av
import cv2 as cv
import numpy as np

from ink327 import DAWN, SRC, W, H, META, Sheet, writer, ffrun

OUT = DAWN/'v328'
OLD = DAWN/'v327/B.mp4'


def make_sheet():
    sheet = Sheet(reserve_actor=False)
    # Continue the middle pass towards the left edge. Generate these bristles
    # last so the original face, hair and black wash keep their exact texture.
    sweep = sheet.strokes([(-12.6, 2.7, .554, .57, -.136, .453, .205, -.022)], dry=True)
    np.minimum(sheet.vellum['B'], sweep, out=sheet.vellum['B'])
    return sheet


def main():
    OUT.mkdir(exist_ok=True)
    sheet = make_sheet()
    cells = []
    with tempfile.TemporaryDirectory(dir=OUT) as folder:
        silent = Path(folder)/'screen.mp4'
        with av.open(str(SRC)) as src, writer(silent,(W,H)) as put:
            for i,frame in zip(range(120),src.decode(video=0)):
                page=cv.resize(frame.to_ndarray(format='rgb24'),(W,H),interpolation=cv.INTER_AREA)
                for f in range(-24 if i==0 else i,i+1):
                    result=sheet.frame('B',f,page)
                    if f in (-16,-14,-13,-12,-11,-10,-9,-8,-7,-6,-4,-1):
                        cells.append(cv.resize(result,(416,234),interpolation=cv.INTER_AREA))
                    put(result)
        grid=np.vstack([np.hstack(cells[k:k+3]) for k in range(0,12,3)])
        assert cv.imwrite(str(OUT/'steps.jpg'),grid[:,:,::-1],[1,96])
        ffrun('-i',silent,'-i',OLD,'-map','0:v','-map','1:a','-map_metadata',1,
              '-c','copy','-movie_timescale',48000,*META,OUT/'entry.mp4')
    ffrun('-i',OLD,'-i',OUT/'entry.mp4','-filter_complex',
          '[0:v][1:v]hstack,scale=1920:540,split=2[x][y];'
          '[x]trim=end_frame=72,setpts=PTS-STARTPTS[fast];'
          '[y]trim=start_frame=4:end_frame=40,setpts=2*(PTS-STARTPTS),fps=24[slow];'
          '[fast][slow]concat=n=2:v=1:a=0[v]','-map','[v]','-map_metadata',0,'-an',
          '-r',24,'-c:v','libx264','-crf',13,'-preset','fast',*META,OUT/'compare.mp4')


if __name__=='__main__':
    main()
