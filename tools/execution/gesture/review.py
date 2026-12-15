"""Playback derivatives only. The three primary movies are made by assemble.py.
No external reference footage is copied into the art tree.
"""
import argparse
from contextlib import ExitStack
from assemble import ROOT,SRC,cv,np,film,Frames,writer,still,ab,json,HERE
from cinema import read,ffrun

ART=SRC/'v245'
TEMP=ROOT/'.godot/lord/gesture'
def data():
    page=(ROOT/'design/GPT-execution-gesture.html').read_text('utf8')
    return {'takes': json.loads(page.split('const candidates=',1)[1].split(';\nconst refData=',1)[0])}
def label(frame,words,shade=(248,231,189)):
    h,w=frame.shape[:2]
    cv.rectangle(frame,(0,0),(w,27),(23,22,47),-1)
    cv.putText(frame,words,(12,19),cv.FONT_HERSHEY_DUPLEX,.52,shade,1,cv.LINE_AA)

def slow(movie,out):
    # Preserve coded picture order, B frames and every decoded pixel.
    out.parent.mkdir(parents=True,exist_ok=True)
    ffrun('-i',movie,'-map','0:v','-c','copy','-bsf:v',
         'setts=pts=2*PTS:dts=2*DTS:duration=2*DURATION','-movflags','+faststart',out)
    with Frames(movie) as a,Frames(out) as b:
        assert b.length==a.length and abs(b.cap.get(5)-12)<1e-4
        assert all(np.array_equal(a[f],b[f]) for f in range(a.length))
    print('All pictures matched at half speed',out,flush=True)
def covers(t):
    key=t['key']
    out=ART/'cover'
    with Frames(ART/'edit'/(key+'.mp4')) as pr:
        assert pr.length==t['n']
        still(out/(key+'.jpg'),cv.resize(pr[t['portrait']],(832,468),interpolation=cv.INTER_AREA))
    # Read across to see which decisions the redraw and the performance retained.
    strips=[]
    with Frames(ART/'edit'/(key+'.mp4')) as pr:
        for name,f in zip(t['art'],t['samples'],strict=True):
            rec=json.loads((HERE/('prompts/'+name+'.json')).read_text('utf8'))
            rig=next(ROOT/r for r in rec['references'] if '/stage/layout/' in r)
            views=[('Layout  /  '+rig.stem,read(rig)),('Cel  /  '+name,read(ROOT/rec['output'])),
                   ('Edit  /  F%03d'%f,pr[f])]
            tiles=[]
            for text,frame in views:
                tile=np.full((316,512,3),22,np.uint8)
                label(tile,text)
                tile[28:]=cv.resize(frame[:,:,:3],(512,288),interpolation=cv.INTER_AREA)
                tiles.append(tile)
            strips.append(np.hstack(tiles))
    still(out/(key+'-keys.jpg'),np.vstack(strips))

def quad(cells,out,width=768,start=None,end=None):
    # Release is zero. Different lengths stay at 1x. Hold outside the excerpt only.
    # Tuple is (title,path,fps,zero,first,last). Reference 30 fps is sampled at 24 here
    # for a temporary study only. The review page plays the original local 30 fps files.
    h=width*9//16
    if start is None:start=min(round((a-z)/fps*24) for k,p,fps,z,a,b in cells)
    if end is None:end=max(round((b-z)/fps*24) for k,p,fps,z,a,b in cells)
    with ExitStack() as stack,writer(out,(2*width,2*(h+28)),crf=15) as emit:
        sources=[stack.enter_context(Frames(p)) for k,p,fps,z,a,b in cells]
        for tick in range(start,end+1):
            tiles=[]
            for (k,p,fps,z,a,b),src in zip(cells,sources):
                f=round(tick*fps/24)+z
                i=max(a,min(b,f))
                pane=np.full((h+28,width,3),19,'uint8')
                label(pane,k+'    F%03d'%i+('    HOLD' if i!=f else ''), (166,159,189) if i!=f else (248,231,189))
                pane[28:]=cv.resize(src[i],(width,h),interpolation=cv.INTER_AREA)
                tiles.append(pane)
            emit(np.vstack((np.hstack(tiles[:2]),np.hstack(tiles[2:]))))
    print(out,start,end)
def comparisons():
    t=data()['takes']
    cells=[('v225',SRC/'v225/match/film.mp4',24,185,0,205)]
    cells.extend((k['letter']+'  /  '+k['key'].upper(), ART/'edit'/(k['key']+'.mp4'),
                  24,k['anchor'],0,k['n']-1) for k in t)
    quad(cells,ART/'compare/four.mp4',start=-max(k['anchor'] for k in t))
def study():
    claude=ROOT/'references/execution/claude'
    refs=[('Astra',SRC/'../eclipse/v015/acting.mp4',24,86,0,116)]
    refs.extend((name,claude/(name+'-parts')/'a.mp4',30,z,0,n-1)
               for name,z,n in [('overgrowth',121,145),('tarot',110,182),('shot',118,132)])
    quad(refs,TEMP/'references-aligned.mp4',544,-97,20)
def first_pair():
    for a,b,p in [('unpin','unpinGuide','v234/pin-guide'),('liftcut','liftGuide','v239/reach-guide')]:
        out=SRC/(p+'.mp4')
        if not out.is_file():ab(film.footage(a),film.footage(b),out)
def trials():
    first_pair()
    if not (SRC/'v243/roll.mp4').exists():
        ab(SRC/'v243/edit/dive.mp4',SRC/'v243/edit/skyroll.mp4',SRC/'v243/roll.mp4')
    for a,b,n in [('turnFree','turnout','turn'),('rollFree','cartwheel','roll'),
                  ('courtArc','reverie','sweep'),('swoop','plunge','dive'),('rearFree','reverie','rear')]:
        out=SRC/'v242'/(n+'.mp4')
        if not out.exists():
            ab(film.footage(a),film.footage(b),out)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('actions',nargs='+',choices=['slow','covers','quad','study','trials'])
    for action in p.parse_args().actions:
        if action=='quad':comparisons()
        elif action=='study':study()
        elif action=='trials':trials()
        else:
            for t in data()['takes']:
                name=t['key']+'.mp4'
                if action=='covers':covers(t)
                else:slow(ART/'edit'/name,ART/'slow'/name)
