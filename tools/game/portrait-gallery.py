"""Collect actual 1280x720 inspect screenshots in selection order."""
from pathlib import Path
import sys, re, shutil
from PIL import Image
run=Path(sys.argv[1])
out=Path('assets/game/0.2.43')
out.mkdir(parents=True,exist_ok=True)
shots={p.stem.replace('_','').removesuffix('regent'):p for p in run.glob('*.png')}
rows=re.findall(r'\| (\d+) \| ([^|]+) \| [^\n]*?\((\.\./[^)]+\.png)\)',Path('assets/cards/selected/README.md').read_text(encoding='utf8'))
assert len(rows)==95
cards={}
links=[]
for num,name,path in rows:
    k=Path(path).stem.replace('_','')
    with Image.open(shots[k]) as im:
        assert im.size==(1280,720)
        card=im.convert('RGB').crop((390,48,870,654))
    card.save(out/(k+'.jpg'),quality=96)
    cards[k]=card
    links.append(f'<a href="{k}.jpg"><img loading="lazy" src="{k}.jpg" alt="{name}">{num}　{name}</a>')
def sheet(keys,cols,width,file):
    h=round(width*606/480)
    a=Image.new('RGB',(cols*width,((len(keys)+cols-1)//cols)*h))
    for j,k in enumerate(keys):
        a.paste(cards[k].resize((width,h),Image.Resampling.LANCZOS),(j%cols*width,j//cols*h))
    a.save(out/file,quality=95)
for i in range(5):
    sheet(list(cards)[20*i:20*i+20],5,384,f'page-{i+1}.jpg')
sheet('strike bundleofjoy hammertime meteorShower thesealedthrone plot'.lower().split(),3,400,'sample.jpg')
shutil.copyfile(run/'hand.png',out/'hand.png')
(out/'index.html').write_text('<!doctype html><meta charset=utf-8><title>储君 · 实机卡面</title><style>body{background:#141621;color:white;font:16px system-ui;margin:3%}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:20px}img{width:100%}a{color:white;text-decoration:none}</style><h1>储君 · 95 张实机卡面</h1><a href="hand.png">战斗手牌</a><main>'+''.join(links)+'</main>',encoding='utf8')
