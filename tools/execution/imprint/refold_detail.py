"""Optional K02 detail pass for the v317 reverse take, after refold.py."""
from refold import DAWN, OUT, cv, np, crop, read, save, tag


def composite(frames, reference):
    # This take is locked off. Register the printed bangs and face only.
    # The paper's lower edge crosses the head on frames 23 through 27.
    ref = cv.resize(reference, (1536, 864), interpolation=cv.INTER_AREA)
    y, x = np.mgrid[177:266, 373:478]
    edge = [(235, .10), (220, .035), (207, .025), (193, -.015), (185, .02)]
    fixed = frames.copy()
    for n in range(23, 39):
        dx = np.interp(n, [23,25,28], [0,1,0])
        dy = np.interp(n, [23,28,31,35,38], [2,2,1,1,0])
        r = ((x-426-dx)/44)**2 + ((y-222-dy)/40)**2
        mix = np.clip((1.12-r)/.62, 0, 1)
        if n-23 < len(edge):
            low, slope = edge[n-23]
            mix *= np.clip((y-low-slope*(x-425))/4, 0, 1)
        alpha = (mix*mix*(3-2*mix))[..., None]
        patch = cv.remap(ref, (x-dx).astype('f'), (y-dy).astype('f'), cv.INTER_CUBIC)
        fixed[n] = frames[n].copy()
        roi = fixed[n][177:266, 373:478]
        roi[:] = np.rint(roi*(1-alpha) + patch*alpha).astype('uint8')
    return fixed


if __name__ == '__main__':
    ref = cv.imread(str(DAWN/'v314/raw/K02.png'))
    new = read(OUT/'rgb/refold.mkv')[::-1]
    old = read(DAWN/'v316/rgb/goldleaf.mkv')
    fixed = composite(new, ref)
    save(OUT/'detail.mp4', fixed, 1536, 864)
    rows = []
    for label, frames in [('V316',old), ('V317',new), ('V317 + K02',fixed)]:
        panels = [tag(crop(frames[n]), f'{label}    F{n:03}') for n in (24,25,27,31,38)]
        rows.append(np.hstack(panels+[tag(crop(ref), 'K02')]))
    assert cv.imwrite(str(OUT/'detail.jpg'), np.vstack(rows), [cv.IMWRITE_JPEG_QUALITY, 96])
