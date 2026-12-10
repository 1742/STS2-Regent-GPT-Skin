"""Rebuild the local selection list and gallery from the repository root with Pillow."""
from pathlib import Path
import re,collections
from PIL import Image,ImageDraw,ImageFont
root=Path('assets/cards')
out=root/'selected'
out.mkdir(exist_ok=True)
plan=Path('docs/15-card-plan.md').read_text(encoding='utf8')
names={k:n for n,k in re.findall(r'^\| \[([^\]]+)\]\([^)]*#card-([\w-]+)\)',plan,re.M)}
paths={p.stem.replace('_',''):p for p in root.glob('*/v001/*.png')}
paths['strikeregent']=paths['strike'];paths['defendregent']=paths['defend']
extra=dict(sovereignblade='君王之剑',minionstrike='仆从打击',miniondivebomb='仆从俯冲',minionsacrifice='仆从捐躯')
names.update(extra)
vs={k:v for v,ks in [(2,'stardust kinglypunch arsenal thesealedthrone constellation tutor'),(3,'sevenstars cloakofstars patter largesse plot'),(5,'bundleofjoy')] for k in ks.split()}
groups=dict(basic='基础动作',commands='号令与 Dots',gravity='落星与重力',starlight='星光与切割',deepspace='恒星与深空',dragon='白龙与王者',forge='碎星与锻造',guard='护身与回响',observation='星辉与观测',court='王庭与抉择',companions='同行')
items=[]
for k in sorted(names,key=lambda k:list(groups).index(paths[k].parts[-3])):
 p=paths[k];g=groups[p.parts[-3]];v='v%03d'%vs.get(k,1);p=p.parent.parent/v/p.name
 items.append((names[k],g,v,p,'衍生' if k in extra else '池内'))
assert len(set(i[3] for i in items))==95
font=lambda n:ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',n)
bg='#151825';gold='#edc884'
a=Image.new('RGB',(1900,19*340),bg);draw=ImageDraw.Draw(a)
html="""<!doctype html><html lang=zh><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>储君 · 全牌画廊</title><style>body{background:#151825;color:white;font:16px system-ui;margin:3%}input,select{padding:10px;margin:4px;max-width:90%}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;margin-top:24px}img{width:100%;display:block;margin-bottom:8px;border-radius:6px}a{color:white;text-decoration:none}small{color:#edc884;float:right}a:hover{color:#edc884}</style><h1>储君 · 全牌画廊</h1><p>91 张池内牌 · 4 张衍生牌　点击插画查看原图</p><input placeholder="搜索牌名、文件名或版本" aria-label="搜索"><select aria-label="分组"><option value="">全部分组</option>"""+''.join('<option>'+g+'</option>' for g in groups.values())+'<option>衍生</option></select> <output>95 张</output><main>'
md=['# 储君 · 95 张卡面选版','','[整套总览](overview.jpg) · [本地画廊](gallery.html) · [设计记录](../../../docs/15-card-plan.md)','','按主题排列。版本号指卡面文件。没有单独指定版本的牌沿用当前稿，修订稿优先。《引导之星》按选择保留 v001。共享《碎屑》沿用游戏原图，不计入本表。','','| 编号 | 卡名 | 分组 | 范围 | 原图 |','|---|---|---|---|---|']
for j,(n,g,v,p,t) in enumerate(items):
 x=j%5*380+10;y=j//5*340+8
 with Image.open(p) as im:
  im.load();a.paste(im.convert('RGB').resize((360,270),Image.Resampling.LANCZOS),(x,y))
 draw.text((x,y+276),n,font=font(26),fill='white')
 draw.text((x+360,y+283),v,font=font(19),fill=gold,anchor='rt')
 draw.text((x,y+311),f'{j+1:02}   {g}'+('   ·   衍生' if t=='衍生' else ''),font=font(15),fill='#abb3cc')
 u='../'+p.relative_to(root).as_posix()
 html+=f'<a href="{u}" data-g="{g} {t}" target="_blank"><img loading="lazy" src="{u}" alt="{n}"><small>{g} · {v}</small>{j+1:02}　{n} {"" if t=="池内" else "· 衍生"}</a>'
 md.append(f'| {j+1:02} | {n} | {g} | {t} | [{v}]({u}) |')
html+='''</main><script>const q=document.querySelector("input"),g=document.querySelector("select");q.oninput=g.onchange=()=>{let n=0;for(const a of document.links){a.hidden=!(a.dataset.g.includes(g.value)&&(a.textContent+a.href).toLowerCase().includes(q.value.trim().toLowerCase()));if(!a.hidden)n++}document.querySelector("output").value=n+" 张"}</script></html>'''
(out/'gallery.html').write_text(html,encoding='utf8')
(out/'README.md').write_text('\n'.join(md)+'\n',encoding='utf8')
a.save(out/'overview.jpg',quality=95)
for j in range(5):
 b=a.crop((0,j*1360,1900,min(a.height,(j+1)*1360)))
 b.resize((1250,round(b.height*1250/1900)),Image.Resampling.LANCZOS).save(out/f'page-{j+1}.jpg',quality=94)
print(collections.Counter(i[2] for i in items))
