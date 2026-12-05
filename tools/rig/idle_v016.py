"""Offline v013 idle study. Coordinates use the 512 x 768 design grid."""
from pathlib import Path
import json, math
import numpy as np
from PIL import Image, ImageDraw, ImageChops
root=Path(__file__).resolve().parents[2]
base=root/'assets/character'
src=base/'battle/v013/source/idle.png'
out=base/'rig/v016'
parts=out/'parts'
preview=out/'preview'
for d in (parts,preview): d.mkdir(parents=True,exist_ok=True)
art=Image.open(src).convert('RGBA')
assert art.size==(1024,1536)
# Remove faint matte haze only in the working copy.
a=np.array(art)
a[a[:,:,3]<28]=0
art=Image.fromarray(a)
regions={
'head':[(215,0),(401,0),(374,180),(345,186),(325,173),(307,173),(299,152),(253,132),(218,121)],
'palm_arm':[(350,190),(431,186),(512,192),(512,332),(393,332),(365,294),(353,258)],
'near_arm':[(276,204),(301,275),(261,351),(238,439),(210,434),(211,349)],
'hair':[(0,0),(215,0),(256,131),(298,154),(301,188),(263,213),(221,355),(180,421),(0,430)],
'tail':[(0,429),(178,421),(212,397),(214,413),(162,487),(94,565),(104,630),(117,680),(0,683)],
'bodice':[(190,80),(390,80),(398,299),(302,364),(203,385)],
'near_boot':[(223,635),(272,635),(282,768),(218,768)],
'far_boot':[(331,633),(369,633),(403,768),(328,768)],
'skirt_legs':[(0,0),(512,0),(512,768),(0,768)]}
remaining=Image.new('L',art.size,255)
layout={}
rest=Image.new('RGBA',art.size)
for name,poly in regions.items():
    m=Image.new('L',art.size)
    ImageDraw.Draw(m).polygon([(2*x,2*y) for x,y in poly],255)
    m=ImageChops.multiply(m,remaining)
    remaining=ImageChops.subtract(remaining,m)
    layer=Image.new('RGBA',art.size)
    layer.paste(art,mask=m)
    box=layer.getbbox()
    tile=layer.crop(box)
    tile.save(parts/(name+'.png'))
    layout[name]=box
    rest.alpha_composite(Image.open(parts/(name+'.png')),box[:2])
assert not np.any(np.array(rest)!=np.array(art))
(parts/'layout.json').write_text(json.dumps(layout,indent=2))
rest.resize((512,768),Image.Resampling.LANCZOS).save(preview/'rest.png')
# Shared continuous deformation keeps the first-pass visible cuts joined.
def smooth(x):
    x=np.clip(x,0,1)
    return x*x*(3-2*x)
Y,X=np.mgrid[-16:801:16,-16:545:16].astype(float)
def mesh(t):
    s=np.sin(t)
    upper=smooth((475-Y)/285)
    hair=smooth((267-X)/175)*smooth((Y-128)/185)*smooth((440-Y)/60)
    tail=smooth((190-X)/128)*smooth((Y-414)/95)
    palm=smooth((X-372)/88)*smooth((Y-193)/48)*smooth((347-Y)/45)
    hem=smooth((X-393)/72)*smooth((Y-430)/175)
    dx=1.4*s*upper+hair*5*np.sin(t-Y*.006)+tail*6*np.sin(t-1.6)+hem*3*np.sin(t-1)
    dy=-4*s*upper-5*palm*np.sin(t-.5)+hair*2*np.sin(t-1)+tail*3*np.cos(t)
    pts=np.stack((2*(X-dx),2*(Y-dy)),axis=-1)
    return [((16*j,16*i,16*j+16,16*i+16),tuple(pts[[i,i+1,i+1,i],[j,j,j+1,j+1]].flatten())) for i in range(len(Y)-1) for j in range(len(X[0])-1)]
def blink(k):
    if not k:return rest
    im=rest.copy()
    draw=ImageDraw.Draw(im)
    for x,y,w,h in [(644,272,19,10),(683,278,10,9)]:
        # Upper lid descends over the iris. Keep the lash visible at closure.
        v=int(y-h+2*h*k)
        draw.polygon([(x-w-2,y-h+1),(x,y-h-3),(x+w,y-h),(x+w,v+1),(x,v+2),(x-w,v)],fill=(255,220,205))
        draw.line([(x-w+2,v-2),(x,v),(x+w-2,v-2)],fill=(43,32,45),width=3)
    return im
frames=[]
for n in range(96):
    k={39:.38,40:.82,41:1,42:1,43:.65,44:.25}.get(n,0)
    im=blink(k).transform((560,816),Image.Transform.MESH,mesh(math.tau*n/96),Image.Resampling.BILINEAR)
    bg=Image.new('RGB',im.size,'#343d42')
    ImageDraw.Draw(bg).ellipse((215,773,433,788),fill='#252c31')
    bg.paste(im,mask=im.getchannel('A'))
    frames.append(bg.resize((420,612),Image.Resampling.LANCZOS))
for size,name in [((420,612),'idle'),((210,306),'battle-size')]:
    seq=[f.resize(size,Image.Resampling.LANCZOS) for f in frames]
    pal=seq[0].quantize(240)
    seq=[f.quantize(palette=pal,dither=Image.Dither.NONE) for f in seq]
    seq[0].save(preview/(name+'.gif'),save_all=True,append_images=seq[1:],duration=50,loop=0,optimize=False)
    with Image.open(preview/(name+'.gif')) as gif:
        assert gif.n_frames==96
frames[41].save(preview/'blink.png')
