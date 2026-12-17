"""Read the two real directions and two height probes on a shared clock."""
import sys, csv
from review import play, dest, encode, label, panel
from PIL import ImageDraw, Image

def chart(r):
    path=dest/f'r{r}'
    path.mkdir(exist_ok=True,parents=True)
    w,h=466,530
    diag=[(16,'下缘托环'),(17,'上缘压环'),(r,'指腕联动')]
    data=[list(csv.DictReader((dest/f'r{i}'/'audit/76-sight.csv').open(encoding='utf-8-sig'))) for i,name in diag]
    v=[play(i,'track',60,w,h,[76]) for i,name in diag]
    base=panel(w,h,3)
    for j,(i,name) in enumerate(diag):
        label(base,(w*(j+.5),24),f'R{i}   {name}',21)
    marks=[(0,'待机'),(18,'开始瞄准'),(22,'近敌'),(108,'远敌'),(177,'转回近敌'),(255,'高处模拟目标'),(330,'低处模拟目标'),(420,'远敌'),(534,'确认'),(551,'接触时刻'),(572,'复归')]
    keys=Image.new('RGB',(w*3,4*334+48),'#191d2f')
    keys.paste(base.crop((0,0,w*3,48)))
    book=[97,315,374,541]
    with encode(path/'sight.mp4',*base.size,60) as pipe:
        for f,actors in enumerate(zip(*v,strict=True)):
            view=base.copy()
            for j,actor in enumerate(actors):
                view.paste(actor,(j*w,50),actor)
                if 65<=f<534:
                    val=float(data[j][f]['wristDeg'])
                    label(view,(j*w+10,76),f'腕 {val:+.0f}°',15,'#edd4a7' if val>-75 else '#ffaeae','lm')
            title=next(t for start,t in reversed(marks) if f>=start)
            label(view,(23,h+69),f'{f/60:.2f} s     /    {title}',17,'#dedcf2','lm')
            dr=ImageDraw.Draw(view)
            for i,t in marks:
                x=268+round(1101*i/607);dr.line((x,h+65,x,h+73),fill='#908eac',width=2)
            dr.line((268,h+69,268+round(1101*f/607),h+69),fill='#f8db99',width=3)
            if f in book:
                plate=view.crop((0,110,w*3,442))
                y=48+book.index(f)*334
                keys.paste(plate,(0,y))
                label(keys,(12,y+25),title,18,'#edd4a7','lm')
            pipe.stdin.write(view.tobytes())
    assert pipe.returncode==0 and f==606
    keys.save(path/'sight.png')
if __name__=='__main__':chart(int(sys.argv[1]) if len(sys.argv)>1 else 19)
