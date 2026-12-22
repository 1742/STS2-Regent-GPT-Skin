"""Restore a version or immutable snapshot to a new directory, verifying every file."""
import argparse
import re
import shutil
import zipfile
from pathlib import Path

from check import PROJECTS, ROOT, sha, read, object_path


def project_path(path):
    """Support local backups/<version> paths from before the directory move."""
    path = path.resolve()
    if not path.exists() and path.is_relative_to(PROJECTS.parent):
        relative = path.relative_to(PROJECTS.parent)
        if relative.parts and re.fullmatch(r'\d+\.\d+\.\d+', relative.parts[0]):
            return PROJECTS / relative
    return path


def restore(backup, target, snapshot=None):
    if target.exists() or target.is_symlink():
        raise FileExistsError(f'Choose an unused output directory: {target}')
    target = target.resolve()
    lock = snapshot or backup / 'files.sha256'
    if lock.parent.name == 'snapshots' and sha(lock) != lock.stem:
        raise ValueError(f'Snapshot digest mismatch: {lock}')
    content = lock.read_bytes()
    expected = {p: h for h, p in (s.split('  ', 1) for s in content.decode('utf-8-sig').splitlines())}
    if not expected:
        raise ValueError(lock)
    sources = {}
    for name, digest in expected.items():
        path = object_path(backup, digest)
        if path.is_file():
            sources[name] = (path, None)
    # Fallback for older backup libraries that still contain ZIP64 volumes.
    if len(sources) != len(expected):
        for receipt in sorted(backup.glob('*.verified')):
            manifest = receipt.with_suffix('.json')
            archive = receipt.with_suffix('.zip')
            if not manifest.is_file() or not archive.is_file():
                continue
            check = read(receipt)
            if sha(manifest) != check['manifest'] or archive.stat().st_size != check['zip_bytes']:
                raise ValueError(manifest)
            for name, (size, h) in read(manifest).items():
                if expected.get(name) == h:
                    sources.setdefault(name, (archive, size))
    missing = expected.keys() - sources.keys()
    if missing:
        raise ValueError(f'{len(missing)} missing entries, e.g. {sorted(missing)[0]}')
    target.mkdir(parents=True)
    archives = {}
    try:
        for name, (src, size) in sources.items():
            dest = target / name
            if not dest.resolve().is_relative_to(target) or ':' in name:
                raise ValueError(name)
            dest.parent.mkdir(parents=True, exist_ok=True)
            if size is None:
                stream = src.open('rb')
            else:
                if src not in archives:
                    archives[src] = zipfile.ZipFile(src)
                if archives[src].getinfo(name).file_size != size:
                    raise ValueError(name)
                stream = archives[src].open(name)
            with stream, dest.open('xb') as out:
                shutil.copyfileobj(stream, out, 2**20)
            if sha(dest) != expected[name]:
                raise ValueError(f'SHA-256 mismatch: {name}')
    finally:
        for archive in archives.values():
            archive.close()
    dest = target / 'tools/inventory/files.sha256'
    dest.parent.mkdir(parents=True, exist_ok=True)
    with dest.open('xb') as out:
        out.write(content)
    print(f'{len(expected)} files restored and verified in {target}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('target', type=Path)
    parser.add_argument('--backup', type=Path, default=PROJECTS / read(ROOT / 'src/GPTRegent/GPTRegent.json')['version'])
    parser.add_argument('--snapshot', type=Path, help='Explicit SHA-256 file list instead of the version default')
    args = parser.parse_args()
    restore(project_path(args.backup), args.target, project_path(args.snapshot) if args.snapshot else None)
