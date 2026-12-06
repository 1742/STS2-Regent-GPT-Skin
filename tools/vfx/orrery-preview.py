from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
src=Path('.godot/orrery-v001')
out=Path('assets/character/orrery/v001')
out.mkdir(parents=True,exist_ok=True)
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',15)
for name,prefix,size,step in [('small','',(407,261),2),('detail','z',(432,216),2),('battle','',(610,391),1)]:
 def frame(i):
  with Image.open(src/f'{prefix}{i}.png') as im:
   c=Image.new('RGB',(size[0],size[1]+30),'#252c31')
   c.paste(im.convert('RGB').resize(size,Image.Resampling.LANCZOS))
  g=ImageDraw.Draw(c)
  for j,label in enumerate(['双环','三环']):
   g.text((size[0]*(.25+.5*j),size[1]+14),label,font=font,anchor='mm',fill='#fff2d4')
  return c
 samples=Image.new('RGB',(size[0],(size[1]+30)*6))
 for j,i in enumerate([0,40,92,150,226,353]):samples.paste(frame(i),(0,j*(size[1]+30)))
 # Reserve colours for the tiny warm highlights against the larger purple sprite.
 if not prefix:
  with Image.open(src/'z0.png') as detail:
   samples.paste(detail.resize((size[0],size[0]//2)),(0,0))
 pal=samples.quantize(256)
 seq=[frame(i).quantize(palette=pal,dither=Image.Dither.NONE) for i in range(0,480,step)]
 path=out/(name+'.gif')
 seq[0].save(path,save_all=True,append_images=seq[1:],duration=50*step,loop=0,optimize=False)
 del seq
 with Image.open(path) as im:
  assert im.info['loop']==0
  total=0
  for i in range(im.n_frames):
   im.seek(i);total+=im.info['duration']
  assert total==24000
  im.seek(0);im.save(src/(name+'.png'))
