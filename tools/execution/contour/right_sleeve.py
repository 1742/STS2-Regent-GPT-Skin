"""Right arm. A single line from fingertips to the character's right shoulder.
H3 is used for selective exposures only. All registration is on the *local*
cel, prior to the immutable 24 Hz camera, not on the frame.
"""
from stage import *
from pigment import grade

HI={'strand':17,'approach':22,'touch':7}
def develop_arm(research=False):
    # Only the strand pass supplies in-betweens for the issued negative.
    net=None
    for k,n in HI.items():
        if not research and k!="strand":continue
        path=TMP/(k+'.mkv')
        if not path.exists():
            if net is None:net=plates.model(plates.DEFAULT_MODEL)
            tmp=path.with_suffix('.part.mkv')
            plates.refine(HANDS/('rgb/'+k+'.mkv'),tmp,net,frames=list(range(n)),height=1080)
            tmp.rename(path)
        with Frames(path) as v:assert v.length==n
def capture(s,lib,r,src,reg=None):
    if isinstance(src,str):tex=film.read_take(s,cel('v288',src))
    else:
        k,n=src
        tex=film.read_take(s,lib.frame(HANDS/('rgb/'+k+'.mkv'),n),.88,lib.frame(TMP/(k+'.mkv'),n))
    mag,x,y,deg=r['camera']
    if reg is not None:
        factor,dx,dy=reg
        mag*=factor;x+=dx/1920;y+=dy/1080
    film.matte(s,tex,center=(.5+x,.5+y),scale=mag,roll=math.radians(deg))
    return grade(s.pixels('actor',4).copy(),r['t'])

def plate(region,f=2):
    return matte(region,HD,m=np.eye(2,3),feather=f/1.875)
def patch(a,b,q,blur=2):
    return mix(a,b,plate(q,blur))

def selection(t):
    if 9<=t<=16:return f'right{t-(t+1)%2:02}'
    if 17<=t<=18:return 'arch17'
    if 19<=t<=20:return 'arch19'
    if 21<=t<=22:return 'shoulder21'
    if 23<=t<=29:return ('strand',[2,4,5,6,7,9,10][t-23])
    if 30<=t<=31:return 'fold30'

# Leave the costume, long hair, other hand and the original tail behind the wrist.
HAND={9:[(100,350),(524,354),(584,399),(594,502),(550,600),(100,609)],
   11:[(112,358),(555,374),(595,424),(590,536),(531,656),(112,671)],
   13:[(0,381),(511,389),(579,439),(593,595),(519,730),(0,740)],
   15:[(0,410),(543,424),(676,508),(699,696),(576,884),(0,884)],
   17:[(0,394),(548,421),(677,471),(812,521),(978,621),(962,840),(874,930),(739,1000),(0,1020)]}
# The old over-crossed upper arm forces a new exposure of the bodice behind it.
# Protect the upper camera plate through the narrowing of the original eyes.
# Occlude the old hanging locks with the new raised shoulder. Each contour
# starts on empty sky and ends inside a single lavender plane under her cheek.
PINS={
 19:[(500,341),(612,434),(657,491),(699,501),(771,509),(846,538),(899,562),(934,549),(966,546),(1019,551)],
 21:[(476,310),(600,388),(638,472),(693,465),(749,469),(799,487),(854,516),(883,510),(922,499),(964,500),(1011,519)],
 23:[(476,310),(601,388),(638,473),(690,468),(746,474),(789,486),(846,520),(884,510),(921,504),(973,510),(1011,525)],
 24:[(483,345),(590,470),(644,473),(692,470),(743,481),(795,505),(829,517),(862,505),(917,501),(953,505),(1002,524)],
 26:[(471,364),(576,470),(639,472),(683,474),(733,488),(791,519),(825,502),(875,498),(921,501),(969,512),(1000,533)],
 28:[(419,369),(555,470),(627,468),(686,475),(736,495),(760,506),(791,487),(834,482),(889,485),(936,492),(991,515)],
 30:[(387,344),(522,444),(575,457),(613,459),(654,468),(701,479),(746,454),(790,440),(825,444),(887,454),(952,470)]}
def junction(a,b,q):
    """Find connected paths *between* line strokes. Never resample the drawing."""
    xx=np.arange(HD[0])
    y0,y1=152,666
    mid=np.interp(xx,q[:,0],q[:,1])
    # Room for a hair lock to sweep across the dress, but neither the knuckles
    # nor the source arm may be classified as hair.
    radius=np.interp(xx,[0,530,660,925,1060,1280,1430,1540,1700,1920],
                     [20,30,24,22,55,47,27,30,64,72])
    y=np.arange(y0,y1)
    z=(y[None,:]-mid[:,None])/radius[:,None]
    diff=cv.absdiff(a[y0:y1],b[y0:y1]).max(axis=2).astype('float32')
    energy=diff.T+.68*cv.blur(diff,(5,5)).T+11*z*z+np.maximum(0.,np.abs(z)-1.)*320
    n=len(y)
    route=np.zeros((HD[0],n),'int16')
    cost=energy[0].copy()
    # Two-way ramp. Limit slope so the join cannot jump across whole locks.
    levels=np.arange(-3,4)[:,None]
    penalty=np.abs(levels)*2+np.square(levels)*1.2
    col=np.arange(n)
    pred=(col[None,:]+levels).clip(0,n-1)
    for x in xx[1:]:
        block=cost[pred]+penalty
        arg=np.argmin(block,axis=0)
        route[x]=pred[arg,col]
        cost=block[arg,col]+energy[x]
    j=np.argmin(cost);xy=[]
    for x in xx[::-1]:
        xy.append([x,j+y0]);j=route[x,j]
    # The wrist is an actual occlusion edge. The seam must not seek
    # matches between the bright cuff and hair behind that cuff.
    yy=np.asarray(xy)[::-1,1]
    free=np.interp(xx,[0,994,1065,1470,1560,1920],[0,0,1,1,0,0])
    seam=np.c_[xx,mid+free*(yy-mid)]
    return patch(b,a,[(0,0),*seam,(1920,0)],1.25)

def hood(a,b,t):
    k=max(i for i in PINS if i<=t)
    p=PINS[k]
    # At drawing changes the upper face, eyes, colour, hair and the entire
    # dangling tassel retain the original camera. Do not blend through either iris.
    if t<=20:
        join=[(1060,510),(1131,500),(1210,466),(1260,403),(1324,501),(1441,526),(1496,523),(1631,535),(1920,489)]
    elif t<=24:
        join=[(1067,535),(1160,580),(1227,543),(1285,476),(1352,541),(1430,565),(1554,572),(1660,564),(1920,547)]
    elif t<=29:
        join=[(1058,539),(1144,565),(1213,572),(1297,492),(1351,533),(1442,578),(1546,594),(1664,578),(1920,561)]
    else:
        join=[(1031,497),(1120,540),(1216,559),(1312,504),(1373,468),(1431,535),(1500,559),(1575,550),(1650,516),(1920,501)]
    q=chain([*p,*join],.48)
    return junction(a,b,np.vstack([[0,196],q]))

def sleeve(s,lib,r,a,finish=False,early=False):
    t=r['t'];src=selection(t)
    if not src:return a
    b=capture(s,lib,r,src)
    if t<=18:return patch(a,b,HAND[t-(t+1)%2],3)
    if (25 if early else 24)<=t<=27:
        # H3 introduces the prop in F024–026, pulls it away in F027 and
        # returns in F028. Keep the first continuous contact of the old cut.
        # There are detached flecks plus one *connected* spur at the nail.
        n,blob,stats,_=cv.connectedComponentsWithStats((b[:,:,3]>0).astype('uint8'))
        for i in range(1,n):
            x,y,w,h,_=stats[i]
            if y>936 and (x+w<420 or (835<x<1200 and w<170)):
                b[blob==i]=0
        if t==26 and not early:
            b[993:,:220]=0
            y,x=np.mgrid[1066:1080,220:262]
            b[1066:1080,220:262][(x<229+np.maximum(y-1073,0)**2*.269)]=0
        if t in (26,27) and not early:
            # Restore a thumb-sized patch of the tunic from the adjacent
            # clear exposure under precisely the current camera.
            clear=capture(s,lib,r,selection(25))
            b=patch(b,clear,[(1063,1081),(1139,1014),(1178,1018),(1174,1081)],2.2)
    c=hood(a,b,t)
    if finish and t in (19,20):
        from locks import fringe
        c=fringe(c,b)
    return c

def sample_shot(tag,save=False):
    views=[]
    path=TMP/(tag+'.mp4') if not save else HANDS/('proof/'+tag+'.mp4')
    with writer(path,(1920,1080),24,13) as put:
        for s,t,r,o,b in contact('take',0,39):
            colour=bent(s,r,b)
            old=bent(s,r,o)
            out=flatten(b)
            put(cv.resize(np.vstack([np.hstack([flatten(o),out]),np.hstack([old,colour])]),(1920,1080),interpolation=3))
            if t>=7 and t<=34:
                views.append((t,np.hstack([out,colour])))
                if t in [9,11,13,15,17,19,21,23,25,27,28,29,30,31,32]:
                    still(TMP/(tag+str(t)+'.jpg'),out[272:])
    for i in range(0,len(views),7):sheet(tag+'-' + str(i),views[i:i+7],1,976)

def straight(t):
    if t<9 or t>=32:return
    if t<=22:return {9:('approach',5),11:('approach',7),13:'right13',15:('approach',11),
            17:'right17',19:('approach',18),21:'shoulder21'}[t-(t+1)%2]
    return ('strand',[2,4,6,7,8,9,10,12,15][t-23])

def contact(stage='test',first=7,last=34):
    rs=timing(PRE)
    s=film.studio(HD)
    with Reel() as lib:
        for t,old in reel(first,last,PRE):
            r=rs[t]
            src=straight(t)
            if not src:a=old
            elif stage=='test':a=capture(s,lib,r,src)
            else:a=sleeve(s,lib,r,old,early=True)
            yield s,t,r,old,a

def register(src='test',tag='reg'):
    pairs=[]
    for s,t,r,o,b in contact(src,9,31):
        if t%2==0 and t<23:continue
        pairs.append((t,np.hstack([flatten(o),flatten(b)])))
    for i in range(0,len(pairs),6):sheet(tag+str(i),pairs[i:i+6],1,1192)
if __name__=='__main__':
    if 'hd' in sys.argv:develop_arm(research=True)
    if 'proof' in sys.argv:sample_shot(sys.argv[-1],'publish' in sys.argv)
    if 'register' in sys.argv:register()
