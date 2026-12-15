"""Lord production. Run with the local ComfyUI environment, from the repository root."""
import argparse
from pathlib import Path
import json
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
MEDIA = ROOT / "assets/character/execution/dawn"
sys.path.insert(0, str(HERE.parent / 'eclipse'))
# Reuse the tested offline node graph and the RGB archive path logic.
# Only bind the input tables in this interpreter. Do not edit eclipse sources.
import render
import plates
render.HERE = plates.HERE = HERE
render.SRC = plates.SRC = MEDIA
if not plates.FF.is_file():
    # A stand-alone source archive has no legacy Node FFmpeg installation.
    import imageio_ffmpeg
    plates.FF = Path(imageio_ffmpeg.get_ffmpeg_exe())
    render.RUNNER = HERE / 'portable_h3.py'

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('shots', nargs='+')
    p.add_argument('--dest', type=Path, help='Base path for a fresh replay (raw, rgb, clean)')
    p.add_argument('--models', type=Path, default=Path('F:/Comfy-Desktop/ComfyUI-Shared/models'))
    p.add_argument('--upscale', type=Path, help='Real-ESRGAN .pth if not in the shared model tree')
    p.add_argument('--dry-run', action='store_true')
    p.add_argument('--archive', action='store_true', help='Only archive the cached sequence')
    p.add_argument('--refine', action='store_true', help='Only run Real-ESRGAN on the RGB master')
    args = p.parse_args()
    network = None
    for label in args.shots:
        spec = json.loads((HERE/'shots'/f'{label}.json').read_text(encoding='utf-8'))
        base = args.dest or MEDIA/spec['version']
        raw, rgb, clean = (base/x for x in ['raw','rgb','clean'])
        master = rgb/(label+'.mkv')
        if args.refine:
            if not master.is_file(): raise FileNotFoundError(master)
            if network is None:
                network = plates.model(args.upscale or args.models / 'upscale_models/RealESRGAN_x4.pth')
            clean.mkdir(exist_ok=True, parents=True)
            plates.refine(master,clean/master.name,network,height=1080)
            continue
        if not args.archive:
            render.render(argparse.Namespace(shots=[label],dest=raw,models=args.models,dry_run=args.dry_run))
        if not args.dry_run:
            rgb.mkdir(exist_ok=True, parents=True)
            plates.archive(label,master,raw)

if __name__ == '__main__':
    main()
