"""v319. Cut through the glint and keep the advancing paper edge in motion."""
import cv2 as cv
import numpy as np

from refold import DAWN, GOLD, INK, read, save, tag
from rupture import restore_detail


OUT = DAWN / 'v319'
# Zero-based indices in the K01A -> K02 projection, before the old trim.
PREVIOUS = [*range(15), 17, 20, 23, *range(24, 39)]
CURRENT = [*range(14), 24, *range(26, 39)]


def compare(frames):
    small = [cv.resize(f, (896, 504), interpolation=cv.INTER_AREA) for f in frames]
    for repeat in (1, 1, 2):
        for t in range(len(PREVIOUS) + 9):
            row = np.full((552, 1792, 3), INK, np.uint8)
            for x, version, indices in [(0, 'V318', PREVIOUS), (896, 'V319', CURRENT)]:
                i = min(t, len(indices)-1)
                row[:504, x:x+896] = small[indices[i]]
                state = f'{1/repeat:.1f}x' if t < len(indices) else 'HOLD'
                cv.putText(row, f'{version}    /    {state}      F{i:03}', (x+20,534),
                           cv.FONT_HERSHEY_DUPLEX, .60, GOLD, 1, cv.LINE_AA)
                cv.line(row, (x,504), (x+round(895*i/(len(indices)-1)),504), GOLD, 2)
            for _ in range(repeat):
                yield row


if __name__ == '__main__':
    frames = restore_detail(read(DAWN/'v318/rgb/rupture.mkv')[::-1])
    assert len(frames) == 39 and frames[0].shape == (864, 1536, 3)
    OUT.mkdir(exist_ok=True)
    save(OUT/'cut.mp4', (frames[i] for i in CURRENT), 1536, 864)
    save(OUT/'compare.mp4', compare(frames), 1792, 552)
    tiles = [tag(cv.resize(frames[i], (416,234), interpolation=cv.INTER_AREA),
                 f'V319   F{t:02}     /     SOURCE   F{i:02}')
             for t,i in enumerate(CURRENT) if 9 <= t <= 20]
    sheet = np.vstack([np.hstack(tiles[i:i+4]) for i in (0,4,8)])
    assert cv.imwrite(str(OUT/'seam.jpg'), sheet, [cv.IMWRITE_JPEG_QUALITY, 95])
