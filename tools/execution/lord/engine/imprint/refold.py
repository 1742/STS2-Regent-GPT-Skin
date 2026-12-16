"""Project the K02-first H3 take backwards and compare the distant faces."""
import subprocess

import av
import cv2 as cv
import numpy as np

from replay import ROOT, FF

DAWN = ROOT / 'assets/character/execution/dawn'
OUT = DAWN / 'v317'
GOLD = (153, 204, 237)
INK = (23, 17, 16)


def read(path):
    with av.open(str(path)) as video:
        return [frame.to_ndarray(format='bgr24') for frame in video.decode(video=0)]


def save(path, frames, width, height):
    command = [str(FF), '-v', 'error', '-n', '-f', 'rawvideo', '-pix_fmt', 'bgr24',
               '-s', f'{width}x{height}', '-framerate', '24', '-i', '-', '-an',
               '-c:v', 'libx264', '-crf', '13', '-pix_fmt', 'yuv420p', '-movflags',
               '+faststart', str(path)]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as enc:
        for frame in frames:
            assert frame.shape == (height, width, 3)
            enc.stdin.write(frame.tobytes())
        enc.stdin.close()
        if enc.wait():
            raise RuntimeError(f'Encoding failed for {path}')


def crop(im):
    scale = im.shape[1] / 1536
    x, y, r = [round(v * scale) for v in (425, 213, 72)]
    return cv.resize(im[y-r:y+r, x-r:x+r], (252, 252), interpolation=cv.INTER_CUBIC)


def tag(im, text):
    tagged = cv.copyMakeBorder(im, 0, 32, 0, 0, cv.BORDER_CONSTANT, value=INK)
    cv.putText(tagged, text, (12, im.shape[0]+21), cv.FONT_HERSHEY_DUPLEX, .48, GOLD, 1, cv.LINE_AA)
    return tagged


def review(frames, old, reference):
    target = tag(crop(reference), 'K02     /     ORIGINAL')
    for repeat in (1, 2):
        for i, im in enumerate(frames):
            monitor = np.full((864, 288, 3), INK, dtype=np.uint8)
            monitor[4:288, 18:270] = tag(crop(old[i]), f'V316     /     F{i:03}')
            monitor[290:574, 18:270] = tag(crop(im), f'V317     /     F{i:03}     {1/repeat:.1f}x')
            monitor[576:860, 18:270] = target
            view = np.hstack([im, monitor])
            for _ in range(repeat + (10 if i == len(frames)-1 else 0)):
                yield view


def contact(frames, filename):
    panels = [tag(cv.resize(frames[n], (384, 216), interpolation=cv.INTER_AREA),
                  f'F{n:03}     /     {n/24:.3f} s') for n in [*range(0, 38, 2), 38]]
    sheet = np.vstack([np.hstack(panels[i:i+4]) for i in range(0, len(panels), 4)])
    assert cv.imwrite(str(filename), sheet, [cv.IMWRITE_JPEG_QUALITY, 93])


if __name__ == '__main__':
    reference = cv.imread(str(DAWN/'v314/raw/K02.png'))
    frames = read(OUT/'rgb/refold.mkv')[::-1]
    assert len(frames) == 39
    contact(frames, OUT/'contact.jpg')
    save(OUT/'unfold.mp4', frames, 1536, 864)
    old = read(DAWN/'v316/rgb/goldleaf.mkv')
    save(OUT/'review.mp4', review(frames, old, reference), 1824, 864)
