"""Run after node tools/vfx/orrery.mjs --limit. Local previews only."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
compare='--compare' in sys.argv
version='v003' if compare else 'v002'
src=Path('.godot/orrery-'+version)
out=Path('assets/character/orrery')/version
out.mkdir(parents=True,exist_ok=True)
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',16)
labels=['4 环 · 普通','6 环 · 三主三辅','8 环 · 两主六辅'] if compare else ['3 环','4 环','5 环','6 环','8 环','10 环','8 环 · 分主次']
def make(name,ids,cols,box,size,zoom=False):
 w,h=size
 def frame(i):
  board=Image.new('RGB',(cols*w,((len(ids)+cols-1)//cols)*(h+32)),'#292b35')
  draw=ImageDraw.Draw(board)
  with Image.open(src/f'{"z" if zoom else ""}{i}.png') as image:
   for pos,k in enumerate(ids):
    x=pos%cols*w;y=pos//cols*(h+32);offset=k*(216 if zoom else 305)
    a,b,c,d=box
    tile=image.crop((offset+a,b,offset+c,d)).resize(size,Image.Resampling.LANCZOS)
    board.paste(tile,(x,y))
    draw.text((x+w//2,y+h+15),labels[k],font=font,anchor='mm',fill='#fff1d8')
  return board
 first=frame(0)
 samples=Image.new('RGB',(first.width,first.height*5))
 for j,i in enumerate([0,72,166,258,392]):samples.paste(frame(i),(0,j*first.height))
 if not zoom:
  with Image.open(src/'z0.png') as z:samples.paste(z.resize((first.width,first.width//(3 if compare else 7))),(0,0))
 pal=samples.quantize(256)
 seq=[frame(i).quantize(palette=pal,dither=Image.Dither.NONE) for i in range(0,480,2)]
 path=out/(name+'.gif')
 seq[0].save(path,save_all=True,append_images=seq[1:],duration=100,loop=0,optimize=False)
 with Image.open(path) as gif:
  assert gif.info['loop']==0
  total=0
  for i in range(gif.n_frames):
   gif.seek(i);total+=gif.info['duration']
  assert total==24000
  gif.seek(36);gif.convert('RGB').save(src/(name+'.png'))
if compare:
 make('detail',range(3),3,(0,0,216,216),(216,216),True)
 make('small',range(3),3,(0,0,305,391),(203,261))
 make('battle',range(3),3,(0,0,305,391),(305,391))
else:
 make('detail',range(6),3,(0,0,216,216),(216,216),True)
 make('small',range(6),3,(0,0,305,391),(203,261))
 make('eight',[4,6],2,(0,0,305,391),(305,391))
 make('eight-detail',[4,6],2,(0,0,216,216),(216,216),True)
 make('battle',range(6),3,(42,30,282,231),(240,201))
