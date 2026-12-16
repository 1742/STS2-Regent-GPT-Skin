"""Review prints from the same camera frames. Labels never cover the art."""
from stage import *
from fitting import waist
from dailies import tile,band,phase,SIDE
from compare import frame as face
from negative import cel as drawing
from pigment import grade
from contextlib import ExitStack

def arms(a):
    # Include the complete silhouette between the black sleeve and bodice.
    return flatten(a)[216:,:1536]
def pair(a,b,tag,t,label):
    return np.hstack([tile(a,tag,t,False,label),tile(b,'v291',t,True,label)])
def reels(out):
    c=out/'compare'
    with writer(c/'sync.mp4',SIDE,24,11) as put:
        for t,(a,b) in enumerate(zip(video(LOCK/'master/film.mkv'),video(out/'master/film.mkv'),strict=True)):
            put(pair(a,b,'v285',t,phase(t)))
        assert t==128
    half(c/'sync.mp4',out/'half/sync.mp4')
    rs=timing(LOCK)
    with ExitStack() as stack:
        hand,tail,ink=[stack.enter_context(writer(c/(k+'.mp4'),SIDE,24,10)) for k in ['hand','tail','ink']]
        for (t,a),(n,b),(m,u) in zip(reel(src=PRE),reel(src=out),reel(src=LOCK),strict=True):
            assert n==m==t
            if 7<=t<=35:hand(pair(arms(a),arms(b),'v287',t,'右肩与手指'))
            if 80<=t<=128:tail(pair(waist(a,t,rs[t]),waist(b,t,rs[t]),'v287',t,'发束与后裙'))
            ink(pair(face(u,t,'ink'),face(b,t,'ink'),'v285',t,'人物局部'))
    for k in ('hand','tail'):half(c/(k+'.mp4'),out/('half/'+k+'.mp4'))
def panel(a,b,t,tag,left='v287',right='v291',w=788):
    def side(x,n,new):
        img=cv.resize(x,(w,round(w*a.shape[0]/a.shape[1])),interpolation=cv.INTER_AREA)
        return np.vstack([img,band(w,n,tag,t,new)])
    return np.hstack([side(a,left,False),side(b,right,True)])
def boards(out):
    local_gallery.STOPS=(0,17,21,28,48,87,109,128)
    local_gallery.STILLS=[0,17,19,21,28,30,48,102,112,128]
    local_gallery.PAGES={
        'contact':[0,7,15,19,21,26,30,34,39,48,55,61,70,79,86,92,98,104,112,128],
        'light':[9,11,13,15,17,19,21,23,24,25,26,27,28,29,30,34],
        'cut':[85,86,87,88,89,94,99,102,104,105,108,109,112,114,116,128]}
    d=out/'gallery'
    local_gallery.export(out)
    raw=read(HANDS/'keys/right1.png')[:,:,:3]
    fixed=read(HANDS/'keys/shoulder21.png')[:,:,:3]
    still(d/'shoulder.png',panel(raw,fixed,21,'肩线','right1 · 错肩试稿','shoulder21 · 修正稿',1240))
    rs=timing(LOCK)
    clean=[];vents=[];actual=[];drawings=[]
    for (t,a),(m,b),(n,u) in zip(reel(src=PRE),reel(src=out),reel(src=LOCK),strict=True):
        assert t==m==n
        if t in (13,17,19,21,26,30):
            clean.append(panel(arms(a),arms(b),t,'手背至右肩'))
        if t in (87,92,102,109,112,128):
            vents.append(panel(waist(a,t,rs[t]),waist(b,t,rs[t]),t,'后裙与近侧鳞片'))
        if t in (17,19,21,27,30,34,87,89,102,109,112,128):
            still(d/f'A{t:03}.png',flatten(b))
        if t in (17,32,34,46,48,49,54,59,81,101):
            actual.append(panel(face(u,t,'ink')[111:435,144:816],face(b,t,'ink')[111:435,144:816],t,
                       phase(t),'v285 · 人物底片','v291 · 人物底片',672))
        if t in (34,48,51,59,91,101):
            name=rs[t]['drawing']
            src=drawing(*name.split('/'))
            mtx=affine(rs[t],HD)
            mtx[:,:2]*=1024/src.shape[1]
            rgba=cv.cvtColor(cv.warpAffine(src,mtx,HD),cv.COLOR_RGB2RGBA)
            test=grade(rgba,t)
            drawings.append(panel(face(rgba,t,'ink')[70:470,96:864],face(test,t,'ink')[70:470,96:864],t,
                         name,'原画 · 摄影套位','原画 · 试套线色',768))
    for k,parts in [('arm',clean),('fold',vents),('cels',actual),('lines',drawings)]:
        still(d/(k+'.png'),np.vstack(parts))
