"""Single-stream frame-locked A/B from the lossless v285 and v287 plates."""
from print_cels import *
from proof import waist
from dailies import tile,band,phase,SIDE
from negative import cel as drawing
def frame(a,t,area):
    if area=='tail':return waist(a,t)
    a=flatten(a)
    if area=='hand':return a[360:,:1280]
    x,y=map(int,table({0:(961,338),14:(1018,310),20:(1115,283),30:(1115,296),
        32:(1107,372),36:(999,412),42:(953,377),49:(1040,411),54:(1090,457),
        57:(1063,438),60:(990,356),69:(934,349),74:(1067,498),77:(1123,528),
        81:(961,325),87:(859,330),97:(845,317),105:(780,367),109:(826,320),
        114:(851,298),128:(921,317)},t))
    return a[y-270:y+270,x-480:x+480]
def pair(a,b,t,mark,movie):
    movie(np.hstack([tile(a,'v285   ·   第五轮',t,False,mark),tile(b,'v287   ·   作画修订',t,True,mark)]))
def reels(out):
    d=out/'compare'
    with writer(d/'sync.mp4',SIDE,24,11) as put:
        for t,(a,b) in enumerate(zip(video(OLD/'master/film.mkv'),video(out/'master/film.mkv'),strict=True)):
            pair(a,b,t,phase(t),put)
        assert t==128
    half(d/'sync.mp4',out/'half/sync.mp4')
    tracks={'hand':(10,37,'右手'), 'tail':(80,128,'后腰'), 'ink':(0,128,'人物局部')}
    with ExitStack()as stack:
        writers={k:stack.enter_context(writer(d/(k+'.mp4'),SIDE,24,10)) for k in tracks}
        for (t,a),(n,b) in zip(reel(),reel(src=out),strict=True):
            assert n==t
            for k,(first,last,tag) in tracks.items():
                if first<=t<=last:pair(frame(a,t,k),frame(b,t,k),t,tag,writers[k])
def boards(out):
    # Source cels: same field registration on both sides. Before any brow
    # substitutions, animated plate assembly, light, shutter or video encoding.
    rows=timing(OLD)
    raw=[];actual=[]
    for t in (17,34,48,51,59,91,101):
        row=rows[t]
        name=row['drawing']
        c=drawing(*name.split('/'))
        m=affine(row,HD)
        m[:,:2]*=1024/c.shape[1]
        field=cv.warpAffine(c,m,HD)
        a=cv.cvtColor(field,cv.COLOR_RGB2RGBA)
        b=grade(a,t)
        raw.append(np.hstack([np.vstack([frame(img,t,'ink')[70:470,96:864],band(768,title,name,t,new)])
            for img,title,new in [(a,'原画 · 摄影套位',False),(b,'原画 · 试套新线色',True)]]))
    still(out/'gallery/lines.png',np.vstack(raw))
    for (t,a),(_,b) in zip(reel(),reel(src=out),strict=True):
        if t not in (17,32,34,46,48,49,54,59,81,101):continue
        actual.append(np.hstack([np.vstack([frame(img,t,'ink')[105:435,144:816],band(672,title,phase(t),t,new)])
            for img,title,new in [(a,'v285 · 人物底片',False),(b,'v287 · 人物底片',True)]]))
    still(out/'gallery/cels.png',np.vstack(actual))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--dest',type=Path,default=OUT)
    out=p.parse_args().dest
    reels(out);boards(out)
