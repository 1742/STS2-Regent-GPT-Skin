"""Encode the game viewport only. Preserve the capture timeline including slow frames."""
from pathlib import Path
import csv,sys,subprocess,shutil
import imageio_ffmpeg
cap=Path(sys.argv[1]).resolve()
out=Path('build/c1-motion/live')
rows=list(csv.DictReader((cap/'motions.csv').open()))
if '--returns' in sys.argv:
    out=out/'returns'
    out.mkdir(exist_ok=True)
    guard=next(i for i,r in enumerate(rows) if r['clip']=='guard')
    rows=rows[guard-40:]
chain='--chain' in sys.argv
if chain:
    out=out/('fit' if '[fit] scale=0.4018' in (cap/'game.log').read_text(encoding='utf8',errors='replace') else 'chain')
    out.mkdir(exist_ok=True)
    # The baseline ten-motion exercise starts with a separate single Strike.
    guard=next(i for i,r in enumerate(rows) if r['clip']=='guard')
    end=max(i for i in range(guard) if rows[i]['clip']=='strike')
    while rows[end-1]['clip']=='strike':end-=1
    rows=rows[:end-2]
times=[float(f['time']) for f in rows]
assert '[test] ten motions passed' in (cap/'game.log').read_text(encoding='utf8',errors='replace')
with (out/'shots.txt').open('w',encoding='utf8') as stream:
    for i,(start,end) in enumerate(zip(times,times[1:]+[times[-1]+.025])):
        print(f"file '{cap.as_posix()}/f{i:05}.jpg'\noption framerate 1000\nduration {max(.001,end-start):.4f}",file=stream)
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','concat','-safe','0','-i',str(out/'shots.txt'),
    '-filter_complex',('[0:v]fps=40,split=3[full][b][c];[c]crop=272:172:178:344,scale=816:516:flags=lanczos,setpts=2*PTS[legs];' if chain else '[0:v]fps=40,split[full][b];')+'[b]crop=576:460:40:90,scale=864:690:flags=lanczos[close]',
    *[v for tag in (['full','close','legs'] if chain else ['full','close']) for v in ['-map','['+tag+']','-r','20' if tag=='legs' else '40','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',str(out/(tag+'.mp4'))]]],check=True)
for tag,delta in [('idle',10),('aim',17),('power',32),('strike',9),('hurt',8)]:
    idx=next((i for i,row in enumerate(rows) if row['clip']==tag),None)
    if idx is not None:shutil.copyfile(cap/f'f{idx+delta:05}.jpg',out/(tag+'.jpg'))
print(len(rows),times[-1])
