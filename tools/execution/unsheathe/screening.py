"""Make the review media after locking the 24p timeline. No reference redistribution."""
import argparse,json
from contextlib import ExitStack
from projector import ROOT,SRC,HERE,TEMP,EDITS,cv,np,Frames,writer,still,film,studio,frames
import review as old
from cinema import read
ART=SRC/'v258'
PAGE=ROOT/'design/GPT-execution-unsheathe.html'

def jsonpart(page,a,b):
    return json.loads(page.split('const '+a+'=',1)[1].split(';\nconst '+b+'=',1)[0])
def data():
    page=PAGE.read_text('utf8')
    return jsonpart(page,'candidates','refData'),jsonpart(page,'refData','experiments')

def check_edits(takes):
    for t in takes:
        k=t['key']
        ed=EDITS['v258/'+k]
        table=frames(ed['seq'])
        assert ed['peak']==t['anchor'] and len(table)==t['n']
        assert all(0<=f<t['n'] for f,_ in t['beats'])
        m=json.loads((ART/'edit'/(k+'.json')).read_text('utf8'))
        assert m['width']==1280 and m['fps']==24 and m['shots']==[list(x) for x in table]
        assert len(ed['select'])==len(set(ed['select']))==16

def boards(t):
    key=t['key']
    root=ART/'cover'
    with Frames(ART/'edit'/(key+'.mp4')) as pr:
        assert pr.length==t['n']
        out=root/(key+'.jpg')
        sheet=root/(key+'-keys.jpg')
        opening=root/(key+'-first.jpg')
        if any(p.exists() for p in (opening,out,sheet)):raise FileExistsError(key)
        still(opening,pr[0])
        still(out,cv.resize(pr[t['portrait']],(832,468),interpolation=cv.INTER_AREA))
        # Layout is a pose relation, not an interpolation guarantee. Two outside
        # angles for C were conceived in drawn animation after the first layout.
        strips=[]
        for pose,name,f in t['poses']:
            v,stem=name.split('/')
            cel=read(SRC/v/'keys'/(stem+'.png'))
            if isinstance(pose,int):
                camera=SRC/'v246/stage/layout'/f'{key}-{pose:03}.png'
                first='Layout  /  '+camera.stem,read(camera)
            else:
                v0,k0=pose.split('/')
                first='First pass  /  '+pose,read(SRC/v0/'keys'/(k0+'.png'))
            line=[first,
                  ('Cel  /  '+name,cel),('Edit  /  F%03d'%f,pr[f])]
            tiles=[]
            for text,img in line:
                tile=np.full((316,512,3),22,np.uint8)
                old.label(tile,text)
                tile[28:]=cv.resize(img[:,:,:3],(512,288),interpolation=cv.INTER_AREA)
                tiles.append(tile)
            strips.append(np.hstack(tiles))
        still(sheet,np.vstack(strips))

def together(t,refs):
    k=t['key']
    key,prop,_,margin=t['relation']
    ref=next(r for r in refs if r['key']==key)
    flag='anchor' if prop=='beat' else prop
    n=t[flag]
    with Frames(ART/'edit'/(k+'.mp4')) as a,Frames(SRC/ref['path']) as b,\
            writer(ART/'compare'/(k+'.mp4'),(1536,460),crf=14) as put:
        for f in range(a.length):
            g=f-n+ref[flag]
            tiles=[]
            for title,src,i in [('IV   /   '+k.upper(),a,f),('III   /   '+ref['key'][3:].upper(),b,g)]:
                j=max(0,min(i,src.length-1))
                tile=np.empty((460,768,3),'uint8')
                old.label(tile,title+'    F%03d'%j+('   HOLD' if i!=j else ''))
                tile[28:]=cv.resize(src[j],(768,432),interpolation=cv.INTER_AREA)
                tiles.append(tile)
            put(np.hstack(tiles))
    print('paired',k,key,flag,n,ref[flag])

def index_board(takes):
    # Look down a column to see a performance. Across a row, compare the same intention.
    path=ART/'compare'/'contact.jpg'
    if path.exists():raise FileExistsError(path)
    rows=[]
    labels=('DRAW','TURN','CUT','AFTER')
    with ExitStack() as stack:
        reels=[stack.enter_context(Frames(ART/'edit'/(t['key']+'.mp4'))) for t in takes]
        for r,label in enumerate(labels):
            columns=[]
            for t,m in zip(takes,reels):
                at=(t['portrait'],t['turn']-5,t['anchor']+1,t['n']-4)[r]
                box=np.full((320,518,3),17,np.uint8)
                old.label(box,t['letter']+'    '+label+'     F%03d'%at)
                box[28:316,:512]=cv.resize(m[at],(512,288),interpolation=cv.INTER_AREA)
                columns.append(box)
            rows.append(np.hstack(columns))
    still(path,np.vstack(rows))
def four(takes,refs):
    base=refs[0]
    cells=[('v245 / PIN',SRC/base['path'],24,base['anchor'],0,base['n']-1)]
    cells.extend((k['letter']+'  /  '+k['key'].upper(), ART/'edit'/(k['key']+'.mp4'),
                  24,k['anchor'],0,k['n']-1) for k in takes)
    old.quad(cells,ART/'compare/four.mp4')
def trials():
    arc=ART/'trials'/'camera.mp4'
    if not arc.exists():
        # Both edits begin identically. Start just before she spreads her arms.
        films=[SRC/'v257'/'edit'/(k+'.mp4') for k in ('crossing','crest')]
        with Frames(films[0]) as a,Frames(films[1]) as b,writer(arc,(1280,360),crf=14) as put:
            for f in range(51,104):
                put(np.hstack([cv.resize(x[f],(640,360),interpolation=cv.INTER_AREA) for x in (a,b)]))
    for a,b,label in TRIALS:
        dest=ART/'trials'/(label+'.mp4')
        if not dest.exists():studio.ab(film.footage(a),film.footage(b),dest)
def study(takes,refs):
    # Private review with local references, only in the editor's cache.
    primary=[(x['key'],ART/'edit'/(x['key']+'.mp4'),24,x['anchor'],0,x['n']-1) for x in takes]
    other=['225','overgrowth','tarot','shot']
    TEMP.mkdir(parents=True,exist_ok=True)
    for name in other:
        t=next(r for r in refs if r['key']==name)
        path=ROOT/'design'/t['path'] if t['path'].startswith('../') else SRC/t['path']
        old.quad([(name,path,t['fps'],t['anchor'],0,t['n']-1),*primary],TEMP/(name+'-sync.mp4'),
                 448,-max(k['anchor'] for k in takes),20)
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('commands',nargs='+',choices=['covers','slow','four','pairs','study','trials','check'])
    options=parser.parse_args()
    takes,refs=data()
    check_edits(takes)
    for c in options.commands:
        if c=='trials':trials()
        if c=='four':
            four(takes,refs)
            index_board(takes)
        if c=='study':study(takes,refs)
        for t in takes:
            movie=t['key']+'.mp4'
            if c=='covers':boards(t)
            if c=='pairs':together(t,refs)
            if c=='slow':old.slow(ART/'edit'/movie,ART/'slow'/movie)

TRIALS=[('withdraw','transom','eye'),('wheel','trace','lens'),
        ('downpull','plumb','drop'),('passage','lee','hand'),('stillcut','reachcut','wind'),
        ('surface','skim','lift'),('shore','hushcut','wake')]
if __name__=='__main__':main()
