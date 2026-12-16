"""Derived screening stills from the RGB answer print, no new rendering."""
from dailies import *
STOPS=(0,18,38,54,63,78,104,128)
STILLS=(0,24,39,54,63,78,105,128)
PAGES={
    'contact':(0,16,24,34,39,54,63,75,79,84,94,100,105,110,114,128),
    'light':(6,9,13,17,21,24,27,29,31,33,34,38,42,48,52,56),
    'crown':(57,59,61,63,68,71,73,75,77,78,79,80,81,84,86,88),
    'cut':(89,94,97,100,102,103,104,105,106,107,108,110,112,115,120,128)
}
def caption(t,w):
    paper=Image.new('RGB',(w,46),INK)
    draw=ImageDraw.Draw(paper)
    draw.text((15,22),'F %03d'%t,fill=SUN,font=typeface('consola.ttf',20),anchor='lm')
    draw.line((104,15,104,31),(113,99,126))
    draw.text((126,22),phase(t),fill=(239,236,251),font=typeface('msyh.ttc',19),anchor='lm')
    draw.line((w-97,23,w-17,23),(70,66,99))
    u=round((w-97)+80*t/128)
    draw.polygon([(u-4,23),(u,19),(u+4,23),(u,27)],SUN)
    return np.asarray(paper)
def export(out):
    d=out/'gallery'
    d.mkdir(exist_ok=True,parents=True)
    if any(d.iterdir()):raise FileExistsError(d)
    needed={t for a in PAGES.values() for t in a}
    strips=[];cards={}
    for t,rgb in enumerate(video(out/'master/film.mkv')):
        if t in STILLS:still(d/f'F{t:03}.png',rgb)
        if t in STOPS:strips.append(cv.resize(rgb,(256,144),interpolation=cv.INTER_AREA))
        if t in needed:
            box=cv.resize(rgb,(544,306),interpolation=cv.INTER_AREA)
            cards[t]=np.vstack([box,caption(t,544)])
    assert t==128
    still(d/'ribbon.jpg',np.hstack(strips))
    for name,keys in PAGES.items():
        page=np.vstack([np.hstack([cards[t] for t in keys[k:k+4]]) for k in range(0,len(keys),4)])
        still(d/(name+'.jpg'),page)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--dest',type=Path,default=OUTROOT)
    export(p.parse_args().dest)
