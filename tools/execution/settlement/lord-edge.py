from pathlib import Path
import sys, struct, subprocess as sp,hashlib
import imageio_ffmpeg
from layers import lord,root
sys.path.insert(0,str(root/'tools/game'))
from workshop_fx import read_pack
d=root/'build/lord-edge'
d.mkdir(parents=True,exist_ok=True)
folder=root/'build/workshop-080-c1/content/GPTRegent'
for f in ['GPTRegent.pck','lord.loop.ogv']:
    assert hashlib.sha256((folder/f).read_bytes()).hexdigest() in (folder.parent.parent/'SHA256SUMS.txt').read_text()
buf=read_pack(folder/'GPTRegent.pck')[1]['gpt_regent/execution/lord.layers']
assert buf[:4]==b'FG01'
for j in range(96):
    off,n=struct.unpack_from('<II',buf,4+8*j)
    (d/f'old-{j}.webp').write_bytes(buf[off:off+n])
lord(d,True,foreground_only=True,finish='edge')
ff=[imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y']
sp.run(ff+['-i',str(folder/'lord.loop.ogv'),'-vf','fps=24,scale=in_color_matrix=bt601','-start_number','0','bg-%d.png'],cwd=d,check=True)
for name in ['old','lord']:
    sp.run(ff+['-framerate','24','-i','bg-%d.png','-framerate','24','-i',name+'-%d.webp','-filter_complex','[0:v][1:v]overlay=format=rgb,scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-c:v','libx264','-crf','12','-preset','fast',name+'.mp4'],cwd=d,check=True)
sp.run(ff+['-i','old.mp4','-i','lord.mp4','-filter_complex','[0:v]crop=960:1080:200:0[a];[1:v]crop=960:1080:200:0[b];[a][b]hstack','-c:v','libx264','-crf','12','-preset','fast','compare.mp4'],cwd=d,check=True)
sp.run(ff+['-i','bg-24.png','-i','old-24.webp','-i','lord-24.webp','-filter_complex','[0:v]split[b][c];[b][1:v]overlay=format=rgb,crop=540:460:392:100[a];[c][2:v]overlay=format=rgb,crop=540:460:392:100[d];[a][d]hstack','-frames:v','1','compare.png'],cwd=d,check=True)
