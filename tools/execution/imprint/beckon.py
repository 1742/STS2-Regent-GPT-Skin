"""v321. Screen the K03A to K04 gesture in context and inspect the right hand."""
import cv2 as cv
import numpy as np

from refold import DAWN, contact, read, save, tag
from throughprint import lead

OUT = DAWN / 'v321'


def review(parts):
    for repeat in (1, 2):
        for label, frames in parts:
            for i, frame in enumerate(frames):
                small = cv.resize(frame, (1280, 720), interpolation=cv.INTER_AREA)
                view = tag(small, f'{label}         /         F{i:03}         /         {1/repeat:.1f}x')
                for _ in range(repeat):
                    yield view
        for _ in range(12):
            yield view


def gesture(shot, centers):
    # Native-size detail crops. The camera is never adjusted in the video.
    panels = []
    for n, x, y in centers:
        panels.append(tag(shot[n][y-144:y+144, x-180:x+180], f'F{n:03}'))
    sheet = np.vstack([np.hstack(panels[i:i+4]) for i in range(0, len(panels), 4)])
    assert cv.imwrite(str(OUT/'hand.jpg'), sheet, [cv.IMWRITE_JPEG_QUALITY, 97])


def main():
    opening = lead()
    push = read(DAWN/'v320/rgb/throughprint.mkv')
    shot = read(OUT/'rgb/starcall321.mkv')
    assert len(opening) == 28 and len(push) == len(shot) == 39
    contact(shot, OUT/'contact.jpg')
    gesture(shot, [(0,550,450), (6,520,450), (8,487,514), (10,478,566),
                   (12,446,621), (14,430,663), (16,416,681), (18,404,682),
                   (20,400,678), (24,400,672), (30,400,680), (38,390,682)])
    parts = [('V319    K01A  >  K02', opening),
             ('V320    K02  >  K03A', push),
             ('V321    K03A  >  K04', shot)]
    save(OUT/'joined.mp4', opening + push + shot, 1536, 864)
    save(OUT/'review.mp4', review(parts), 1280, 752)


if __name__ == '__main__':
    main()
