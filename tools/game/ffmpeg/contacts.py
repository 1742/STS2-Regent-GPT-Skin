"""Build optional smaller contact JPEGs without touching the original sparse streams."""
import argparse
import json
from pathlib import Path
import struct
import sys
import tempfile

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
WORK = ROOT / '.godot/game-build'
SOURCES = {
    'astra': (353, range(172,205)),
    'lord': (649, (16,292,319,337,338,339,355,365,368,369)),
}


def unpack(path, count):
    with path.open('rb') as f:
        sizes = struct.unpack(f'<{count}I', f.read(4*count))
        data = [f.read(n) for n in sizes]
        if f.read(1) or any(len(c)!=n for c,n in zip(data,sizes)):
            raise ValueError(f'Invalid execution stream: {path}')
        return data


def decode(data):
    image = cv2.imdecode(np.frombuffer(data,np.uint8), cv2.IMREAD_COLOR)
    if image is None or image.shape != (1080,1920,3):
        raise ValueError('Expected 1080p contact frame')
    return image


def compact(jpeg, data, folder):
    # Stay in the original Y/Cb/Cr sampling grid. No RGB round trip or
    # extra subsampling of the 4:4:4 frames around Astra's impact.
    src, dst = folder/'source.jpg', folder/'candidate.jpg'
    src.write_bytes(data)
    d = jpeg.read_dct(str(src))
    qt = d.qt.astype(np.int32)
    limit = 8 if d.Y.shape == d.Cb.shape else 6
    steps = qt * np.maximum(limit//qt,1)
    # Retain DC and the first horizontal, vertical and diagonal coefficients.
    steps[:,:2,:2] = qt[:,:2,:2]
    for i,plane in enumerate((d.Y,d.Cb,d.Cr)):
        table = d.quant_tbl_no[i]
        raw = plane * qt[table]
        plane[:] = np.rint(raw / steps[table])
        omit = np.abs(raw) <= (limit if i==0 else limit*0.75)
        omit[:,:,:2,:2] = False
        plane[omit] = 0
    d.qt[:] = steps
    d.write_dct(str(dst),flags=['+OPTIMIZE_CODING'])
    candidate = dst.read_bytes()
    a,b = decode(data),decode(candidate)
    psnr = cv2.PSNR(a,b)
    peak = int(cv2.absdiff(a,b).max())
    # These guards apply to this experiment only. Keep the source on regression.
    accepted = len(candidate)<len(data) and psnr>=42.5 and peak<=32
    return candidate if accepted else data, dict(accepted=accepted,psnr=psnr,peak=peak)


def build(src, dest, samples):
    sys.path.insert(0,str(ROOT/'build/contacts/py'))
    import jpeglib
    if jpeglib.__version__!='1.0.2' or jpeglib.version.get()!='6b':
        raise ValueError('Use jpeglib 1.0.2 with libjpeg 6b')
    if src.resolve()==dest.resolve():
        raise ValueError('Keep original contact streams')
    cv2.setNumThreads(1)
    dest.mkdir(parents=True,exist_ok=True)
    rows=[]
    if samples:
        view = samples/'view'
        view.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest) as tmp:
        for name,(count,frames) in SOURCES.items():
            original = unpack(src/(name+'.bin'),count)
            chunks = original.copy()
            slots = {f:f+27+min(f-159,30) if name=='astra' else f for f in frames}
            expected = set(slots.values()) | ({304,319} if name=='astra' else set())
            if {i for i,c in enumerate(chunks) if c.startswith(b'\xff\xd8')}!=expected:
                raise ValueError('Unexpected contact or gaze slots in '+name)
            for frame,i in slots.items():
                chunks[i],metrics = compact(jpeglib,original[i],Path(tmp))
                rows.append(dict(actor=name,frame=frame,slot=i,before=len(original[i]),after=len(chunks[i]),**metrics))
                if samples:
                    for key,blob in [('original',original[i]),('compact',chunks[i])]:
                        path=samples/key/f'{name}-{frame}.dat'
                        path.parent.mkdir(exist_ok=True,parents=True)
                        path.write_bytes(blob)
                        (view/f'{key}-{name}-{frame}.jpg').write_bytes(blob)
            target = dest/(name+'.bin')
            candidate = Path(tmp)/target.name
            candidate.write_bytes(struct.pack(f'<{count}I',*map(len,chunks))+b''.join(chunks))
            check = unpack(candidate,count)
            if check!=chunks or any(check[i]!=c for i,c in enumerate(original) if i not in slots.values()):
                raise ValueError('Unexpected non-contact changes')
            candidate.replace(target)
    (dest/'contacts.json').write_text(json.dumps(rows,indent=2))
    if samples:
        template = Path(__file__).with_suffix('.html').read_text(encoding='utf-8')
        (view/'index.html').write_text(template.replace('/*ROWS*/[]',json.dumps(rows)),encoding='utf-8')
    print(len(rows),'frames,',sum(r['accepted'] for r in rows),'smaller,',
          sum(r['before']-r['after'] for r in rows),'bytes saved')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--source',type=Path,default=WORK/'execution-h264')
    parser.add_argument('--dest',type=Path,default=WORK/'execution-contacts')
    parser.add_argument('--samples',type=Path)
    args=parser.parse_args()
    build(args.source,args.dest,args.samples)
