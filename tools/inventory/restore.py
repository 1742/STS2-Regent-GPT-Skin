"""Restore the pinned selection from local ZIP64 snapshots into a new directory."""
import argparse
import hashlib
import zipfile
from pathlib import Path
from check import ROOT, LOCK, sha, read


def restore(backup, target):
    if target.exists() or target.is_symlink():
        raise FileExistsError(f'Choose an unused output directory: {target}')
    expected = {p: h for h, p in (s.split('  ', 1) for s in LOCK.read_text('utf8').splitlines())}
    selected = {}
    for manifest in sorted(backup.glob('*.json')):
        receipt = manifest.with_suffix('.verified')
        archive = manifest.with_suffix('.zip')
        if not receipt.is_file() or not archive.is_file():
            continue
        check = read(receipt)
        if sha(manifest) != check['manifest'] or archive.stat().st_size != check['zip_bytes']:
            raise ValueError(manifest)
        for name, (size, h) in read(manifest).items():
            if expected.get(name) == h:
                selected[name] = (archive, size)
    missing = expected.keys() - selected.keys()
    if missing:
        raise ValueError(f'{len(missing)} missing entries, e.g. {sorted(missing)[0]}')
    target.mkdir(parents=True)
    for archive in sorted({a for a, _ in selected.values()}):
        with zipfile.ZipFile(archive) as f:
            for name, (src, size) in selected.items():
                if src != archive:
                    continue
                dest = target / name
                if not dest.resolve().is_relative_to(target) or f.getinfo(name).file_size != size:
                    raise ValueError(name)
                dest.parent.mkdir(parents=True, exist_ok=True)
                h = hashlib.sha256()
                with f.open(name) as data, dest.open('xb') as out:
                    while block := data.read(2**20):
                        out.write(block)
                        h.update(block)
                if h.hexdigest() != expected[name] or sha(dest) != expected[name]:
                    raise ValueError(f'SHA-256 mismatch: {name}')
    print(f'{len(selected)} files restored and verified in {target}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('target', type=Path)
    parser.add_argument('--backup', type=Path, default=ROOT / 'backups' / read(ROOT / 'src/GPTRegent/GPTRegent.json')['version'])
    args = parser.parse_args()
    restore(args.backup, args.target.absolute())
