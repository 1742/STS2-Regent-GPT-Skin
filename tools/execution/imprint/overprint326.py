"""v326. Lay the bright ink of K01 directly on the battlefield, then let its black fill in."""
import tempfile
from pathlib import Path

import av
import cv2 as cv
import numpy as np

from rejoin322 import DAWN, META, ffrun, writer

OUT = DAWN/'v326'
SRC = DAWN/'v323/final/film.mp4'
W, H = 1920, 1080
cv.setNumThreads(4)


def smooth(t):
    t = np.clip(t,0,1)
    return t*t*(3-2*t)


class Overprint:
    def __init__(self):
        image = cv.imread(str(DAWN/'v314/cuts/F000.png'))
        assert image.shape == (H,W,3)
        self.game = cv.cvtColor(image,cv.COLOR_BGR2RGB)
        self.color = self.game.astype('f')
        y,x = np.mgrid[:H,:W].astype('f')
        lum = cv.cvtColor(image,cv.COLOR_BGR2GRAY).astype('f')
        # Only isolate the actor in this particular still, leaving the HP strip behind.
        cut = smooth((lum-34)/22)*((x>355)&(x<558)&(y>417)&(y<736))
        cut[(x>530)&(y>580)] = 0  # Bright blades of grass beside the skirt.
        self.actor = cv.GaussianBlur(cut,(5,5),.8)
        self.tone = lum[...,None]*np.float32([1.15,1.01,.88])
        x /= W
        y /= H
        self.field = smooth((.59-x)/.31)*smooth((.79-y)/.16)*smooth((y-.05)/.17)
        self.hud = np.maximum(smooth((y-.665)/.025),smooth((.14-y)/.065))
        # The sword is already part of the print. Reveal its edge slightly ahead
        # of the rest of the image without adding a second moving blade.
        self.offset = x + .095*np.cos(6.3*y+2*x) + .15*np.exp(-np.square((y-.772+.009*x)/.031))
        self.grain = .015*np.sin(920*x+511*y)*np.sin(910*y-332*x)

    def draw(self,f,page):
        if f < -4:
            return self.game
        if f >= 7:
            return page
        ink = page.astype('f')
        tint = smooth((f+5)/5)
        ground = self.color+(self.tone-self.color)*tint
        # Darken the HUD and opposing side first. Hold the battle silhouette in
        # the negative space until the real specular glint approaches her.
        fall = 1-smooth((f+5)/7)
        field = fall+(1-fall)*self.field*(1-smooth((f+2)/7))*.54
        keep = (1-smooth((f-1)/6))*(1-.11*tint)
        field *= 1-self.hud*smooth((f+5)/3.5)
        ground *= (field+(keep-field)*self.actor)[...,None]
        # Screen the ivory and gold, preserving the opaque details in the face.
        show = smooth((self.offset+self.grain+.28*(f+4)-.75)/.52)
        density = smooth((ink[:,:,0]-3)/115)*show
        # Keep the figure in front of the long white hair until both images
        # share the same paper tone, then let the hair take over its silhouette.
        front = (self.actor*keep)[...,None]
        result = ground*(1-density[...,None]*(1-front))+ink*show[...,None]*(1-front)
        return np.clip(result+.5,0,255).astype('uint8')


def main():
    OUT.mkdir(exist_ok=True)
    layer = Overprint()
    keys = [-5,-4,-3,-2,-1,0,1,3,4,5,7,10]
    cells = []
    with tempfile.TemporaryDirectory(dir=OUT) as folder:
        head = Path(folder)/'entry.mp4'
        with av.open(str(SRC)) as src,writer(head,(W,H),crf=12) as put:
            for i,frame in zip(range(132),src.decode(video=0)):
                page = frame.to_ndarray(format='rgb24')
                for f in range(-24 if not i else i,i+1):
                    image = layer.draw(f,page)
                    put(image)
                    if f in keys:
                        cells.append(cv.resize(image,(448,252),interpolation=cv.INTER_AREA))
                    if f==1:
                        assert cv.imwrite(str(OUT/'together.jpg'),image[:,:,::-1],[1,96])
                        small = cv.resize(image,(896,504),interpolation=cv.INTER_AREA)
                        assert cv.imwrite(str(OUT/'preview.jpg'),small[:,:,::-1],[1,96])
        ffrun('-i',head,'-i',SRC,'-map','0:v','-map','1:a','-map_metadata',1,
              '-af','adelay=1000|1000','-t','6.5','-c:v','copy','-c:a','aac',
              '-b:a','288k','-movie_timescale',48000,*META,OUT/'entry.mp4')
        ffrun('-i',head,'-i',SRC,'-map','0:v','-map_metadata',1,'-an',
              '-vf','trim=end_frame=56,setpts=2*PTS,fps=24,scale=1280:720',
              '-c:v','libx264','-crf',13,*META,OUT/'slow.mp4')
    board = np.vstack([np.hstack(cells[k:k+3]) for k in range(0,12,3)])
    assert cv.imwrite(str(OUT/'steps.jpg'),board[:,:,::-1],[1,96])


if __name__ == '__main__':
    main()
