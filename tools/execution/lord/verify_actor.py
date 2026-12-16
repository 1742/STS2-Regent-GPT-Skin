"""Rebuild the transparent Lord plate from the archived take and compare all four channels."""
import os
import shutil
from pathlib import Path
import subprocess
import sys
import tempfile

import av
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SOURCE = ROOT / 'assets/execution/lord/v332/source'


def verify():
    folder = ROOT / 'build'
    folder.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=folder, prefix='lord-key-') as tmp:
        work = Path(tmp)
        # The original compositor names this take in its own source layout.
        src = work / 'assets/character/execution/dawn/v302'
        src.mkdir(parents=True)
        shutil.copyfile(SOURCE / 'v302/seedance-2.5.mp4', src / 'seedance-2.5.mp4')
        subprocess.run([sys.executable, '-B', HERE / 'engine/corona/retake.py'],
                       cwd=work, env=dict(os.environ, CORONA_OUT=str(work)), check=True)
        with av.open(str(work / 'actor.mkv')) as new, av.open(str(SOURCE / 'v304/actor.mkv')) as old:
            count = 0
            for a, b in zip(new.decode(video=0), old.decode(video=0), strict=True):
                if a.time != b.time or not np.array_equal(a.to_ndarray(format='bgra'), b.to_ndarray(format='bgra')):
                    raise ValueError(f'Exposure or BGRA mismatch at frame {count}')
                count += 1
            if count != 121:
                raise ValueError(count)
            print(f'Lord actor: {count} timestamps and BGRA frames identical')


if __name__ == '__main__':
    verify()
