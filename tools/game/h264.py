"""Convert the two full game streams into H.264 sections and sparse interaction data."""
import shutil
import struct
import subprocess
import sys
from pathlib import Path

import cv2
import imageio_ffmpeg
import numpy as np


def encode(output, chunks, indices):
    cmd = [
        imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-y', '-f', 'rawvideo',
        '-pix_fmt', 'bgr24', '-s', '1920x1080', '-r', '24', '-i', '-',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16',
        '-profile:v', 'high', '-level:v', '4.1', '-threads', '8', '-g', '48',
        '-movflags', '+faststart', str(output),
    ]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
        for i in indices:
            frame = cv2.imdecode(np.frombuffer(chunks[i], np.uint8), cv2.IMREAD_COLOR)
            if frame is None or frame.shape != (1080, 1920, 3):
                raise ValueError(f'{output}: invalid source image in slot {i}')
            proc.stdin.write(memoryview(frame))
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError(output)
    count, duration = imageio_ffmpeg.count_frames_and_secs(str(output))
    if count != len(indices) or abs(duration - count / 24) > .02:
        raise ValueError(f'{output}: unexpected length {count} frames in {duration} seconds')
    print(output, count, output.stat().st_size, flush=True)


def convert(src, dst, name, slots, intro, total, keep):
    with (src / (name + '.bin')).open('rb') as stream:
        sizes = struct.unpack(f'<{slots}I', stream.read(slots * 4))
        chunks = [stream.read(size) for size in sizes]
        if stream.read(1) or any(len(d) != s for d, s in zip(chunks, sizes)):
            raise ValueError(f'{name}: invalid execution index')
    images = [i for i, data in enumerate(chunks) if data.startswith(b'\xff\xd8')]
    if len(images) != total or max(keep) >= intro:
        raise ValueError(f'{name}: unexpected timeline')
    # FilmQueue inserts the original high-detail contact frames on the game timeline.
    encode(dst / f'{name}.start.mp4', chunks, [i for f, i in enumerate(images[:intro]) if f not in keep])
    encode(dst / f'{name}.loop.mp4', chunks, images[intro:])
    # Preserve all non-video slots and the two JPEG samples used by Astra's gaze compositor.
    for frame, i in enumerate(images):
        if frame not in keep and (name != 'astra' or i not in (304, 319)):
            chunks[i] = b''
    header = struct.pack(f'<{slots}I', *map(len, chunks))
    (dst / (name + '.bin')).write_bytes(header + b''.join(chunks))


if __name__ == '__main__':
    src, dst = map(Path, sys.argv[1:])
    if src.resolve() == dst.resolve():
        raise ValueError('Keep the full execution streams separate from the encoded output')
    dst.mkdir(exist_ok=True, parents=True)
    cv2.setNumThreads(1)
    convert(src, dst, 'astra', 353, 240, 294, set(range(172, 205)))
    convert(src, dst, 'lord', 649, 420, 588, {16, 292, 319, 337, 338, 339, 355, 365, 368, 369})
    shutil.copyfile(src / 'dawn.wav', dst / 'dawn.wav')
