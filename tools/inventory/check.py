"""Expand the current recipe, fingerprint it, or copy build inputs to a fresh workspace."""
import argparse
import hashlib
import json
import re
import shutil
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
LOCK = HERE / 'files.sha256'
RECIPES = ('project', 'character', 'vfx', 'cards', 'ui', 'execution', 'astra', 'lord', 'lord-cut')
ROLES = ('build', 'source', 'tools', 'preview')
PERMANENT = 'assets/character/execution/dawn/v156/'
# SHA-256 of the sorted path and content digest rows in the original permanent archive.
V156_DIGEST = '0e03eb3b21f4da0a1a919ce3dd008f0142c0a99de5ed6869f941ef74e8a86d5a'


def read(path):
    return json.loads(path.read_text('utf-8-sig'))


def expand():
    project = read(HERE / 'project.json')
    version = project['version']
    build_version = project.get('build_version', version)
    for name in ('GPTRegent', 'GPTRegentCards', 'GPTRegentUI', 'GPTRegentText'):
        manifest = ROOT / 'src' / name / (name + '.json')
        info = read(manifest)
        if (info['version'] != build_version or info['id'] != name or info['dependencies']
                or info['affects_gameplay'] or not info['has_pck'] or not info['has_dll']):
            raise ValueError(f'Invalid standalone manifest for {name} build {build_version}')
        if not (ROOT / 'assets/ui/mod-icons' / (name + '.png')).is_file():
            raise FileNotFoundError(f'Missing mod icon for {name}')
    current = read(ROOT / 'assets/catalog.json')['current']
    if current['version'] != version or current['package'] != f'dist/{version}/GPTRegent-{version}.zip':
        raise ValueError(f'assets/catalog.json does not match {version}')
    groups = {}
    files = {}
    for name in RECIPES:
        recipe = HERE / (name + '.json')
        data = read(recipe)
        if data['version'] != version:
            raise ValueError(f'{recipe} does not match {version}')
        files[recipe.relative_to(ROOT).as_posix()] = {'recipe'}
        for group in data['groups']:
            key = group['id']
            if key in groups:
                raise ValueError(f'Duplicate group {key}')
            groups[key] = group
            if name == 'cards' and key == 'cards':
                group['source'] = [c['source'] for c in data['cards']]
            for role in ROLES:
                for pattern in group.get(role, []):
                    if Path(pattern).anchor or '..' in Path(pattern).parts:
                        raise ValueError(pattern)
                    paths = [p for p in ROOT.glob(pattern) if p.is_file()
                             and '__pycache__' not in p.parts and p.suffix not in ('.pyc', '.uid', '.import')]
                    if not paths:
                        raise FileNotFoundError(f'{key}.{role}: {pattern}')
                    for p in paths:
                        if not p.resolve().is_relative_to(ROOT):
                            raise ValueError(p)
                        rel = p.relative_to(ROOT).as_posix()
                        files.setdefault(rel, set()).add(role)
                        if key == 'cards' and role == 'source':
                            files[rel].add('portraits')
        if name == 'cards':
            check_cards(data['cards'], files)
        if name in ('lord', 'lord-cut'):
            role = 'build' if name == 'lord' else 'source'
            for output, selected in data['mounts'].items():
                dest = Path(output)
                if (dest.anchor or '..' in dest.parts or dest.parts[:1] != ('assets',)
                        or role not in files.get(selected, set())):
                    raise ValueError(f'Invalid {name} input: {output} <- {selected}')
    if sum(k.startswith(PERMANENT) for k in files) != 789:
        raise ValueError('Check Lord v156 against its permanent backup before proceeding')
    print(f'GPTRegent build {build_version} | release {version} | {len(groups)} groups | {len(files)} files')
    for role in ROLES:
        names = [k for k, roles in files.items() if role in roles]
        size = sum((ROOT / k).stat().st_size for k in names)
        print(f'{role:8} {len(names):5} files  {size / 2**20:9.2f} MiB')
    return files


def check_cards(cards, files):
    if (len(cards) != 95 or len({c['source'] for c in cards}) != 95
            or len({c['id'] for c in cards}) != 95 or len({c['frame'] for c in cards}) != 95):
        raise ValueError('Expected 95 distinct card IDs, originals and frame captures')
    for c in cards:
        if ('portraits' not in files[c['source']] or
                Path(c['source']).parts[-4:] != (c['id'], c['version'], 'source', 'art.png') or
                'design/cards/frames/' + c['frame'] not in files):
            raise ValueError(c['source'])
    expected = {f"assets/cards/game/{c['id']}.{size}.webp" for c in cards for size in ('big', 'small')}
    if expected != {k for k in files if k.startswith('assets/cards/game/')}:
        raise ValueError('Card export names differ from the 95 selected IDs')


def sha(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def object_path(backup, digest):
    if not re.fullmatch('[0-9a-f]{64}', digest):
        raise ValueError(digest)
    return backup.parent / 'objects' / digest[:2] / digest


def publish(path, write, digest):
    """Verify a separate file before making it visible."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        tmp = Path(stream.name)
    try:
        write(tmp)
        if sha(tmp) != digest:
            raise ValueError(f'Input changed or copy failed: {path}')
        tmp.replace(path)
    finally:
        tmp.unlink(missing_ok=True)


def snapshot(hashes):
    version = read(ROOT / 'src/GPTRegent/GPTRegent.json')['version']
    if not re.fullmatch(r'[0-9]+(?:[.][0-9]+)+', version):
        raise ValueError(version)
    backup = ROOT / 'backups' / version
    seen = set()
    added = 0
    for name, digest in hashes.items():
        if digest in seen:
            continue
        dest = object_path(backup, digest)
        if dest.exists():
            if sha(dest) != digest:
                raise ValueError(f'Corrupt backup object: {dest}')
        else:
            publish(dest, lambda tmp: shutil.copyfile(ROOT / name, tmp), digest)
            added += dest.stat().st_size
        seen.add(digest)
    data = ''.join(f'{h}  {k}\n' for k, h in sorted(hashes.items())).encode('utf8')
    digest = hashlib.sha256(data).hexdigest()
    index = backup / 'snapshots' / (digest + '.sha256')
    if index.exists() and sha(index) != digest:
        raise ValueError(index)
    if not index.exists():
        publish(index, lambda tmp: tmp.write_bytes(data), digest)
    publish(backup / LOCK.name, lambda tmp: tmp.write_bytes(data), digest)
    publish(LOCK, lambda tmp: tmp.write_bytes(data), digest)
    print(f'Verified {len(seen)} objects, added {added} bytes. Snapshot: {index}')


def stage(files, name):
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]*', name):
        raise ValueError('Use a simple new directory name under build/')
    folder = ROOT / 'build'
    if folder.resolve() != folder:
        raise ValueError(folder)
    folder.mkdir(exist_ok=True)
    (folder / '.gdignore').touch(exist_ok=True)
    target = folder / name
    target.mkdir()
    for rel, roles in files.items():
        if not roles.intersection({'build', 'tools', 'portraits', 'recipe'}):
            continue
        if rel.startswith('assets/cards/game/'):
            continue  # Rebuild all portraits from originals, including the Lord settlement card.
        if rel.startswith('.godot/game-build/'):
            raise ValueError('Cached build input: ' + rel)
        dst = target / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / rel, dst)
    print(f'Isolated build inputs: {target}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--record', action='store_true', help='Record a new baseline after approving changes')
    mode.add_argument('--stage', metavar='NAME', help='Verify, then stage in a new build/NAME directory')
    mode.add_argument('--list', action='store_true', help='Only check path resolution and the card list')
    args = parser.parse_args()
    files = expand()
    if args.list:
        return
    hashes = {k: sha(ROOT / k) for k in sorted(files)}
    permanent = ''.join(f'{h}  {k}\n' for k, h in hashes.items() if k.startswith(PERMANENT))
    if hashlib.sha256(permanent.encode('utf8')).hexdigest() != V156_DIGEST:
        raise SystemExit('Lord v156 differs from its original archive. Refusing to accept this baseline.')
    if args.record:
        snapshot(hashes)
        print('Recorded', LOCK)
        return
    old = {path: h for h, path in (s.split('  ', 1) for s in LOCK.read_text('utf8').splitlines())}
    changes = sorted(k for k in set(hashes) | set(old) if hashes.get(k) != old.get(k))
    if changes:
        raise SystemExit('Changed inputs:\n' + '\n'.join(changes))
    print('SHA-256 OK')
    if args.stage:
        stage(files, args.stage)


if __name__ == '__main__':
    main()
