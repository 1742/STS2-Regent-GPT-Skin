"""Generate the offline portrait browser and Markdown index from the game selection."""
from html import escape
import argparse
from catalog import ROOT, cards

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--overview", action="store_true", help="Also rebuild the contact sheet using Microsoft YaHei")
args = parser.parse_args()


gallery = ROOT / 'design/cards'
manual = ROOT / 'docs/cards'
for folder in (gallery, manual):
    folder.mkdir(parents=True, exist_ok=True)

html = ['''<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>卡面画廊 · GPT 储君美化</title>
<link rel="stylesheet" href="gallery.css">
<header><nav><a href="../index.html">← 设计总览</a><a href="overview.jpg">整套总览 ↗</a><a href="frames/hand.png">历史手牌 ↗</a></nav>
<h1>卡面画廊</h1><p>储君牌池 91 张，衍生牌 4 张。点击卡面可查看原图、实机套框和游戏用大小图。</p></header>
<section aria-label="筛选卡面">
<input type="search" aria-label="搜索卡名、卡牌 ID 或版本" placeholder="搜索卡名、ID 或版本">
<select aria-label="主题"><option value="">全部主题</option>''']
for theme in dict.fromkeys(c['theme'] for c in cards):
    html.append(f'<option>{escape(theme)}</option>')
html.append('''</select><select aria-label="牌池"><option value="">全部来源</option><option>池内</option><option>衍生</option></select>
<button id="mode" aria-pressed="false">实机套框</button>
<output aria-live="polite">95 张</output></section><main>''')

md = ['# 95 张卡面索引', '',
      '[制作手册](README.md) · [画廊](../../design/cards/index.html) · [选版数据](../../tools/inventory/cards.json)', '',
      '按主题排列，点击卡名查看构图要点。版本只指这张卡的插画。共享状态《碎屑》沿用原版。', '',
      '| 序号 | 卡名 | 游戏 ID | 来源 | 原画 | 实机 |', '| ---: | --- | --- | --- | --- | --- |']
for i, c in enumerate(cards, 1):
    label, theme, kind = (escape(c[k]) for k in ('name', 'theme', 'scope'))
    key, version = c['id'], c['version']
    source = '../../' + c['source']
    frame = 'frames/' + c['frame']
    old = c.get('frameVersion', version) != version
    if old:
        frame = f'../../assets/cards/game/{key}.small.webp'
    note = ' · 待实机套框' if old else ''
    shot = '手牌图（待实机套框）' if old else '套框'
    target = frame if old else '../../design/cards/' + frame
    if not all((gallery / p).is_file() for p in (source, frame)):
        raise FileNotFoundError(label)
    html.append(f'''<a href="{source}" id="{key}" data-frame="{frame}" data-theme="{theme}" data-kind="{kind}">
<img loading="lazy" src="{source}" alt="{label}">
<strong>{i:02}　{label}</strong><small>{theme} · {version} · {kind}{note}</small></a>''')
    md.append(f"| {i:02} | [{label}](composition.md#card-{key.replace('_','')}) | {key} | {kind} | [{version}]({source}) | [{shot}]({target}) |")

html.append('''</main>
<p id="empty" hidden>没有符合条件的卡面。<button id="clear">重置筛选</button></p>
<dialog aria-labelledby="title">
<form method="dialog"><button aria-label="关闭" title="关闭">×</button></form>
<h2 id="title"></h2><figure><img id="art" alt="选定原画"><img id="framed" alt="实机套框"></figure>
<footer><button id="prev" aria-label="上一张">←</button><a id="raw" target="_blank">原画</a>
<a id="big" target="_blank">详情图</a><a id="small" target="_blank">手牌图</a>
<a id="shot" target="_blank">套框</a><button id="next" aria-label="下一张">→</button></footer>
</dialog>
<script src="gallery.js"></script>
</html>''')
(gallery / 'index.html').write_text('\n'.join(html)+'\n', 'utf8', newline='\n')
(manual / 'catalog.md').write_text('\n'.join(md)+'\n', 'utf8', newline='\n')
print(f'{len(cards)} cards indexed')

if args.overview:
    from PIL import Image, ImageDraw, ImageFont

    fonts = [ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', n) for n in (26, 19, 15)]
    sheet = Image.new('RGB', (1900, 19 * 340), '#151825')
    draw = ImageDraw.Draw(sheet)
    for j, card in enumerate(cards):
        x, y = j % 5 * 380 + 10, j // 5 * 340 + 8
        with Image.open(ROOT / card['source']) as im:
            sheet.paste(im.convert('RGB').resize((360, 270), Image.Resampling.LANCZOS), (x, y))
        draw.text((x, y + 276), card['name'], font=fonts[0], fill='white')
        draw.text((x + 360, y + 283), card['version'], font=fonts[1], fill='#edc884', anchor='rt')
        extra = '   ·   衍生' if card['scope'] == '衍生' else ''
        draw.text((x, y + 311), f"{j + 1:02}   {card['theme']}{extra}", font=fonts[2], fill='#abb3cc')
    sheet.save(gallery / 'overview.jpg', quality=95)
