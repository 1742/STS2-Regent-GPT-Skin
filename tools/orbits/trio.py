"""Director's close-up with near and far traces from the offline combat."""
from review import play, panel, label, dest, encode, names, ff
from PIL import ImageDraw
import subprocess as sp
import sys

def trio(r):
    w,h=520,586
    path=dest/f'r{r}';path.mkdir(exist_ok=True,parents=True)
    base=panel(w,h,3)
    ids=[68,75,76]
    for x,i in enumerate(ids):
        label(base,(x*w+w*.5,24),f"v0{i}    {names[i]}",21)
    # 0.30 s grab. Allow the bead to settle before changing the enemy.
    seq='0.30:a 0.36:n 3.87:d 4.80:f 6.18:x'
    shots=[play(r,seq,60,w,h,[i]) for i in ids]
    marks=[(0,'待机'),(18,'拿牌'),(61,'持姿'),(144,'校准'),(232,'转向远敌'),(288,'确认'),(297,'伤害'),(305,'接触'),(319,'余势'),(350,'复归')]
    count=round(6.18*60)
    with encode(path/'trio.mp4',*base.size,60) as proc:
        for frame,casts in enumerate(zip(*shots,strict=True)):
            view=base.copy()
            for j,actor in enumerate(casts):
                view.paste(actor,(j*w,50),actor)
            f,t=next((f,t) for f,t in reversed(marks) if frame>=f)
            label(view,(22,h+69),f'{frame/60:.2f} s    /    {t}',16,'#f3e7d4','lm')
            dr=ImageDraw.Draw(view)
            for a,name in marks[1:]:
                x=228+round(1300*a/count);dr.line((x,h+64,x,h+74),fill='#a495bc',width=2)
            dr.line((228,h+69,228+round(1300*frame/count),h+69),fill='#efcc97',width=3)
            proc.stdin.write(view.tobytes())
            if frame==110:view.save(path/'cover.jpg',quality=97,subsampling=0)
    assert proc.returncode==0 and frame+1==count
    sp.run([ff,'-loglevel','error','-y','-i',path/'trio.mp4','-filter_complex',
            'fps=20,crop=1560:636:0:0,scale=870:-2:flags=lanczos,split[s][p];[p]palettegen=stats_mode=full[g];[s][g]paletteuse=dither=bayer:bayer_scale=3','-loop','0',path/'trio.gif'],check=True)
if __name__=='__main__':trio(int(sys.argv[1]) if len(sys.argv)>1 else 21)
