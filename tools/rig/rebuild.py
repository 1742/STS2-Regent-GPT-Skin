"""Regenerate the approved character exports in isolation and verify the results."""
import filecmp
import json
import shutil
import subprocess
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path('assets/character')
STEPS = (
    'rig/build-v017.mjs --v021',
    'rig/hurt-v022.mjs --v023 --export-only',
    'rig/build-v017.mjs --v040',
    'rig/hurt-v041.mjs',
    'rig/death-v026.mjs --v027 --export-only',
    'rig/death-v026.mjs --v042 --export-only',
    'rig/build-v017.mjs --flat --merchant-v005',
    'game/shop.mjs --merchant-v005',
    'game/rest.mjs . rest-work --v003',
    'game/hands-v003.mjs . hands-work',
)


def inputs():
    manifest = json.loads((ROOT / 'tools/inventory/character.json').read_text('utf8'))
    for group in manifest['groups']:
        for pattern in group['build'] + group['source'] + group['tools']:
            if not (pattern.startswith(('tools/', '.godot/')) or
                    pattern.endswith(('/source/idle.png', '/source/rest.png', '/source/source.png'))):
                continue
            for path in ROOT.glob(pattern):
                if path.is_file():
                    yield path.relative_to(ROOT)


def exports():
    for actor, version, death in (('lord', 'v023', 'v027'), ('astra', 'v041', 'v042')):
        rig = ROOT / SOURCE / actor / 'rig' / version
        for pattern in ('parts/*.png', 'export/regent-study.*'):
            for folder in (rig, rig / 'idle'):
                for item in folder.glob(pattern):
                    if item.suffix != '.import':
                        path = item.relative_to(ROOT)
                        yield path, path
        for ext in ('png', 'atlas', 'json', 'spine-json'):
            path = SOURCE / actor / 'motions/death' / death / 'export' / ('regent-study.' + ext)
            yield path, path
    for ext in ('png', 'atlas', 'spine-json'):
        shop = SOURCE / 'astra/merchant/v005/export' / ('shop.' + ext)
        yield shop, shop
        yield (SOURCE / 'astra/rest-site/v003/export' / ('rest.' + ext),
               Path('rest-work/gpt_regent/rest') / ('rest.' + ext))
    for name in ('point', 'rock', 'paper', 'scissors'):
        yield (SOURCE / 'lord/hands/v003/export' / (name + '.png'),
               Path('hands-work/gpt_regent/hands') / (name + '.sheet'))


def main():
    build = ROOT / 'build'
    build.mkdir(exist_ok=True)
    (build / '.gdignore').touch(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=build, prefix='character-') as temp:
        work = Path(temp)
        for rel in set(inputs()):
            (work / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / rel, work / rel)
        for command in STEPS:
            subprocess.run(['node', *('tools/' + command).split()], cwd=work, check=True)
        pairs = list(exports())
        changed = [str(old) for old, new in pairs
                   if not (work / new).is_file() or
                   not filecmp.cmp(ROOT / old, work / new, shallow=False)]
        if changed:
            raise SystemExit('Missing or changed exports\n' + '\n'.join(changed))
        print('Verified character exports:', len(pairs))


if __name__ == '__main__':
    main()
