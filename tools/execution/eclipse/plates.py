"""Lossless H3 video mastering and an optional local Real-ESRGAN video pass.

Run after render.py. Native frames are addressed by the log, never by timestamps.
Use only the local ComfyUI Python environment. The model is loaded weights-only.
"""
import argparse
import json
from pathlib import Path
import subprocess
import time
import sys
from render import HERE, ROOT, SRC

FF = ROOT / '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
SHOTS = 'ledge climb salute skyward focus tug swish release zephyr'.split()
DEFAULT_MODEL = Path('F:/Comfy-Desktop/ComfyUI-Shared/models/upscale_models/RealESRGAN_x4.pth')
TRIAL = {'skyward':[14,16,18,20,22,24], 'tug':[14,30,34,44], 'zephyr':[0,10,14,20,38]}


def ff(*args):
    return [str(FF), '-v', 'error', '-nostdin', '-n', *map(str,args)]


def archive(name, out, raw=None):
    spec = json.loads((HERE / 'shots' / (name+'.json')).read_text(encoding='utf8'))
    count = spec['frames']
    log = (raw or SRC / spec['version'] / 'raw') / (name+'.log')
    first = log.read_text(encoding='utf-8',errors='replace').splitlines()[0]
    if not first.startswith('Job directory: '):
        raise ValueError(log)
    # Project-relative resolution lets the project root move together with its cache.
    folder = ROOT / '.godot' / 'fl2va' / Path(first[15:]).name / 'output' / 'push'
    if len(list(folder.glob('frames_*.png'))) != count:
        raise OSError('Missing original decoded H3 sequence: '+str(folder))
    print('Archiving',name,count,'frames',flush=True)
    subprocess.run(ff('-framerate',24,'-start_number',1,'-i',folder/'frames_%05d_.png',
                      '-frames:v',count,'-an','-c:v','ffv1','-level',3,'-pix_fmt','bgr0',out),check=True)


def model(weights):
    import torch
    import spandrel
    if not torch.cuda.is_available():
        raise RuntimeError('This optional mastering pass requires CUDA.')
    sd = torch.load(weights,map_location='cpu',weights_only=True)
    network = spandrel.ModelLoader().load_from_state_dict(sd).eval()
    if network.scale != 4 or not network.supports_half:
        raise ValueError('Expected a 4x fp16-compatible video upscaler')
    return network.to(device=torch.device('cuda'),dtype=torch.float16)


def refine(clip,out,network,frames=None,height=720):
    import torch
    import cv2
    import numpy as np
    start=time.monotonic()
    cap=cv2.VideoCapture(str(clip))
    if not cap.isOpened():
        raise OSError(clip)
    frames = frames if frames is not None else range(int(cap.get(cv2.CAP_PROP_FRAME_COUNT)))
    width=height*16//9
    cmd = ff('-f','rawvideo','-pix_fmt','rgb24','-s',f'{width}x{height}','-r',24,'-i','-',
             '-an','-c:v','ffv1','-level',3,'-pix_fmt','bgr0',out)
    proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    with torch.inference_mode():
        try:
            for f in range(max(frames)+1):
                if not cap.grab():raise ValueError(f'Failed to read {clip} at {f}')
                if f not in frames:continue
                ok,bgr=cap.retrieve()
                if not ok or bgr.shape[:2]!=(576,1024):raise ValueError(f'Unexpected resolution: {clip}')
                rgb=np.ascontiguousarray(bgr[:,:,::-1])
                src=torch.from_numpy(rgb).to('cuda',torch.float16).permute(2,0,1)[None]/255
                # Every crop has its natural context. Trim 32 px off the interior edges
                # before final antialiasing so the tiles do not introduce visible lines.
                large=torch.empty((1,3,2304,4096),device='cuda',dtype=torch.float16)
                for y in (0,288):
                    for x in (0,512):
                        u,v=max(x-32,0),max(y-32,0)
                        tile=network(src[:,:,v:y+320,u:x+544].contiguous())
                        ox,oy=(x-u)*4,(y-v)*4
                        large[:,:,y*4:y*4+1152,x*4:x*4+2048] = tile[:,:,oy:oy+1152,ox:ox+2048]
                        del tile
                medium=torch.nn.functional.interpolate(large.float(),(height,width),mode='bicubic',
                                                         align_corners=False,antialias=True)
                raw=medium[0].permute(1,2,0).mul(255).round().clamp(0,255).byte().cpu().numpy().tobytes()
                proc.stdin.write(raw)
                if f%10==0 or f==max(frames):
                    print(clip.stem,f,'%.2fs'%(time.monotonic()-start),flush=True)
        finally:
            proc.stdin.close()
            cap.release()
            status=proc.wait()
        if status:raise subprocess.CalledProcessError(status,cmd)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('mode',choices=['archive','test','refine'])
    p.add_argument('target',type=Path)
    p.add_argument('shots',nargs='*')
    p.add_argument('--archive',type=Path,default=SRC/'v011'/'rgb')
    p.add_argument('--raw',type=Path)
    p.add_argument('--model',type=Path,default=DEFAULT_MODEL)
    p.add_argument('--height',type=int,choices=(720,1080),default=720)
    args=p.parse_args()
    args.target.mkdir(exist_ok=True,parents=True)
    chosen=args.shots or (list(TRIAL) if args.mode=='test' else SHOTS)
    for name in chosen:
        out=args.target/(name+'.mkv')
        if out.exists():raise FileExistsError(out)
    network=model(args.model) if args.mode!='archive' else None
    for name in chosen:
        out=args.target/(name+'.mkv')
        if args.mode=='archive':
            archive(name,out,args.raw)
        else:
            refine(args.archive/(name+'.mkv'),out,network,TRIAL[name] if args.mode=='test' else None,args.height)


if __name__=='__main__':
    main()
