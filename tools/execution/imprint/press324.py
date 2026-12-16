"""v324. Two short compositing tests over a frozen battle, with v323 playing underneath."""
from pathlib import Path
import tempfile

import av
import cv2 as cv
import numpy as np

from rejoin322 import DAWN, META, ffrun, writer

OUT = DAWN/'v324'
SRC = DAWN/'v323/final/film.mp4'
W, H = 1536, 864
Y, X = np.mgrid[:H, :W].astype('f')
X /= W
Y /= H
GOLD = np.float32([255,207,124])
INK = np.float32([12,9,17])
RULING = np.sin(1150*Y+275*X+31*np.sin(4*X+Y*2))
STRIPE = np.sin(1860*X+130*Y)
AXIS = .776 - .009*X


def ramp(x):
    x = np.clip(x, 0, 1)
    return x*x*(3-2*x)


def mix(a, b, matte):
    return a+(b-a)*matte[..., None]


def foil(picture, d, width):
    return mix(picture, GOLD, ramp((width-np.abs(d))/.0013+.5))


def star(f, battle, page, etched):
    # The window initially frames the battle palm. Its last tip meets the
    # printed star, which is lower than the hand in this battle capture.
    r = [3.48, 2.49, 1.74, 1.14, .76, .49, .285, .135, .044][f+8]
    s = ramp(np.float32((f+5)/5))
    x, y = .274-.032*s, .462+.311*s
    u = np.abs(X-x)*W/H
    v = np.abs(Y-y)
    d = (np.sqrt(u)+np.sqrt(v))**2-r
    # Convert the implicit contour to near-constant screen-space stroke widths.
    gy, gx = np.gradient(d)
    d = d/(H*np.maximum(.00001, np.hypot(gx, gy)))
    h = ramp((d+.12+.022*RULING)/.11)
    base = mix(battle, etched, h)
    if f > -5:
        # Keep the palm inside the travelling aperture as it moves down.
        # Only the shrinking window samples this view. The print stays fixed.
        scale = 1+.55*s
        base = cv.remap(base, ((X-x)/scale+.274)*W, ((Y-y)/scale+.462)*H,
                        cv.INTER_LINEAR, borderMode=cv.BORDER_REPLICATE)
        base = mix(base, INK, np.float32(.74*float(s)**4))
    art = mix(base, page, ramp(.5+d/.0017))
    art = foil(art, d+.008, .00075)
    return foil(art, d, .0022)


def press(f, battle, page, etched):
    # Wrap around the sword line. Broad ink fronts are separated by a few
    # long tapered cuts, with much finer hatching at the transferring edge.
    h = AXIS-Y
    g = np.abs(h)
    phase = X*2.8+g*3.2
    band = h+.086*np.sin(phase)-.15*X
    stroke = .036*np.sin(41*band)+.019*np.sin(93*band+.41)+.008*np.sin(180*band)
    edge = 1.28-.182*(f+5)
    d = X-edge+.30*(.42-g)+stroke
    # The blade runs ahead of the portrait. The city is picked out vertically.
    blade = np.maximum(g-.041, (edge-.38-X)*.35+.63*g+.008*RULING)
    d = np.where(h < -.03, X-edge+.15-1.08*g+.021*STRIPE, d)
    d = np.maximum(d, -blade*3.4)
    d = np.maximum(d, X-edge+.27-g*4.4)
    fringe = ramp((d+.26+.035*RULING)/.17)
    paper = mix(battle, etched, fringe)
    ink = ramp((d+.105+.028*RULING)/.065)
    paper = mix(paper, INK, ink*.94)
    # Gold only catches the incised lines on the ragged border.
    mark = ramp((RULING-.65)*4)*ramp((d+.14)/.08)*ramp((.028-d)/.055)
    paper = mix(paper, GOLD, mark*.72)
    art = mix(paper, page, ramp(.5+(d+.012*RULING)/.003))
    line = ramp((X-edge+.59)/.34)*ramp((edge+.13-X)/.3)
    return mix(art, GOLD, line*ramp((.0028-g)/.0019))


def study(which, frames, battle, etched):
    start, end = (-8,0) if which == 'A' else (-5,4)
    op = star if which == 'A' else press
    for i in range(-24, 96):
        if i < start:
            yield battle
        elif i <= end:
            result = op(i,battle,frames[max(0,i)].astype('f'),etched)
            yield np.clip(result+.5,0,255).astype('uint8')
        else:
            yield frames[i]


def main():
    OUT.mkdir(exist_ok=True)
    src = cv.imread(str(DAWN/'v314/cuts/F000.png'))
    battle = cv.resize(src[:,:,::-1], (W,H), interpolation=cv.INTER_AREA)
    luma = cv.cvtColor(battle,cv.COLOR_RGB2GRAY).astype('f')
    etched = mix(INK,GOLD,ramp((luma-22+10*RULING)/188))
    with av.open(str(SRC)) as v:
        frames = []
        for image in v.decode(video=0):
            frames.append(cv.resize(image.to_ndarray(format='rgb24'), (W,H), interpolation=cv.INTER_AREA))
            if len(frames)==96:
                break
    strips = []
    for label, keys in [('A', [-8,-6,-5,-4,-3,-2,-1,0]), ('B', [-5,-4,-3,-2,-1,0,1,2])]:
        with tempfile.TemporaryDirectory(dir=OUT) as folder:
            video = Path(folder)/'proof.mp4'
            with writer(video,(W,H)) as put:
                cells = []
                for i, frame in enumerate(study(label,frames,battle,etched), -24):
                    if i in keys:
                        cells.append(cv.resize(frame,(384,216),interpolation=cv.INTER_AREA))
                    put(frame)
            strips += [np.hstack(cells[:4]),np.hstack(cells[4:])]
            ffrun('-i', video, '-i', SRC, '-map', '0:v', '-map', '1:a', '-map_metadata', 1,
                  '-af', 'adelay=1000|1000', '-t', 5, '-c:v', 'copy', '-c:a', 'aac',
                  '-b:a', '256k', *META, OUT/(label+'-entry.mp4'))
    assert cv.imwrite(str(OUT/'steps.jpg'),np.vstack(strips)[:,:,::-1],[1,95])


if __name__ == '__main__':
    main()
