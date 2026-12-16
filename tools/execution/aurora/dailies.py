"""Registered comparison reels. The originals are untouched.
All V283 program numbers are zero-based. The captions sit below the image.
"""
from project import *
from itertools import islice
from PIL import Image,ImageDraw,ImageFont

TILE=(960,540)
SIDE=(1920,600)
INK=(15,15,29)
MOON=(188,189,229)
SUN=(255,213,133)
LABELS={0:'入画',6:'星芒',13:'触光',20:'探入',29:'合指',34:'出隙',38:'见星',
        46:'抬臂',54:'凝视',57:'掠眼',62:'展臂',71:'越顶',81:'落背',89:'回锋',
        97:'横切',104:'放开',111:'拉远',116:'悬停'}
@lru_cache(None)
def typeface(name,size):
    return ImageFont.truetype('C:/Windows/Fonts/'+name,size)

def band(width,headline,tag,frame,warm=False):
    m=Image.new('RGB',(width,60),INK)
    p=ImageDraw.Draw(m)
    hue=SUN if warm else MOON
    zh=typeface('msyh.ttc',24)
    latin=typeface('consola.ttf',22)
    p.line((1,0,width-1,0),(57,48,77))
    p.line((0,2,0,59),(55,53,83))
    p.polygon([(32,13),(36,26),(48,30),(36,33),(32,46),(28,33),(16,30),(28,26)],hue)
    p.text((63,30),headline,anchor='lm',fill=(245,241,250),font=zh)
    p.text((width-164,30),tag,anchor='rm',fill=(189,185,213),font=zh)
    p.line((width-136,18,width-136,42),(66,63,89))
    p.text((width-24,31),'F %03d'%frame,anchor='rm',fill=hue,font=latin)
    return np.asarray(m)

def tile(a,title,n,warm=False,mark=''):
    img=cv.resize(a,TILE,interpolation=cv.INTER_AREA)
    return np.vstack((img,band(TILE[0],title,mark,n,warm)))
def phase(t):return LABELS[max(x for x in LABELS if x<=t)]

def previous(name):
    # MP4 v258 is limited range BT.709. Decode its declared matrix.
    path=SRC/f'v258/edit/{name}.mp4'
    runner=subprocess.Popen([FF,'-nostdin','-v','error','-i',str(path),'-an',
        '-vf','scale=960:540:in_color_matrix=bt709:flags=lanczos',
        '-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
    try:
        while True:
            data=runner.stdout.read(960*540*3)
            if not data:break
            yield np.frombuffer(data,'uint8').reshape(540,960,3)
        if runner.wait():raise IOError(path)
    finally:
        if runner.poll() is None:runner.kill()
        runner.stdout.close()
        runner.wait()

# No remapping on the new track. B: align F81 with F97, F87 with F103,
# then leave the additional four exposed bridge frames visible at B95.
def btime(t):
    if t<84:raise ValueError(t)
    return min(t-16,95) if t<116 else t-20

def old_new(out):
    d=out/'compare'
    pictures=video(out/'master/film.mkv')
    idx=[]
    inside=previous('inside')
    rain=previous('rain')
    for i in range(68):next(rain)
    with writer(d/'inside.mp4',SIDE,24,11) as c,writer(d/'rain.mp4',SIDE,24,11) as b:
        for t,img in enumerate(pictures):
            side=tile(img,'第五轮   /   碎星开天',t,True,phase(t))
            entry=dict(t=t)
            if t<=122:
                left=tile(next(inside),'v258   /   隙中',t,False,
                    '旧开场' if t<45 else '原摄影' if t<=110 else '原收势')
                c(np.hstack([left,side]))
                entry['C']=t
            if t>=84:
                n=btime(t)
                hold=112<=t<=115
                if not hold:still_b=next(rain)
                entry.update(B=n,hold=hold)
                left=tile(still_b,'v258   /   落锋',n,False,
                    '对时停留' if hold else '横切对位' if t<112 else '收势对位')
                b(np.hstack([left,side]))
            idx.append(entry)
    assert len(idx)==129 and next(inside,None) is None and next(rain,None) is None
    save(idx,d/'sync.json')
    print('C: 123 exposures. B: 41 + 4 captioned holds. The new timeline is continuous.')

def before(out):
    dst=out/'compare'
    rows=timing(out)
    s=film.studio(HD)
    bank=news(sheet_hd())
    bank.update(whisper=list(SAMPLES.values()))
    # Match the chosen original H3 frame before pencil cleanup, matte animation,
    # independent hem, segmented tail and crystal. F111/113/115 and gust come
    # directly from the RGB guide reels, other takes have the same HD development.
    with Reel(bank) as lib,writer(dst/'repair.mp4',SIDE,24,11) as put:
        for r,img in zip(rows,read_rgba(out/'master/actor.mkv'),strict=True):
            t=r['t']
            raw=actor(s,lib,r,.88,True)
            eye=tile(flatten(raw),'清线前   /   动作底稿',t,False,"%s  ·  %02d"%(r['shot'],r['id']))
            finish=tile(flatten(img),'清线后   /   人物原片',t,True,phase(t))
            put(np.hstack([eye,finish]))
    print('Negative before and after. One camera and one clock.')

def light(out):
    dest=out/'light'
    s=film.studio(HD)
    rows=timing(out)
    with writer(dest/'field.mp4',HD,24,12) as field,writer(dest/'layers.mp4',(1920,1200),24,11) as sheets:
        for r,a,rgb in zip(rows[:66],read_rgba(out/'master/actor.mkv',0,65),
                           islice(video(out/'master/film.mkv'),66),strict=True):
            t=r['t']
            # F65 is before the exposure of the contrasting star bank.
            d=shutter(s,a,t,r['shutter'])
            plain=flatten(a)
            portal=halation(s,r,d,5,1).copy()
            receive=halation(s,r,d,5,2)
            field(portal)
            up=np.hstack([tile(plain,'原片   /   人物与晶体',t),
                          tile(portal,'光隙   /   远岸与前景光片',t,True)])
            down=np.hstack([tile(receive,'受光   /   皮肤、瞳孔与剑身',t),
                            tile(rgb,'成片   /   前后遮挡',t,True,phase(t))])
            sheets(np.vstack([up,down]))
    half(dest/'layers.mp4',out/'half/layers.mp4')

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('items',nargs='+',choices=['sync','repair','light'])
    p.add_argument('--dest',type=Path,default=OUTROOT)
    args=p.parse_args()
    for item in args.items:
        dict(sync=old_new,repair=before,light=light)[item](args.dest)
if __name__=='__main__':main()
