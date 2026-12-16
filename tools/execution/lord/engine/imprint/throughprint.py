"""v320. Screen the first forward H3 pass through the paper opening after v319."""
import cv2 as cv
import numpy as np

from continuous import CURRENT
from refold import DAWN, GOLD, INK, contact, read, save, tag
from rupture import restore_detail

OUT = DAWN / 'v320'


def lead():
    # Reuse v319 directions and its small-face pass before MP4 compression.
    src = restore_detail(read(DAWN/'v318/rgb/rupture.mkv')[::-1])
    return [src[i] for i in CURRENT]


def screening(lead_in, take):
    for speed in (1, 2):
        for part, frames in [('V319    /    K01A  >  K02', lead_in),
                             ('V320    /    K02  >  K03A', take)]:
            for n, image in enumerate(frames):
                frame = cv.resize(image, (1280, 720), interpolation=cv.INTER_AREA)
                frame = cv.copyMakeBorder(frame, 0, 40, 0, 0, cv.BORDER_CONSTANT, value=INK)
                cv.putText(frame, part, (18,747), cv.FONT_HERSHEY_DUPLEX, .58, GOLD, 1, cv.LINE_AA)
                cv.putText(frame, f'{1/speed:.1f}x       F{n:03}', (1080,747),
                           cv.FONT_HERSHEY_DUPLEX, .58, GOLD, 1, cv.LINE_AA)
                for _ in range(speed):
                    yield frame
        for _ in range(12):
            yield frame


def faces(opening, shot):
    # Identical magnification throughout. Pan only to follow the push-in.
    centers = [(0,425,213),(6,427,215),(11,450,215),(15,467,208),(18,486,205),
               (21,526,195),(23,546,195),(25,566,187),(27,587,180),(31,636,171),(38,660,166)]
    def panel(im, x, y, label):
        crop = im[y-105:y+105, x-105:x+105]
        return tag(cv.resize(crop,(280,280),interpolation=cv.INTER_CUBIC), label)
    cells = [panel(opening[-1],425,213,'V319    F027')]
    cells += [panel(shot[n],x,y,f'V320    F{n:03}') for n,x,y in centers]
    sheet = np.vstack([np.hstack(cells[i:i+4]) for i in range(0,12,4)])
    assert cv.imwrite(str(OUT/'faces.jpg'),sheet,[cv.IMWRITE_JPEG_QUALITY,96])


def main():
    opening = lead()
    shot = read(OUT/'rgb/throughprint.mkv')
    assert len(opening) == 28 and len(shot) == 39
    assert opening[0].shape == shot[0].shape == (864, 1536, 3)
    contact(shot, OUT/'contact.jpg')
    faces(opening, shot)
    save(OUT/'joined.mp4', opening + shot, 1536, 864)
    save(OUT/'review.mp4', screening(opening, shot), 1280, 760)


if __name__ == '__main__':
    main()
