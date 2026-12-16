"""Create native H3 workflows and render local studies, never opening an HTTP server."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import time

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SRC = ROOT / 'assets/character/execution/eclipse'
BASE = HERE.parent / 'fl2va-return-wide.api.json'
RUNNER = HERE.parent / 'fl2va.py'


def graph(record):
    g = json.loads(BASE.read_text(encoding='utf-8-sig'))
    first, last = [SRC / (record[k]+'.png') for k in ('first','last')]
    g['1']['inputs']['image'] = 'end.png'
    g['2']['inputs']['image'] = 'start.png'
    length = record['frames']
    if length < 5 or (length - 5) % 17:
        raise ValueError(f"H3 requires 17k+5 frames, got {length}")
    g['8']['inputs'].update(length=length,prompt=record['prompt'])
    if 'resolution' in record:
        width, height = record['resolution']
        if min(width, height) <= 0 or width % 32 or height % 32:
            raise ValueError('H3 needs positive multiples of 32 for both dimensions')
        g['8']['inputs'].update(width=width, height=height)
    g['12']['inputs']['noise_seed'] = record.get('seed',30261)
    prev = ['8',0]
    paths = []
    for idx,(f,p) in enumerate(record.get('guides',[])):
        frame = SRC / (p+'.png')
        if not 0 < f < length - 1:
            raise ValueError(f"Guide at {f} out of bounds")
        img,guide = str(16+2*idx),str(17+2*idx)
        paths.append(frame)
        g[img] = dict(class_type='LoadImage',inputs=dict(image=frame.name))
        g[guide] = dict(class_type='MiniMaxH3AddGuide',inputs=dict(
            positive=prev,vae=['7',0],latent=['8',1],image=[img,0],frame_idx=f))
        prev = [guide,0]
    g['9']['inputs']['conditioning'] = prev
    return g,first,last,paths


def render(args):
    for label in args.shots:
        spec = json.loads((HERE/'shots'/f'{label}.json').read_text(encoding='utf8'))
        g,a,b,paths = graph(spec)
        out = args.dest or SRC/spec['version']/'raw'
        out.mkdir(parents=True,exist_ok=True)
        video = out/(label+'.mp4')
        api = out/(label+'.api.json')
        for p in (a,b,*paths):
            if not p.exists():
                raise FileNotFoundError(p)
        if video.exists():
            raise FileExistsError(video)
        api.write_text(json.dumps(g,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
        if args.dry_run:
            print(api)
            continue
        cmd = [sys.executable,'-B',RUNNER,'--models',args.models,'--workflow',api,'--first',a,'--source',b]
        for path in paths:
            cmd.extend(['--guide',path])
        cmd.extend(['--output',video])
        print(f'{label}  {time.ctime()} -> {video}',flush=True)
        log = out/(label+'.log')
        with log.open('w',encoding='utf8') as f:
            proc = subprocess.run(cmd,stdout=f,stderr=subprocess.STDOUT,cwd=ROOT)
        if proc.returncode:
            print(log.read_text(encoding='utf8',errors='replace')[-2000:])
            proc.check_returncode()
        print(f'Completed {label}  {time.ctime()}',flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('shots',nargs='+')
    parser.add_argument('--models',type=Path,default=Path('F:/Comfy-Desktop/ComfyUI-Shared/models'))
    parser.add_argument('--dest',type=Path)
    parser.add_argument('--dry-run',action='store_true')
    render(parser.parse_args())
