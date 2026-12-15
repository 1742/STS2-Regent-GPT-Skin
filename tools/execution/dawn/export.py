"""Export edit plates and exact 24 Hz renderings. All endpoints exclusive, first frame 0."""
from cinema import ROOT, HERE, WORK, SRC, FF, ffrun, cv, np, board, read, still, video
from resonance import load, save, CELL, gate
from score import splice
from pathlib import Path
import argparse, json, subprocess

def encode(out,inputs,frames,sound=None,filters='',crf=11,dst_size=None,channels=2,first=0,match=None):
    # Work in RGB to the final chroma subsampling. Stills and FFV1 are full-range RGB.
    out=Path(out)
    out.parent.mkdir(exist_ok=True,parents=True)
    if out.exists():raise FileExistsError(out)
    args=[]
    names=[]
    pipes=[]
    for i,p in enumerate(inputs):
        if isinstance(p,tuple):
            source,start,end=p
        else:
            source,start,end=p,0,frames
        if str(source).endswith('.rgb'):
            args+=['-f','rawvideo','-pix_fmt','rgb24','-s',Path(source).stem,'-r','24','-i',source]
        elif str(source).endswith('.png'):
            args+=['-framerate','24','-start_number',start,'-i',source]
            end-=start
            start=0
        else:
            args+=['-i',source]
        names.append(f'[v{i}]')
        fit=f'scale={match}:{match*9//16}:flags=lanczos,' if match else ''
        pipes.append(f'[{i}:v]trim=start_frame={start}:end_frame={end},{fit}format=rgb24,setsar=1,settb=1/24,setpts=N[v{i}]')
    merge=''.join(names)+(f'concat=n={len(names)}:v=1:a=0,' if len(names)>1 else '')
    wh=f'{dst_size}:{dst_size*9//16}:' if dst_size else ''
    chain=merge+'settb=1/24,setpts=N,'
    if filters:chain+=filters+','
    pipes.append(chain+f'scale={wh}out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd,format=yuv420p[out]')
    audio=['-an']
    if sound:
        args+=['-i',str(sound)]
        audio=['-map',str(len(inputs))+':a','-af',f'atrim=start_sample={first*CELL}:end_sample={(first+frames)*CELL},asetpts=PTS-STARTPTS','-c:a','aac','-ar',48000,'-b:a','320k']
    print('Encoding',out,frames,flush=True)
    ffrun(*args,'-filter_complex_threads','5','-filter_complex',';'.join(pipes),'-map','[out]',*audio,
          '-r','24','-c:v','libx264','-threads','6','-pix_fmt','yuv420p','-preset','fast','-crf',crf,'-g','24',
          '-movie_timescale','48000','-video_track_timescale','48000',
          '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',out)
    validate(out,frames,sound is not None)

def validate(path,count,has_audio):
    movie=cv.VideoCapture(str(path))
    entry=(int(movie.get(3)),int(movie.get(4)),int(movie.get(5)),int(movie.get(7)))
    movie.release()
    if entry[2:]!=(24,count):raise RuntimeError((path,count,entry))
    if has_audio:
        raw=subprocess.check_output([FF,'-v','error','-nostdin','-i',path,'-vn','-ac','2','-ar','48000','-c:a','pcm_s16le','-f','s16le','-'])
        samples=len(raw)//4
        # Native AAC has 1024-sample blocks. Early proof files used a millisecond movie timebase.
        if not count*CELL-24<=samples<count*CELL+1024:raise RuntimeError(f'{path} samples {samples} expected {count*CELL}')
    print('Checked',path.name,entry,flush=True)

def components(master,dest,sound,resume=False):
    actress=cv.VideoCapture(str(master/'actor.mkv'))
    count=int(actress.get(cv.CAP_PROP_FRAME_COUNT))
    actress.release()
    if count not in (416,425):raise RuntimeError(('Acting length',count))
    if resume:
        validate(dest/'acting.mp4',count,False)
        validate(dest/'impact.mp4',61,True)
        validate(dest/'dawn.mp4',341,True)
    else:
        encode(dest/'acting.mp4',[master/'actor.mkv'],count)
        encode(dest/'impact.mp4',[master/'ink.mkv'],61,sound/'dawn.wav',first=280,crf=9)
        encode(dest/'dawn.mp4',[master/'scene.mkv'],341,sound/'dawn.wav')
    encode(dest/'portrait.mp4',[(master/'aftersun.mkv',36,108)],72)
    encode(dest/'glimpse.mp4',[master/'aftersun.mkv'],108,sound/'dawn.wav',first=341)
    # Slow the retained cels, without synthesizing intermediate drawings.
    encode(dest/'impact-slow.mp4',[master/'ink.mkv'],244,filters='setpts=N*4,tpad=stop_mode=clone:stop=6,fps=24,trim=end_frame=244')
    encode(dest/'sword-slow.mp4',[(master/'scene.mkv',73,281)],832,
           filters='setpts=N*4,tpad=stop_mode=clone:stop=6,fps=24,trim=end_frame=832',dst_size=1280)
    selected={9,11,22,34,35,46,56,69,78,84,91,97,110,118,121,126,132,135,145,155,164,168,170,172,175,178,183,190,
              199,205,208,212,217,222,228,231,238,247,254,265,274,279,280,283,287,291,295,300,301,305,310,313,315,318,321,333,340}
    stills=[]
    for k,im in enumerate(video(master/'scene.mkv')):
        if k in selected:
            still(dest/'frames'/('%03d.png'%k),im)
            stills.append((k,cv.resize(im,(320,180),interpolation=cv.INTER_AREA)))
    board(dest/'montage.jpg',stills,284,5)

def raw_file(directory):
    return next(iter(Path(directory).glob('*.rgb')),None)

def raw_data(path):
    width,height=(int(v) for v in path.stem.split('x'))
    return np.memmap(path,dtype=np.uint8,mode='r').reshape((-1,height,width,3))

def picture(directory,i):
    path=raw_file(directory)
    if path:
        a=raw_data(path)
        return a[i].copy()
    return read(directory/f'{i:04}.png')[:,:,:3]

def sequence(directory,first,last):
    path=raw_file(directory)
    if path:
        a=raw_data(path)
        if len(a)<last:raise ValueError(f'{path} {len(a)} < {last}')
        return path,first,last
    pattern=Path(directory)/'%04d.png'
    for i in range(first,last):
        if not (Path(directory)/f'{i:04}.png').is_file():raise FileNotFoundError((pattern,i))
    return pattern,first,last

def projection(master,dest,sound,live,click=476,span=505):
    dest.mkdir(exist_ok=True,parents=True)
    full=load(sound/'dawn.wav')
    ending=load(sound/'parting.wav')
    audio=dest/'screen.wav'
    save(audio,splice(full,ending,click,span))
    source=sequence(live,0,span)
    encode(dest/'godot.mp4',[source],span,audio)
    encode(dest/'film.mp4',[(master/'scene.mkv',0,341),sequence(live,341,span)],span,audio,crf=10)
    save(dest/'finale.wav',splice(full,ending,click,span-341,341))
    encode(dest/'finale.mp4',[sequence(live,341,span)],span-341,dest/'finale.wav')
    stills=[]
    for k in [345,352,358,363,367,372,377,383,390,407,424,439,455,click,click+2,click+5,
              click+8,click+10,click+12,click+15,click+18,click+23]:
        frame=picture(live,k)
        still(dest/'frames'/f'{k:03}.png',frame)
        stills.append((k,frame))
    board(dest/'reprise.jpg',stills,350,4)

def looped(dest,folder):
    seq=sequence(folder,60,204)
    encode(dest/'loop.mp4',[seq],144)
    a,b,c=(picture(folder,i) for i in [60,203,204])
    print('Across boundary vs natural advance and same-phase error:',cv.absdiff(a,b).mean(),cv.absdiff(b,c).mean(),cv.absdiff(a,c).max())
    assert cv.absdiff(a,c).mean()<.02

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest',type=Path)
    p.add_argument('--label',default='v025')
    p.add_argument('--master',type=Path)
    p.add_argument('--sound',type=Path)
    p.add_argument('--components',action='store_true')
    p.add_argument('--from-portrait',action='store_true')
    p.add_argument('--live')
    p.add_argument('--click',type=int,default=476)
    p.add_argument('--span',type=int,default=505)
    p.add_argument('--loop')
    a=p.parse_args()
    master=a.master or WORK/a.label
    soundtrack=a.sound or SRC/a.label/'exhibit'
    if a.components:components(master,a.dest,soundtrack,a.from_portrait)
    if a.live:projection(master,a.dest,soundtrack,WORK/'tests'/a.live,a.click,a.span)
    if a.loop:looped(a.dest,WORK/'tests'/a.loop)
