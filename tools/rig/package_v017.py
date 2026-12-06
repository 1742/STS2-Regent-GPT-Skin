"""Package the offline Spine render. Run after render-v017.mjs from repo root."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from PIL import Image, ImageDraw
import hashlib,json,sys
calm="--v021" in sys.argv
breeze=calm or "--v020" in sys.argv
new=breeze or "--v019" in sys.argv
count=480 if calm else 160 if new else 192
version="v021" if calm else "v020" if breeze else "v019" if new else "v018" if "--v018" in sys.argv else "v017"
battle="v016" if new else "v014" if version=="v018" else "v013"
d=Path('assets/character/rig')/version
out=d/'preview'
frames=Path('.godot/v021-idle-frames') if calm else Path(f'.godot/{version}-frames')
def frame(i):
    with Image.open(frames/f'{i}.png') as im:
        return im.convert('RGB')
for name,size in [('idle',(420,612)),('battle-size',(210,306))]:
    pal=frame(0).quantize(256)
    seq=[frame(i).resize(size,Image.Resampling.LANCZOS).quantize(palette=pal,dither=Image.Dither.NONE) for i in range(count)]
    path=out/(name+'.gif')
    seq[0].save(path,save_all=True,append_images=seq[1:],duration=50,loop=0,optimize=False)
    with Image.open(path) as gif:
        assert gif.info['loop']==0
        total=0
        for i in range(gif.n_frames):
            gif.seek(i)
            total+=gif.info['duration']
        assert total==count*50
if '--compare' in sys.argv:
    # Local reference only. Never include Claude in the Spine archive.
    def pair(i):
        with Image.open(frames/f'pair-{i}.png') as src:
            im=src.convert('RGB')
        if new:
            from PIL import ImageFont
            draw=ImageDraw.Draw(im)
            draw.rectangle((0,391,609,419),fill='#252c31')
            font=ImageFont.load_default(size=16)
            for x,label in [(147,'Claude'),(447,'GPT   /   '+version if breeze else 'GPT   /   v016')]:
                draw.text((x,405),label,fill='#fff7ed',font=font,anchor='mm')
        return im
    pal=pair(0).quantize(256)
    seq=[pair(i).quantize(palette=pal,dither=Image.Dither.NONE) for i in range(count)]
    dest=Path('references')/f'{version}-claude.gif'
    seq[0].save(dest,save_all=True,append_images=seq[1:],duration=50,loop=0,optimize=False)
    if new:
        small=[im.convert('RGB').resize((407,280),Image.Resampling.LANCZOS).quantize(palette=pal,dither=Image.Dither.NONE) for im in seq]
        small[0].save(dest.with_name(version+'-claude-720.gif'),save_all=True,append_images=small[1:],duration=50,loop=0,optimize=False)
        # Verify the encoded loops, including motion on both sides of the
        # comparison and the transition from the last frame back to zero.
        from PIL import ImageChops, ImageStat
        for path in (dest,dest.with_name(version+'-claude-720.gif')):
            with Image.open(path) as gif:
                assert gif.n_frames==count and gif.info['loop']==0
                changes=[[],[]]
                first=previous=gif.convert('RGB')
                for i in range(1,count+1):
                    gif.seek(i%count)
                    assert gif.info['duration']==50
                    current=gif.convert('RGB') if i<count else first
                    diff=ImageChops.difference(previous,current)
                    for side in range(2):
                        box=(side*gif.width//2,0,(side+1)*gif.width//2,gif.height)
                        changes[side].append(sum(ImageStat.Stat(diff.crop(box)).mean))
                    previous=current
                for side in changes:
                    assert sum(v>0 for v in side)>count*.9
                    assert side[-1]<=max(side[:-1])
    if calm:
        # Full-length synchronized comparison. Repeat the old 8 s loop
        # three times so the 4.8 s breathing cycle is never cut short.
        from PIL import ImageFont
        font=ImageFont.load_default(size=17)
        del seq,small
        def compare(i,detail):
            box=(159,316,430,573) if detail else (305,0,610,391)
            w,h=box[2]-box[0],box[3]-box[1]
            board=Image.new('RGB',(2*w,h+32),'#252c31')
            draw=ImageDraw.Draw(board)
            for col,(folder,index,label) in enumerate([(frames,i,'v021'),(Path('.godot/v020-frames'),i%160,'v020')]):
                name=f'{index}.png' if detail else f'pair-{index}.png'
                with Image.open(folder/name) as src:
                    board.paste(src.crop(box),(col*w,0))
                draw.text((col*w+w//2,h+16),'GPT   /   '+label,fill='#fff7ed',font=font,anchor='mm')
            return board
        for detail,name in [(False,'compare'),(True,'skirt')]:
            palette=compare(0,detail).quantize(256)
            images=[compare(i,detail).quantize(palette=palette,dither=Image.Dither.NONE) for i in range(count)]
            path=out/(name+'.gif')
            images[0].save(path,save_all=True,append_images=images[1:],duration=50,loop=0,optimize=False)
            del images
            with Image.open(path) as gif:
                assert gif.info['loop']==0
                total=0
                for i in range(gif.n_frames):
                    gif.seek(i)
                    total+=gif.info['duration']
                assert total==count*50
    elif breeze:
        # The older right-hand panel comes from the same 20 fps timeline.
        # Blend only the empty background between the two GPT silhouettes.
        from PIL import ImageFont
        font=ImageFont.load_default(size=16)
        def triple(i):
            board=Image.new('RGB',(915,420))
            current=pair(i)
            board.paste(current,(0,0))
            with Image.open(Path('.godot/v019-frames')/f'pair-{i}.png') as old:
                board.paste(old.crop((305,0,610,391)),(610,0))
            for x in range(584,636):
                a=(x-584)/51
                strip=Image.blend(board.crop((583,0,584,391)),board.crop((636,0,637,391)),a)
                board.paste(strip,(x,0))
            draw=ImageDraw.Draw(board)
            draw.rectangle((610,391,914,419),fill='#252c31')
            draw.text((752,405),'GPT   /   v019',fill='#fff7ed',font=font,anchor='mm')
            return board
        pal3=triple(0).quantize(256)
        trio=[triple(i).quantize(palette=pal3,dither=Image.Dither.NONE) for i in range(count)]
        path=dest.with_name('v020-compare.gif')
        trio[0].save(path,save_all=True,append_images=trio[1:],duration=50,loop=0,optimize=False)
        with Image.open(path) as gif:
            assert gif.n_frames==count and gif.info['loop']==0
sheet=Image.new('RGB',(4*260,4*144),'#343d42')
for col,i in enumerate([24,39,72,150 if new else 168]):
    im=frame(i)
    for row,(x,y) in enumerate([(316,155),(426,304),(226,438),(305,350)] if new else [(337,166),(436,306),(270,405),(152,460)]):
        sheet.paste(im.crop((x-130,y-72,x+130,y+72)),(260*col,144*row))
sheet.save(out/'joints.png')
tiles=sorted((d/'parts').glob('*.png'))
sheet=Image.new('RGB',(900,800),'#46535c')
draw=ImageDraw.Draw(sheet)
for i,p in enumerate(tiles):
    im=Image.open(p).convert('RGBA')
    im.thumbnail((164,126))
    x,y=i%5*180,i//5*160
    sheet.paste(im,(x+90-im.width//2,y+64-im.height//2),im)
    draw.text((x+12,y+134),p.stem,fill='white')
sheet.save(out/'parts.png')
archive=d/f'Spine-{version}.zip'
with ZipFile(archive,'w',ZIP_DEFLATED) as z:
    for p in tiles+sorted((d/'export').glob('regent-study.*')):
        if p.suffix!='.import':z.write(p,p.relative_to(d))
with ZipFile(archive) as z:
    assert z.testzip() is None
catalog=Path('assets/catalog.json')
data=json.loads(catalog.read_text(encoding='utf8'))
if version=='v018':
    src=Path('assets/character/battle/v014/source/idle.png')
    art=dict(id='character.battle',version=battle,status='study',source='第一版手绘平涂试稿 cel-study-01，保留卷发和分层裙摆。',based_on=['character.battle@v013'],files=[dict(path=src.as_posix(),sha256=hashlib.sha256(src.read_bytes()).hexdigest())])
    data['assets']=[a for a in data['assets'] if (a['id'],a['version'])!=('character.battle',battle)]+[art]
entry=dict(id='character.rig',version=version,status='study',source='v016 托掌待机，8 秒循环，32 骨、22 插槽、23 张附件。仅离线回放。' if new else '托掌待机 Spine 4.2 骨骼，补画待机遮挡，离线回放。',based_on=['character.battle@'+battle],files=[
    dict(path=p.as_posix(),sha256=hashlib.sha256(p.read_bytes()).hexdigest())
    for p in sorted(d.rglob('*')) if p.is_file() and p.suffix!='.import'])
if breeze:
    entry.update(source='v016 托掌待机加大长发和外裙摆幅，保留 v019 作对照。仅离线回放。',based_on=['character.battle@v016','character.rig@v019'])
if calm:
    entry.update(status='approved',source='用户选定的 v016 托掌待机，呼吸周期 4.8 秒，增加上裙摆动，完整循环 24 秒。已离线验证。',based_on=['character.battle@v016','character.rig@v020'])
data['assets']=[a for a in data['assets'] if (a['id'],a['version'])!=('character.rig',version)]+[entry]
catalog.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
