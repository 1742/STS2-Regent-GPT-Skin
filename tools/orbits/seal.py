"""Compare the original and compact stacked seal on matching game frames."""
import json
import subprocess
from reel import run_dir, inspect, encode, slow_battle
from review import dest, ff
from rush import check

out = dest / 'r22'
out.mkdir(exist_ok=True)
font = "fontfile='C\\:/Windows/Fonts/msyh.ttc':fontcolor=0xffeac1:fontsize=22"
before, after = run_dir(69,21), run_dir(69,22)
old, new = inspect(before), inspect(after)
assert old['commit'] == new['commit'] == 606
assert old['callbacksMs'] == new['callbacksMs'] and old['contactsMs'] == new['contactsMs']
args, graph = [], []
for i, (path, title) in enumerate([(before,'原版   叠轨敕落'),(after,'调整   收臂翘尾')]):
    take = ['-framerate','60','-i',path/'f%05d.jpg']
    args += take
    graph.append(f'[{i}:v]crop=336:340:138:194,scale=504:510:flags=lanczos,pad=508:562:2:52:0x191e30,drawtext={font}:text={title}:x=(w-tw)/2:y=13[v{i}]')
encode(args+['-filter_complex',';'.join(graph+['[v0][v1]hstack=2'])],out/'compare.mp4')
encode(take,out/'69.mp4',15)
slow_battle(out,69,606)
# Retain the complete original motion rate. Omit the middle of the long hold.
cuts = '[0:v]split[a][b];[a]trim=start_frame=249:end_frame=354,setpts=PTS-STARTPTS[x];[b]trim=start_frame=570:end_frame=682,setpts=PTS-STARTPTS[y];[x][y]concat=n=2:v=1:a=0,fps=30,scale=812:450,split[m][n];[m]palettegen[p];[n][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle'
subprocess.run([ff,'-loglevel','error','-y','-i',out/'compare.mp4','-filter_complex',cuts,'-loop','0',out/'compare.gif'],check=True)
burst = run_dir(69,'22-burst')
rush = check(inspect(burst,True))
encode(['-framerate','60','-i',burst/'f%05d.jpg'],out/'rush-69.mp4',16)
(out/'checks.json').write_text(json.dumps([old,new,rush],indent=2),encoding='utf8')
