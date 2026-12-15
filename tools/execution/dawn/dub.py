"""Listening print made from approved-length candidates, with an interchangeable stereo track."""
from cinema import SRC, FF, ffrun
from resonance import CELL
from pathlib import Path
from export import validate
import argparse

def picture(out):
    pieces=[
        ('v049/primary/show',0,139),
        ('v051/glance/show',0,25),
        ('v052/balance/show',0,65),
        ('v054/nadir/show',0,51),
        ('v062/burn/show',0,61),
        ('v025/print/film',341,502)]
    args=[]
    pipes=[]
    labels=[]
    for k,(id,a,b) in enumerate(pieces):
        args+=['-i',SRC/(id+'.mp4')]
        pipes.append(f'[{k}:v]trim=start_frame={a}:end_frame={b},settb=1/24,setpts=N,scale=1280:720:flags=lanczos,setsar=1[v{k}]')
        labels.append(f'[v{k}]')
    pipes.append(''.join(labels)+'concat=n=6:v=1:a=0[out]')
    ffrun(*args,'-filter_complex_threads','3','-filter_complex',';'.join(pipes),'-map','[out]',
          '-r',24,'-c:v','libx264','-threads','4','-preset','fast','-crf',14,'-g',24,'-pix_fmt','yuv420p',
          '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-an',out)
    validate(out,502,False)

def audition(pic,sound,out):
    ffrun('-i',pic,'-i',sound/'check.wav','-map','0:v','-map','1:a','-c:v','copy',
          '-c:a','aac','-b:a','320k','-movflags','+faststart','-movie_timescale','48000',out)
    validate(out,502,True)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('sound',type=Path)
    p.add_argument('--picture',action='store_true')
    a=p.parse_args()
    pic=SRC/'v063/sound/listening.mp4'
    if a.picture:picture(pic)
    audition(pic,a.sound,a.sound/'trial.mp4')
