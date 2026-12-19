"""Make local test ZIPs from four sibling build folders. Never contacts Steam."""
import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[2]
PACKS = ('GPTRegent', 'GPTRegentCards', 'GPTRegentUI', 'GPTRegentText')
FFMPEG = {
    'ffmpeg-8.0.4.tar.xz': ROOT / 'build/ffmpeg-a/ffmpeg-8.0.4.tar.xz',
    'native.sh': ROOT / 'tools/game/ffmpeg/native.sh',
    'NOTICE.txt': ROOT / 'tools/game/ffmpeg/NOTICE.txt',
    'reader.c': ROOT / 'tools/game/ffmpeg/reader.c',
}


def collect(folder, pack, version):
    base = folder / pack
    manifest = json.loads((base / f'{pack}.json').read_text('utf-8-sig'))
    if (manifest['id'], manifest['version'], manifest['dependencies']) != (pack, version, []):
        raise ValueError(f'Unexpected manifest in {base}')
    files = {f'{pack}/{name}': base / name for name in
             (f'{pack}.json', f'{pack}.dll', f'{pack}.pck', 'mod_image.png')}
    if pack == 'GPTRegent':
        for name in ('GPTRegentVideo.dll', 'FFmpeg-LGPL.txt'):
            files[f'{pack}/{name}'] = base / name
        for name, source in FFMPEG.items():
            files[f'{pack}/FFmpeg-source/{name}'] = source
    for source in files.values():
        if not source.stat().st_size:
            raise ValueError(f'Empty file {source}')
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('build', type=Path)
    parser.add_argument('output', type=Path, help='New folder under build/')
    args = parser.parse_args()
    out = args.output.resolve()
    if ROOT / 'build' not in out.parents:
        parser.error('Use a new folder under build/')
    version = json.loads((ROOT / 'src/GPTRegent/GPTRegent.json').read_text('utf-8-sig'))['version']
    packages = {name: collect(args.build, name, version) for name in PACKS}
    out.mkdir(parents=True, exist_ok=False)
    packages['GPTRegent-All'] = {k: v for files in packages.values() for k, v in files.items()}
    sums = []
    for name, files in packages.items():
        path = out / f'{name}-{version}-test.zip'
        with ZipFile(path, 'x', ZIP_DEFLATED, compresslevel=2) as archive:
            for entry, source in files.items():
                archive.write(source, entry)
        with ZipFile(path) as archive:
            if set(archive.namelist()) != set(files) or archive.testzip() is not None:
                raise ValueError(f'Archive verification failed for {path}')
        with path.open('rb') as stream:
            sums.append(f"{hashlib.file_digest(stream, 'sha256').hexdigest()}  {path.name}")
        print(path.name, path.stat().st_size)
    (out / 'SHA256SUMS.txt').write_text('\n'.join(sums)+'\n', 'utf-8')


if __name__ == '__main__':
    main()
