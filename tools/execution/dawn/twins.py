"""Side-by-side, phase-locked review strips. All frame ranges are half open.
During the 24 unacted exposures the left panel labels the live plate explicitly.
"""
from cinema import ROOT, SRC, WORK, FF, cv, np, video, still, ffrun
from export import validate
from PIL import Image, ImageDraw, ImageFont
import argparse, csv, functools, json, subprocess, shutil

CUES=[
    (0,'水面','THE LAKE'),(35,'摘星','CATCH'),(64,'执剑','THE HILT'),(86,'合铸','FORGE'),
    (118,'星孔','APERTURE'),(139,'转肩','WINDUP'),(164,'出剑','CUT'),(179,'黑缝','THE SEAM'),
    (195,'初照','FIRST LIGHT'),(206,'侧影','REFLECTION'),(229,'开天','DAYBREAK'),
    (280,'落版','PRINT'),(301,'第一击','IMPACT I'),(313,'第二击','IMPACT II'),
    (321,'回身','RETURN'),(365,'题签','SEAL'),(420,'悬停','HOVER'),(476,'退场','PARTING')
]
BG='#12111f'
PALE='#fff7e5'
GOLD='#e9c78e'
SMOKE='#aca8c5'

@functools.lru_cache(None)
def font(name,size):
    return ImageFont.truetype('C:/Windows/Fonts/'+name,size)

@functools.lru_cache(None)
def strips(label,kind,extra,clock):
    t,zh,en=clock
    header=Image.new('RGB',(1920,64),BG)
    g=ImageDraw.Draw(header)
    def line(x,y,width,fill):
        g.line((x,y,x+width,y),fill=fill,width=1)
    for i,(title,badge) in enumerate([
        ((('未投影底片','PLATE') if extra else ('人物原片','ACTING')) if kind=='acting' else ('早期合剪','v025')),
        ('碎星开天',label)]):
        x=960*i
        g.text((x+26,32),title,font=font('msyh.ttc',24),fill=PALE,anchor='lm')
        g.text((x+154,32),badge,font=font('consola.ttf',22),fill=GOLD,anchor='lm')
        line(x+260,32,382,'#39384d')
        if i==0:
            g.text((x+934,32),'L O R D    /    D A Y B R E A K',font=font('georgia.ttf',16),fill=SMOKE,anchor='rm')
        else:
            g.text((x+934,32),'24 FPS   ·   1×',font=font('consola.ttf',22),fill=SMOKE,anchor='rm')
    bar=Image.new('RGB',(1920,60),BG)
    g=ImageDraw.Draw(bar)
    g.text((26,29),zh,font=font('msyh.ttc',22),fill=PALE,anchor='lm')
    g.text((138,30),en,font=font('consola.ttf',21),fill=SMOKE,anchor='lm')
    return np.array(header),np.array(bar)

def compose(left,right,label,kind,n,count,extra):
    cue=next(c for c in reversed(CUES) if n>=c[0])
    top,base=strips(label,kind,extra,cue)
    pic=np.empty((664,1920,3),np.uint8)
    pic[:64]=top
    pic[604:]=base
    pic[64:604,:960]=cv.resize(left,(960,540),interpolation=cv.INTER_AREA)
    pic[64:604,960:]=cv.resize(right,(960,540),interpolation=cv.INTER_AREA)
    pic[64:604,959:961]=(19,16,34)
    a,b,y=353,1712,634
    x=lambda k:a+round((b-a)*k/(count-1))
    cv.line(pic,(a,y),(b,y),(61,59,82),2)
    cv.line(pic,(a,y),(x(n),y),(235,201,143),2)
    for v,*_ in CUES:
        if v<count:cv.line(pic,(x(v),y-4),(x(v),y+4),(170,157,141),1)
    xx=x(n)
    cv.fillConvexPoly(pic,np.array([(xx-5,y),(xx,y-10),(xx+5,y),(xx,y+10)]),(255,239,204),cv.LINE_AA)
    cv.putText(pic,f'F{n:03d}',(1784,643),cv.FONT_HERSHEY_SIMPLEX,.78,(245,225,186),2,cv.LINE_AA)
    return pic

def write(d,label,kind):
    dest=d/'review'
    early=kind=='early'
    left=video(SRC/('v025/print/film.mp4' if early else label+'/masters/acting.mkv'))
    plate=None if early else video(d/'masters/plates.mkv')
    right=video(d/'masters/lord.mkv')
    out=dest/('early-final.mp4' if early else 'unlit.mp4')
    count=505 if early else 449
    with (d/'exhibit/reel.csv').open(encoding='utf-8') as log:edl=list(csv.DictReader(log))
    args=[FF,'-loglevel','error','-nostdin','-n','-f','rawvideo','-pix_fmt','rgb24','-video_size',
         '1920x664','-r','24','-i','-','-i',str(d/'print/screen.wav'),
         '-vf','scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd',
         '-af',f'atrim=end_sample={count*2000},afade=t=out:start_sample={count*2000-12000}:nb_samples=12000',
         '-c:a','aac','-b:a','256k','-ar','48000','-c:v','libx264','-crf','13','-pix_fmt','yuv420p',
         '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-g','24','-threads','5',
         '-movie_timescale','48000','-video_track_timescale','48000','-movflags','+faststart',str(out)]
    rows=[]
    actor=0
    if out.exists():raise FileExistsError(out)
    with subprocess.Popen(args,stdin=subprocess.PIPE) as proc:
        try:
            for i in range(count):
                layer=next(plate) if not early else None
                extra=not early and edl[i]['chapter']=='ink' and edl[i]['shot'] not in ('staccato','edict','transfer')
                l=layer if extra else next(left)
                if not early:rows.append((i,'plates' if extra else 'acting',i if extra else actor,edl[i]['shot'],edl[i]['exposure']))
                actor+=int(not extra)
                p=compose(l,next(right),label,kind,i,count,extra)
                proc.stdin.write(p.data)
                if i in (126,187,252,298,311,356,427):still(dest/(kind+'-%03d.jpg'%i),p)
        finally:proc.stdin.close()
    if proc.returncode:raise subprocess.CalledProcessError(proc.returncode,args)
    if next(left,None) is not None or actor!=(505 if early else 425):raise ValueError(actor)
    if not early:
        with (dest/'unlit.csv').open('x',encoding='utf-8',newline='') as f:
            w=csv.writer(f)
            w.writerow(['film','left','index','shot','source'])
            w.writerows(rows)
    validate(out,count,True)

def evidence(d,label):
    import re
    number=label[1:]
    dst=d/'review/runtime'
    dst.mkdir(parents=True,exist_ok=False)
    for f in ['summary.json','profile.json','sync.csv','present.csv']:
        shutil.copyfile(WORK/'tests'/('clock'+number)/f,dst/f)
    for f in ['check'+number,'checkpack'+number,'booth'+number+'-case']:
        p=WORK/(f+'.log')
        if not p.is_file():continue
        txt=p.read_text('utf-8')
        result=re.search(r'LORD TESTS (\d+)/(\d+)',txt)
        if not result or result[1]!=result[2] or int(result[1])<54:raise ValueError(f)
        rows=[l for l in txt.splitlines() if l.startswith(('Godot Engine','OUT ','END ','LORD TESTS '))]
        (dst/(f+'.txt')).write_text('\n'.join(rows)+'\n','utf-8')
    path=WORK/('booth '+label)/('Lord-Daybreak-'+label)/'.godot/lord/tests/customer'
    for p in sorted(path.glob('*.png')):
        shutil.copyfile(p,dst/('english-'+p.name))
    print('Saved runtime proofs',len(list(dst.iterdir())))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('label')
    p.add_argument('tasks',nargs='+',choices=['acting','early','evidence'])
    a=p.parse_args()
    d=SRC/a.label
    (d/'review').mkdir(exist_ok=True)
    for task in a.tasks:
        if task=='evidence':evidence(d,a.label)
        else:write(d,a.label,task)
