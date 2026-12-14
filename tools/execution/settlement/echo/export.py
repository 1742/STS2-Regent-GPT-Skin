"""Encode Godot 24 Hz movie-writer captures, including the mix it recorded."""
import subprocess,sys
from pathlib import Path
ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
a=Path('assets/character/execution/echo/v001')
tmp=Path('.godot/echo')
def film(out,*args):
    if '--cases' in sys.argv and out!='cases.mp4': return
    subprocess.run([ff,'-loglevel','error','-xerror','-n',*args,'-c:v','libx264','-pix_fmt','yuv420p',
                    '-crf','15','-c:a','aac','-b:a','224k','-ar','48000','-movflags','+faststart',(tmp if '--cases' in sys.argv else a)/out],check=True)
def label(text,x):
    return "drawtext=fontfile='C\\:/Windows/Fonts/msyh.ttc':text='"+text+"':fontcolor=0xffe3a9:fontsize=24:x="+str(x)+":y=13"
for f in ['full','auto']:
    film(f+'.mp4','-i',tmp/(f+'.avi'))
film('compare.mp4','-ss','12.87','-i','assets/game/0.2.64/astra.mp4','-i',tmp/'full.avi',
     '-filter_complex',"[0:v]fps=24,trim=end_frame=84,setpts=PTS-STARTPTS,scale=832:468,setsar=1[l];"
     "[1:v]trim=start_frame=304,setpts=PTS-STARTPTS,scale=832:468,setsar=1[r];"
     "[l][r]hstack,pad=1664:520:0:52:0x110d20,"+label('0.2.64   /   实机淡出',28)+","+label('ASTRA   /   回星',860)+
     "[v];[1:a]atrim=start=12.666666667,asetpts=PTS-STARTPTS[s]",'-map','[v]','-map','[s]')
args=[]
parts=[]
for i,(name,head,title) in enumerate([('look',16,'01    悬停放大时点击'),('auto',492,'02    开场 22 秒自动退出'),('duck',3,'03    第二击时按 Esc')]):
    args+=['-i',tmp/(name+'.avi')]
    stop=min(head+84,80 if name=='duck' else 1000)
    parts+=[f'[{i}:v]trim=start_frame={head}:end_frame={stop},setpts=PTS-STARTPTS,pad=1280:772:0:52:0x110d20,'+label(title,28)+f'[v{i}]',
            f'[{i}:a]atrim=start_sample={head*2000}:end_sample={stop*2000},asetpts=PTS-STARTPTS,afade=t=in:d=0.025[a{i}]']
film('cases.mp4',*args,'-filter_complex',';'.join(parts+['[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][s]']),'-map','[v]','-map','[s]')
