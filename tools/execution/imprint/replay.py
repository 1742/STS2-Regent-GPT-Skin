"""Local, silent projection copy of the H3 take. No interpolation or color effects."""
import subprocess
from pathlib import Path

import av
import cv2 as cv
import numpy as np


ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'assets/character/execution/dawn/v316'
FF = ROOT / '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'


def main():
    with av.open(str(OUT / 'rgb/goldleaf.mkv')) as source:
        frames = [f.to_ndarray(format='bgr24') for f in source.decode(video=0)]
    if len(frames) != 39 or frames[0].shape != (576, 1024, 3):
        raise ValueError('Expected the 39-frame 1024x576 goldleaf master')
    command = [str(FF), '-v', 'error', '-n', '-f', 'rawvideo', '-pix_fmt', 'bgr24',
               '-s', '1024x616', '-framerate', '24', '-i', '-', '-an', '-c:v', 'libx264',
               '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(OUT/'review.mp4')]
    ink = (23, 17, 16)
    gold = (144, 202, 235)
    with subprocess.Popen(command, stdin=subprocess.PIPE) as enc:
        for speed in (1, 1, 2):
            for n, frame in enumerate(frames):
                view = cv.copyMakeBorder(frame, 0, 40, 0, 0, cv.BORDER_CONSTANT, value=ink)
                label = 'V316    /    MINIMAX H3      +      K01A   >   K02'
                cv.putText(view, label, (18, 602), cv.FONT_HERSHEY_DUPLEX, .51, gold, 1, cv.LINE_AA)
                cv.putText(view, f'{1/speed:.1f}x      F{n:03}', (842, 602), cv.FONT_HERSHEY_DUPLEX, .53, gold, 1, cv.LINE_AA)
                cv.line(view, (0,576), (round(1023*n/38),576), gold, 2)
                # A little breathing room between viewings, outside the action.
                enc.stdin.write(view.tobytes() * (speed + (9 if n == 38 else 0)))
        enc.stdin.close()
        if enc.wait():
            raise RuntimeError('Preview encode failed')
    sheets(frames)


def sheets(frames):
    for name, indices, width, columns in (
        ('contact', np.linspace(0, 38, 12).round().astype(int), 448, 3),
        ('break', range(10, 18), 640, 2),
    ):
        panels = []
        height = width * 9 // 16
        for n in indices:
            frame = cv.resize(frames[n], (width, height), interpolation=cv.INTER_AREA)
            row = cv.copyMakeBorder(frame, 0, 26, 0, 0, cv.BORDER_CONSTANT, value=(23, 17, 16))
            cv.putText(row, f'F{n:03}    /    {n/24:.3f} s', (10, height+18),
                       cv.FONT_HERSHEY_DUPLEX, .45, (144, 202, 235), 1, cv.LINE_AA)
            panels.append(row)
        sheet = np.vstack([np.hstack(panels[i:i+columns]) for i in range(0, len(panels), columns)])
        if not cv.imwrite(str(OUT/(name+'.jpg')), sheet, [cv.IMWRITE_JPEG_QUALITY, 95]):
            raise RuntimeError(f'Could not save {name}')


if __name__ == '__main__':
    main()
