"""Mount the versioned Lord inputs in the original compositors' private directory layout."""
import json
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]


def stage(target: Path, cut=True):
    target = target.resolve()
    target.mkdir(parents=True, exist_ok=False)
    name = 'lord-cut' if cut else 'lord'
    recipe = json.loads((ROOT / 'tools/inventory' / (name + '.json')).read_text('utf8'))
    for legacy, selected in recipe['mounts'].items():
        src = (ROOT / selected).resolve()
        dst = (target / legacy).resolve()
        if not src.is_relative_to(ROOT) or not dst.is_relative_to(target):
            raise ValueError((legacy, selected))
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dst)
    ignore = shutil.ignore_patterns('__pycache__', '*.pyc', '*.uid', '*.import')
    shutil.copytree(ROOT / '.godot/lord/py', target / '.godot/lord/py', ignore=ignore)
    engine = HERE / 'engine'
    (target / 'tools/execution').mkdir(parents=True, exist_ok=True)
    shutil.copyfile(engine / 'rock-beetle.mjs', target / 'tools/execution/rock-beetle.mjs')
    for module in engine.iterdir():
        if module.is_dir() and module.name != '__pycache__':
            shutil.copytree(module, target / 'tools/execution' / module.name, ignore=ignore)
    if not cut:
        game = target / 'tools/game'
        game.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(engine / 'export.py', game / 'lord.py')
    return target
