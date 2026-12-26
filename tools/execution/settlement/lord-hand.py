from pathlib import Path
import subprocess as sp,sys
import imageio_ffmpeg
root=Path(__file__).resolve().parents[3]
blade='--blade' in sys.argv
d=root/('build/lord-blade' if blade else 'build/lord-hand')
d.mkdir(exist_ok=True)
before=root/'build/lord-edge'
sys.path.insert(0,str(root/'tools/execution/settlement'))
import layers
if '--preview-only' not in sys.argv:
    layers.lord(d,True,foreground_only=True,finish='blade' if blade else 'hand')
ff=[imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y']
for j in ('%d','0','32','64'):
    inputs=[]
    for folder,name in [(before,'bg-'+j+'.png'),(before,'lord-'+j+'.webp'),(d,'lord-'+j+'.webp')]:
        inputs+=['-framerate','24','-i',str(folder/name)]
    graph='[0:v]split[b][c];[b][1:v]overlay=format=rgb,crop=480:320:960:760[a];[c][2:v]overlay=format=rgb,crop=480:320:960:760[d];[a][d]hstack'
    if blade: graph=graph.replace('480:320:960:760','880:320:1040:760').replace('hstack','vstack')
    if j=='%d':
        sp.run(ff+inputs+['-filter_complex',graph+',format=yuv420p','-c:v','libx264','-crf','10','compare.mp4'],cwd=d,check=True)
    else:
        sp.run(ff+inputs+['-filter_complex',graph,'-frames:v','1','pair'+j+'.png'],cwd=d,check=True)
