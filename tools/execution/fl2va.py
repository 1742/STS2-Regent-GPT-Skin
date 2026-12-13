"""Offline ComfyUI 0.47.5 FL2VA study. Run with ComfyUI's own Python."""
from pathlib import Path
import argparse
import json
import os
import shutil
import subprocess
import sys
import time
import uuid

ROOT = Path(__file__).resolve().parents[2]
STUDY = ROOT / 'assets/character/execution'
FFMPEG = ROOT / '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
DEFAULT = Path(__file__).with_name('fl2va-v001.api.json')


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--comfy', type=Path, default=Path(sys.prefix).parent)
    parser.add_argument('--models', type=Path, required=True)
    parser.add_argument('--workflow', type=Path, default=DEFAULT)
    parser.add_argument('--source', type=Path, default=STUDY / 'storyboard/v003/lead3.png')
    parser.add_argument('--first', type=Path, default=STUDY / 'fl2va/v001/distant.png')
    parser.add_argument('--guide', type=Path, action='append', default=[],
                        help='Extra guide PNG matching a LoadImage filename, repeat for each guide.')
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    comfy = args.comfy.resolve()
    graph = json.loads(args.workflow.read_text(encoding='utf-8-sig'))
    video = graph['8']['inputs']
    if graph['8']['class_type'] == 'MiniMaxH3ImageToVideo':
        # The H3 latent rounds up to 17k + 5 frames. Check the decoded
        # frame count against the effective duration, including the last guide.
        requested = video['length']
        video['length'] = 5 + 17 * ((max(requested, 5) - 5 + 16) // 17)
        if video['length'] != requested:
            print(f"H3 duration adjusted from {requested} to {video['length']} frames")
    if args.output.exists():
        parser.error('Output already exists. Choose another file.')
    for path in (comfy / 'main.py', args.models, FFMPEG, args.source):
        if not path.exists():
            parser.error(f'Missing {path}')
    job_id = str(uuid.uuid4())
    work = ROOT / '.godot/fl2va' / job_id
    for folder in ('input', 'output', 'user', 'tmp'):
        (work / folder).mkdir(parents=True)
    guides = {path.name: path for path in args.guide}
    if len(guides) != len(args.guide):
        parser.error('Duplicate guide filename')
    endpoints = {'1': args.source, '2': args.first}
    for key, node in graph.items():
        if node['class_type'] != 'LoadImage':
            continue
        name = node['inputs']['image']
        if not name or Path(name).name != name or not name.lower().endswith('.png'):
            parser.error(f'Expected a PNG basename: {name}')
        source = endpoints[key] if key in endpoints else guides.pop(name, None)
        if source is None or not source.is_file():
            parser.error(f'Missing input for {name}: {source or "pass --guide"}')
        shutil.copyfile(source, work / 'input' / name)
    if guides:
        parser.error(f'Unused guide images: {list(guides)}')
    print(f'Job directory: {work}', flush=True)
    os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1',
                      PYTORCH_CUDA_ALLOC_CONF='backend:cudaMallocAsync',
                      TEMP=str(work / 'tmp'), TMP=str(work / 'tmp'),
                      TORCH_HOME=str(work / 'torchhome'), TRITON_CACHE_DIR=str(work / 'triton'),
                      TORCHINDUCTOR_CACHE_DIR=str(work / 'torch'))
    sys.path.insert(0, str(comfy))
    sys.argv = [str(comfy / 'main.py'), '--offline', '--base-directory', str(work),
                '--models-directory', str(args.models.resolve()), '--disable-all-custom-nodes',
                '--disable-auto-launch', '--cache-none', '--disable-metadata', '--preview-method',
                'none', '--fast-disk', '--disable-pinned-memory', '--disable-comfy-compiler',
                '--log-stdout']
    import main
    import execution
    import cuda_malloc
    # ComfyUI normally imports this module only when invoked as __main__.
    main.cuda_malloc = cuda_malloc
    loop, server, _ = main.start_comfyui()  # Never call the HTTP listener.
    valid, error, targets, issues = loop.run_until_complete(
        execution.validate_prompt(job_id, graph, None))
    if not valid:
        raise RuntimeError((error, issues))
    executor = execution.PromptExecutor(server, cache_type=execution.CacheType.NONE,
                                        cache_args={'lru': 0, 'ram': 0, 'ram_inactive': 0})
    started = time.monotonic()
    executor.execute(graph, job_id, {}, targets)
    if not executor.success:
        raise RuntimeError(str(executor.status_messages)[-1800:])
    print(f'Inference: {time.monotonic()-started:.2f} s')
    encode(work, args.output, graph['8']['inputs']['length'])


def encode(work, output, length):
    frames = work / 'output/push'
    found = sorted(frames.glob('frames_*.png'))
    if len(found) != length:
        raise RuntimeError(f'Expected {length} frames in {frames}, got {len(found)}')
    output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([str(FFMPEG), '-v', 'error', '-n', '-framerate', '24', '-start_number', '1',
                    '-i', str(frames / 'frames_%05d_.png'), '-frames:v', str(length),
                    '-an', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p',
                    '-movflags', '+faststart', str(output)], check=True)


if __name__ == '__main__':
    run()
