"""Make portable preview + contact sheets. Original PNG links stay beside index.html."""
from board import *
import base64
def sequence(r):
    return ['cuts/F000.png',f'director/print{r}.png',f'raw/K01{r}.png',
            'raw/K02.png' if r=='A' else 'raw/K02B.png',
            f'director/K03{r}.png','director/K04.png']+[f'cuts/F{n:03d}.png' for n in [29,44,51]]
def preview(p):
    a=cv.imread(str(p),-1)
    assert a is not None,p
    w=min(a.shape[1],1280)
    a=cv.resize(a,(w,round(w*a.shape[0]/a.shape[1])),interpolation=cv.INTER_AREA)
    ok,data=cv.imencode('.webp',a,[cv.IMWRITE_WEBP_QUALITY,92])
    assert ok
    return 'data:image/webp;base64,'+base64.b64encode(data).decode()
def sheets():
    for route in 'AB':
        sheet=np.full((3*452,3*772,3),[24,16,16],np.uint8)
        for j,(name,label) in enumerate(zip(sequence(route),['00   FIELD','01   INK','02   PRINT','03   BREAK','04   ARRIVAL','05   FORGE','06   F029','07   F044','08   F051'])):
            x=j%3*772+6
            y=j//3*452+6
            sheet[y:y+423,x:x+752]=cv.resize(cv.imread(str(O/name)),(752,423),interpolation=cv.INTER_AREA)
            cv.putText(sheet,route+'    /    '+label,(x+1,y+439),cv.FONT_HERSHEY_DUPLEX,.4,(134,201,239),1,cv.LINE_AA)
        put('review/route'+route+'.jpg',sheet)
def embed():
    files=sorted(p for group in ['cuts','director','raw','green','alpha','review'] for p in (O/group).glob('end*.jpg' if group=='review' else '*.png'))
    images={p.relative_to(O).as_posix():preview(p) for p in files}
    template=Path('design/GPT-execution-imprint.html').read_text('utf8')
    key="const base='../assets/character/execution/dawn/v314/', embedded={};"
    assert template.count(key)==1
    (O/'index.html').write_text(template.replace(key,"const base='./', embedded="+json.dumps(images)+";"),'utf8')
    print(len(images),'preview images embedded')
    items={p.stem:json.loads(p.read_text('utf8')) for p in sorted(Path(__file__).with_name('prompts').glob('*.json'))}
    for v in items.values():
        for p in v['images']+[v['output']]:assert Path(p).is_file(),p
    index=dict(routes={r:sequence(r) for r in 'AB'},recommended='A (pending review)',generations=items,
               sources=dict(sky=str(D/'v001/art/vesper.png'),sword=S.as_posix(),actor='v304/actor.mkv F009 = v302 F009',join='v312/final/film.mp4 F029 = v310/final/film.mp4 F019'),
               layers='sky then blade then actor for K03. Swap blade and actor for K04. Over facets, add add.png in screen RGB. See board.py for float values.',
               green='#14cc95',actorPlates={'K03A':'K03A','K03B':'K03B','K04':'K04b','K05':'v304 F009'})
    (O/'index.json').write_text(json.dumps(index,indent=2,ensure_ascii=False),'utf8')
if __name__=='__main__':
    sheets()
    embed()
