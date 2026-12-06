"""Export the selected right-hand variant after orrery.mjs --compare."""
from pathlib import Path
from PIL import Image
import hashlib,json

src=Path('.godot/orrery-v003')
out=Path('assets/character/orrery/v004/preview')
out.mkdir(parents=True,exist_ok=True)
files=[]
for name,prefix,box in [('idle','',(610,0,915,391)),('detail','z',(432,0,648,216))]:
    def frame(i):
        with Image.open(src/f'{prefix}{i}.png') as im:
            return im.crop(box).convert('RGB')
    samples=Image.new('RGB',(305,391*6))
    for j,i in enumerate([0,72,166,258,392,450]):
        samples.paste(frame(i),(0,391*j))
    with Image.open(src/'z0.png') as z:
        samples.paste(z.crop((432,0,648,216)),(0,0))
    pal=samples.quantize(256)
    seq=[frame(i).quantize(palette=pal,dither=Image.Dither.NONE) for i in range(0,480,2)]
    path=out/(name+'.gif')
    seq[0].save(path,save_all=True,append_images=seq[1:],duration=100,loop=0,optimize=False)
    with Image.open(path) as gif:
        assert gif.info['loop']==0 and gif.n_frames==240
        for i in range(240):
            gif.seek(i)
            assert gif.info['duration']==100
    files.append(dict(path=path.as_posix(),sha256=hashlib.sha256(path.read_bytes()).hexdigest()))

catalog=Path('assets/catalog.json')
data=json.loads(catalog.read_text(encoding='utf8'))
entry=dict(id='character.orrery',version='v004',status='approved',
    source='用户选定 v003 对照右侧的八环星象仪。两主六辅，中央四芒星。仅离线合成。',
    based_on=['character.rig@v021'],files=files)
data['assets']=[a for a in data['assets'] if (a['id'],a['version'])!=(entry['id'],entry['version'])]+[entry]
catalog.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
