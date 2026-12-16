"""Render the K01A to K02 projection copy and a matched v317/v318 comparison."""
import cv2 as cv
import numpy as np

from refold import DAWN, GOLD, INK, contact, crop, read, save, tag

OUT = DAWN / 'v318'


def restore_detail(frames):
    """Protect the moving gold edge and its shadow as the face appears."""
    ref = cv.resize(cv.imread(str(DAWN/'v314/raw/K02.png')), (1536,864), interpolation=cv.INTER_AREA)
    y, x = np.mgrid[177:266,373:478]
    # Registration against the uncovered head stays within one pixel.
    patch = ref[177:266,373:478].astype('f')
    mask = np.clip((1.12-((x-426)/44)**2-((y-222)/40)**2)/.62, 0, 1)
    result = frames.copy()
    for n in range(26,39):
        target = frames[n][177:266,373:478].astype('f')
        mix = mask.copy()
        if n < 30:
            # The torn flap moves from the left eye to the hair ornament.
            limit = (422, 433, 441, 458)[n-26]
            mix *= np.clip((limit + .23*(y-225) - x)/8, 0, 1)
        gain = cv.GaussianBlur(target, (0,0), 5)/np.maximum(cv.GaussianBlur(patch,(0,0),5), 18)
        relit = patch*np.clip(gain,0,1.03) if n < 30 else patch
        alpha = (mix*mix*(3-2*mix))[...,None]
        result[n] = frames[n].copy()
        result[n][177:266,373:478] = np.clip(target+(relit-target)*alpha+.5,0,255).astype('uint8')
    return result


def edit(frames):
    result = restore_detail(frames)
    rows = []
    for name, sequence in [('H3',frames),('K02 DETAIL', result)]:
        panels = [tag(crop(sequence[i]), f'{name}    F{i:03}') for i in [26,27,28,29,31,38]]
        rows.append(np.hstack(panels))
    assert cv.imwrite(str(OUT/'faces.jpg'), np.vstack(rows), [cv.IMWRITE_JPEG_QUALITY, 96])
    # Shorten the plateau around the guide, leaving the two fast motions intact.
    return [result[i] for i in [*range(15),17,20,23,*range(24,39)]]


def compare(before, after):
    """Show the two unretouched outputs on identical clocks with no interpolation."""
    small = [[cv.resize(frame, (896, 504), interpolation=cv.INTER_AREA) for frame in take]
             for take in (before, after)]
    for repeats in (1, 2):
        for n, pair in enumerate(zip(*small)):
            sheet = cv.copyMakeBorder(np.hstack(pair), 0, 48, 0, 0, cv.BORDER_CONSTANT, value=INK)
            for i, label in enumerate(('V317    /    K01A   >   K02', 'V318    /    K01A   >   RUPTURE   >   K02')):
                cv.putText(sheet, label, (18+i*896, 534), cv.FONT_HERSHEY_DUPLEX, .58, GOLD, 1, cv.LINE_AA)
            cv.putText(sheet, f'{1/repeats:.1f}x    /    F{n:03}', (1600, 534),
                       cv.FONT_HERSHEY_DUPLEX, .58, GOLD, 1, cv.LINE_AA)
            for _ in range(repeats + (10 if n == 38 else 0)):
                yield sheet


if __name__ == '__main__':
    old = read(DAWN/'v317/rgb/refold.mkv')[::-1]
    new = read(OUT/'rgb/rupture.mkv')[::-1]
    assert len(old) == len(new) == 39
    assert old[0].shape == new[0].shape == (864, 1536, 3)
    contact(new, OUT/'contact.jpg')
    save(OUT/'reveal.mp4', new, 1536, 864)
    save(OUT/'compare.mp4', compare(old, new), 1792, 552)
    save(OUT/'cut.mp4', edit(new), 1536, 864)
