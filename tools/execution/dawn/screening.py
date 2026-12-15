"""Same-clock contact screenings in the local review directory. No reference clips are copied."""
from cinema import ffrun,SRC,WORK
from pathlib import Path
import argparse

def join(files,out,filters='null',sound=None):
    args=[]
    video=[]
    for i,line in enumerate(files):
        path=line if type(line)!=tuple else line[0]
        args+=['-i',str(path)]
        f='' if type(line)!=tuple else f'trim=start_frame={line[1]}:end_frame={line[2]},'
        video.append(f'[{i}:v]{f}setpts=PTS-STARTPTS,setsar=1[v{i}]')
    if sound:args+=['-i',sound]
    nodes=''.join(f'[v{i}]' for i in range(len(video)))
    video.append(nodes+f'concat=n={len(video)}:v=1:a=0,'+filters+'[out]')
    opts=['-map',f'{len(files)}:a','-c:a','aac','-b:a','256k','-shortest'] if sound else ['-an']
    ffrun(*args,'-filter_complex',';'.join(video),'-map','[out]',*opts,'-r','24','-c:v','libx264',
          '-pix_fmt','yuv420p','-crf','11','-movflags','+faststart',out)

def compare(files,out,width=800,height=450,speed=1):
    args=[]
    video=[]
    for i,line in enumerate(files):
        args+=['-i',str(line)]
        video.append(f'[{i}:v]scale={width}:{height}:flags=lanczos,setsar=1,setpts={speed}*(PTS-STARTPTS)[v{i}]')
    nodes=''.join(f'[v{i}]' for i in range(len(video)))
    video.append(nodes+f'hstack=inputs={len(video)}[out]')
    ffrun(*args,'-filter_complex',';'.join(video),'-map','[out]','-an','-r','24','-c:v','libx264',
          '-pix_fmt','yuv420p','-crf','11','-movflags','+faststart',out)

def registered(files,out,first,last,crop,slow=1):
    """Compare the same range from edits with different source timecodes, no optical interpolation."""
    from itertools import islice
    from cinema import video,writer,np
    x,y,w,h=crop
    if min(x,y)<0 or min(w,h)<2 or (w*len(files))%2 or h%2:
        raise ValueError(f'Invalid 4:2:0 crop {crop} for {len(files)} plates')
    queue=[islice(video(f),first-base,last-base) for f,base in files]
    first_images=[next(q) for q in queue]
    if any(a.shape[0]<y+h or a.shape[1]<x+w for a in first_images):
        raise ValueError('Crop outside plate')
    with writer(out,(w*len(files),h),crf=9) as emit:
        for i in range(first,last):
            images=first_images if i==first else [next(q) for q in queue]
            rgb=np.concatenate([a[y:y+h,x:x+w] for a in images],1)
            for j in range(slow):emit(rgb)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest')
    a=p.parse_args()
    out=Path(a.dest)
    out.mkdir(parents=True,exist_ok=False)
    main=SRC/'v015/clean-cut/show.mp4'
    proof=[]
    for v in (16,17,18):
        samples=[SRC/f'v{v:03}/press/show.mp4',(SRC/'v018/choices/daylight-1/loop.mp4',0,44)]
        proof.append(out/f'cut{v}.mp4')
        join(samples,proof[-1])
        if v==17:join([main]+samples,out/'flow.mp4')
    compare(proof[:2],out/'ink.mp4')
    compare(proof[1:],out/'push.mp4')
    compare(proof[1:],out/'slow.mp4',speed=3)
