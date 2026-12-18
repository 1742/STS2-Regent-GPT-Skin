"""Build the in-game Lord layers from the pinned v333 film and v332 layers without modifying any masters."""
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools/execution/lord'))
from workspace import stage


def build():
    output = ROOT / '.godot/game-build/execution-media'
    output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output, prefix='lord-') as work:
        project = stage(Path(work) / 'project', cut=False)
        subprocess.run([sys.executable, '-B', 'tools/game/lord.py'], cwd=project, check=True)
        for name in ('lord.bin', 'dawn.wav'):
            (project / '.godot/game-build/execution-media' / name).replace(output / name)


if __name__ == '__main__':
    build()
