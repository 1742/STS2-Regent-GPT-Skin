"""Large render of the two character-led finalists, including their hold."""
from review import play, panel, label, dest, encode, names, ff
from PIL import ImageDraw
import subprocess as sp
import sys

def duet():
    w,h=620,696
    r=int(sys.argv[1]) if len(sys.argv)>1 else 14
    path=dest/f'r{r}';path.mkdir(exist_ok=True,parents=True)
    base=panel(w,h,2)
    for x,i in enumerate([68,75]):
        label(base,(x*w+w*.5,24),f"v0{i}    {names[i]}",22)
    seq='0.3:a 4.10:f 5.50:x'
    # Stream one frame from each actor per step. No independent time warping.
    shots=[play(r,seq,60,w,h,[i]) for i in [68,75]]
    with encode(path/'duet.mp4',*base.size,60) as proc:
        for frame,(left,right) in enumerate(zip(*shots,strict=True)):
            view=base.copy()
            view.paste(left,(0,50),left);view.paste(right,(w,50),right)
            f,t=next((f,t) for f,t in [(295,'复归'),(263,'接触'),(255,'伤害'),(246,'确认'),(69,'持姿'),(18,'拿牌'),(0,'待机')] if frame>=f)
            label(view,(25,h+69),f'{frame/60:.2f} s    /    {t}',17,'#f3e7d4','lm')
            dr=ImageDraw.Draw(view)
            for a in [18,246,255,263,295]:
                x=213+round(993*a/330);dr.line((x,h+64,x,h+74),fill='#a495bc',width=2)
            dr.line((213,h+69,213+round(993*frame/330),h+69),fill='#efcc97',width=3)
            proc.stdin.write(view.tobytes())
            if frame==114:view.save(path/'poster.jpg',quality=97,subsampling=0)
    assert proc.returncode==0
    sp.run([ff,'-loglevel','error','-y','-i',path/'duet.mp4','-filter_complex',
            'fps=20,crop=1240:744:0:0,scale=690:-2:flags=lanczos,split[s][p];[p]palettegen=stats_mode=full[g];[s][g]paletteuse=dither=bayer:bayer_scale=3','-loop','0',path/'duet.gif'],check=True)
if __name__=='__main__':
    duet()
