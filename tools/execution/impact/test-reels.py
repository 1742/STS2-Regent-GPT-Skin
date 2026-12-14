"""Check every excerpt and every panel in the two single-screen comparisons.
Run from the project root after cut-reel.mjs and eye-cuts.mjs.
"""
import json
from pathlib import Path

import cv2

from audit import STUDY, frames, digest, reduced

REVIEW = STUDY / 'v012' / 'review'
CUTS = json.loads((REVIEW / 'audit.json').read_text(encoding='utf-8'))["takes"]


def verify(suffix):
    # Cut-reel.mjs remuxes, so no distance tolerance is needed here.
    reel = REVIEW / ('reel' + suffix + '.mp4')
    seen = [digest(im) for im in frames(reel, 516)]
    pos, samples = 0, {}
    for code in 'OABCD':
        data = CUTS[code + suffix]
        length = data['frames'] - 216
        src = Path(data['film'])
        assert len(set(seen[pos:pos+30])) == 30
        pos += 30
        take = samples[code] = {}
        for i, image in enumerate(frames(src.with_name('strike.mp4'), length)):
            assert seen[pos+i] == digest(image), (code, i)
            take[i+146] = reduced(image)
        pos += length
    assert pos == len(seen)
    print(reel.name, pos, 'timestamps, 366 pictures matched', flush=True)

    # The four trials share the opening and the reversal from D. Only the
    # exposures between the first clear view of the eye and the reversal vary.
    def expected(e, f):
        if f <= 193:
            return samples['D'][f]
        if f >= 193+e:
            return samples['D'][f+5-e]
        name = 'OBDC'[e-3]
        return samples[name][CUTS[name+suffix]['eye']+f-193]

    montage = REVIEW / ('eye-cuts' + suffix + '.mp4')
    top, pos, errors = {}, 0, []
    for e in range(3, 7):
        pos += 26
        for f in range(176, 208+e):
            top[pos] = (e, f)
            pos += 1
    assert pos == 250 and len(top) == 146
    for n, image in enumerate(frames(montage, 376, (1440, 810))):
        if n in top:
            errors.append(cv2.absdiff(expected(*top[n]), reduced(image)).mean())
        if n >= 280:
            f = 184 + (n-280)//3
            for j in range(4):
                x, y = 32 + (j%2)*720, 36 + (j//2)*405
                panel = image[y:y+369, x:x+656]
                errors.append(cv2.absdiff(expected(j+3, f), reduced(panel)).mean())
    assert len(errors) == 146 + 4*96 and max(errors) < 9, (montage, max(errors))
    print(montage.name, len(errors), 'sequential and simultaneous images, max deviation',
          round(float(max(errors)), 3), flush=True)


if __name__ == '__main__':
    for tone in ('', '-soft'):
        verify(tone)
