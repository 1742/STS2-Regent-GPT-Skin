"""Restore or byte-check the four baked effects. Reflect draws the live actor."""
from hashlib import sha256
import json
from pathlib import Path
import sys
from zipfile import ZipFile

def selected(dest, check=False):
    for key, version in [('particle-wall','v001'),('bulwark','v002'),('invincible','v002'),('cosmic','v002')]:
        base = Path('assets/vfx') / key / version
        cfg = json.loads((base/'config.json').read_text('utf8'))
        banks = cfg['banks'] if 'banks' in cfg else {cfg['bank']:cfg['sheets']}
        archive = base/'export/frames.zip'
        if sha256(archive.read_bytes()).hexdigest() != cfg['sha256']:
            raise ValueError(archive)
        with ZipFile(archive) as z:
            files = []
            for bank, count in banks.items():
                index = bank+'.tsv'
                rows = [s.split('\t') for s in z.read(index).decode().splitlines()]
                if len(rows)!=count or any(len(r)!=9 or not r[2].startswith(bank) for r in rows):
                    raise ValueError(index)
                if key=='cosmic':
                    ticks = range(0,111,2) if bank=='cosmic' else range(2,101,2)
                    if [(int(r[0]),int(r[1])) for r in rows]!=[(layer,t) for layer in (0,1) for t in ticks]:
                        raise ValueError('Invalid 30 fps sequence '+index)
                files.extend([index]+[row[2] for row in rows])
            if len(set(files)) != cfg['sheets']+len(banks) or files != z.namelist():
                raise ValueError(archive)
            for name in files:
                if Path(name).name != name:
                    raise ValueError(name)
                p = dest/name
                data = z.read(name)
                if check:
                    if p.read_bytes()!=data:
                        raise ValueError('Frame changed '+str(p))
                else:
                    p.write_bytes(data)
        print(key, cfg['sheets'], 'verified' if check else 'restored')

if __name__=='__main__':
    root = Path(sys.argv[1])
    root.mkdir(parents=True,exist_ok=True)
    selected(root, '--check' in sys.argv)
