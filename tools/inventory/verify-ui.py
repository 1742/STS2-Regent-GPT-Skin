"""Rebuild the selected UI, expression panels and scene in a fresh local tree."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RECIPE = json.loads((HERE / 'ui.json').read_text(encoding='utf8'))
SELECT = json.loads((HERE / 'select-sha256.json').read_text(encoding='utf8'))
OUT = ('assets/select/portrait/v002/source/copper-source.png',)
STATIC = ('assets/select/lord/v014/export/background.png',
          'assets/select/lord/v014/export/sanctuary.gdshader',
          'assets/select/astra/', 'assets/ui/map-avatar/')
PREVIEWS = ['design/ui/' + name + '.png' for name in ('battle', 'inline', 'piles')]


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def stage(target):
    expected = set()
    for group in RECIPE['groups']:
        for role in ('tools', 'source', 'build'):
            for pattern in group[role]:
                matches = [f for f in ROOT.glob(pattern) if f.is_file()]
                if not matches:
                    raise FileNotFoundError(pattern)
                for f in matches:
                    if not f.resolve().is_relative_to(ROOT):
                        raise ValueError(pattern)
                    name = f.relative_to(ROOT).as_posix()
                    if name in OUT or ('/export/' in name and not name.startswith(STATIC)):
                        expected.add(name)
                        continue
                    dest = target / name
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copyfile(f, dest)
    return expected


def verify(work):
    expected = stage(work)
    for name in ('select-portrait.cjs', 'select-parts.cjs', 'counters.mjs',
                 'card-costs.mjs', 'inline.mjs', 'piles.mjs'):
        subprocess.run(['node', 'tools/game/' + name], cwd=work, check=True)
    for name in ('daily', 'hp'):
        subprocess.run(['pwsh', '-NoProfile', '-File', f'tools/game/{name}-frames.ps1'],
                       cwd=work, check=True)
    subprocess.run(['pwsh', '-NoProfile', '-File', 'tools/game/daily-frames.ps1',
                    '-Version', 'v009'], cwd=work, check=True)
    subprocess.run(['node', 'tools/game/a2.cjs'], cwd=work, check=True)
    subprocess.run(['node', 'tools/game/select-animated.cjs', 'scene'], cwd=work, check=True)
    scene = work / 'scene'
    generated = {p.relative_to(scene).as_posix(): digest(p)
                 for p in scene.rglob('*') if p.is_file()}
    errors = [name for name in sorted(expected.union(PREVIEWS))
              if not (work / name).is_file() or digest(ROOT / name) != digest(work / name)]
    errors += [name for name in sorted(set(generated) | set(SELECT))
               if generated.get(name) != SELECT.get(name)]
    if errors:
        raise SystemExit('Differences:\n' + '\n'.join(errors))
    print(f'SHA-256 OK: {len(expected)} regenerated files, {len(PREVIEWS)} previews, '
          f'{len(generated)} selection files')


if __name__ == '__main__':
    build = ROOT / 'build'
    if build.resolve() != build:
        raise ValueError(build)
    build.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=build, prefix='verify-ui-') as folder:
        verify(Path(folder))
