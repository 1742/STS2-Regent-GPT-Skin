"""Render the rear waist in four depths. The locks cross the vent twice.
Normalized hair silhouettes use the belt BEFORE the moving opening offset.
"""
from stage import *
from scutes import *

def crop(g,v):
    return g.cutout(np.array(v)*g.ru+table(BELT,g.t))

def hair(g):
    t=g.t
    if t==86:
        return crop(g,np.vstack([[[-4,-.49],[1.03,-.45]],path4((1.03,-.45),(.74,.22),(.34,1.14),(-.66,2.15),
                        (-1.18,2.31),(-2.12,2.34),(-3.6,1.77))]))
    if t==87:
        main=crop(g,path4((-3.9,-.56),(-1.3,.26),(.46,.16),(1.5,-.93),
                  (2,-1.),(2.5,-.99),(3.03,-.64),
                  (3.11,.92),(1.82,2.78),(.405,3.37),
                  (-.76,3.62),(-2.22,3.16),(-3.89,2.73)))
        lock=crop(g,path4((1.98,-1.3),(2.61,-1.03),(1.86,.658),(.365,1.11),
                 (1.94,1.165),(3.1,-.62),(3.04,-1.42)))
        return cv.subtract(main,lock)
    if t==88:
        return crop(g,path4((-3.,-.43),(-2.54,.08),(-1.61,.03),(-1.27,.033),
                   (-.29,.395),(.9,-.068),(1.326,-.945),
                   (2.71,-.21),(3.04,.273),(5.007,.71),
                   (4.9,1.98),(2.83,3.862),(1.234,2.898),
                   (1.46,3.33),(1.83,3.739),(2.89,4.3),
                   (1.42,4.69),(-1.37,4.8),(-3.7,4.69)))
    if t in (103,104):
        if t==103:
            lock=path4((3.118,-1.435),(3.99,-.527),(5.7,-.181),(6.42,-1.42),
                    (6.66,-1.67),(6.78,-1.82),(6.78,-1.97),
                    (5.78,-.622),(4.17,-.719),(3.118,-1.435))
        else:lock=path4((3.281,-1.289),(3.88,-.215),(5.18,-.006),(6.676,-.951),
                        (5.65,-.663),(4.19,-.453),(3.281,-1.289))
        return 255-crop(g,lock)
    if t==105:
        return crop(g,np.vstack([[[-3.45,-1.45],[-.861,-1.45]],
            path4((-.86,-1.45),(.214,-.02),(.839,-.065),(2.527,.274),
                  (3.68,.646),(4.545,.383),(4.95,1.31)),
             [[4.98,2.65],[-3.45,2.65]]]))
    if t==108:
        return crop(g,path4((.622,.79),(1.62,.895),(3.936,.472),(6.15,-.979),
                 (6.22,-.384),(5.925,.94),(3.727,1.17),
                 (2.43,1.247),(1.474,1.036),(.622,.79)))
    if t==109:
        high=crop(g,path4((-3.4,.012),(-1.72,.617),(-.267,1.976),(1.698,1.068),
                         (1.306,1.747),(-.89,3.216),(-3.4,1.99)))
        crown=crop(g,path4((-2.,-1.9),(-2.34,-.61),(-1.346,.503),(-.753,-.012),
                     (-1.638,.218),(-1.585,-1.177),(-1.415,-1.9)))
        return 255-cv.max(high,crown)
    if t in (110,111):
        end=[-.785,-.021] if t==110 else [-.992,.00]
        return 255-crop(g,path4((-2.45,-2.),(-2.682,-.12),(-1.43,1.02),end,
                       (-1.674,.454),(-2.266,-.564),(-1.77,-2)))
    return 255

def skirt(j):
    # The black central gore is part of the original moving skirt. Add only
    # the fabric under tension around the opening. Do not redraw the gore.
    g=j.g
    g.begin()
    # Set the turning point just to the left of the belt gem. The two sides
    # of the split converge below the moving sash.
    N,L=j.N,j.L
    crest=[-.025,.048]
    aft=pt(j.b,.244)
    x=-1.114+min(.042,g.flare*.226)
    tip=[x,2.298]
    fold=path4(crest,(-.506,.12),(-.89,.604),(-.954,1.183),
              (-1.004,1.564),(x+.041,1.925),tip)
    free=line(crest,(-.83,.311),(-.69,1.11),tip)
    shadow=line(tip,(-.61,1.804),(-.33,1.786),aft)
    g.fill(np.vstack([fold,shadow,pt(j.t,.287),crest]),(66,48,78))
    g.tip(fold,(78,57,91),.023)
    g.fill(np.vstack([free,fold[::-1]]),(184,158,192))
    # A lifted pale edge on the far side grows shallower when the tail rises.
    b=pt(j.t,.489)
    trim=line(crest,(.768,.028),(.966,b[1]-.346),b)
    inner=line(b,(.92,b[1]+.079),(.526,.215),(.004,.081))
    g.fill(np.vstack([trim,inner]),(249,235,229))
    g.tip(trim,(146,113,151),.019)
    g.fill(np.vstack([inner,line(inner[-1],(.678,.179),(.94,b[1]-.047),b)]),(201,176,205))
    g.tip(inner,(141,106,145),.016)
    return g.pg.read()

def cuff(j):
    # Roll the lip over the first scale at the left. Its right corner
    # disappears over the narrow illuminated ridge.
    g=j.g;g.begin()
    a=pt(j.n,.055)
    b=pt(j.t,.49)
    l=[-.015,.045]
    turn=path4(a,(-.893,.708),(-.481,.183),l,
             (.589,.101),(.917,b[1]-.127),b)
    inner=path4(a,(-.749,.56),(-.319,.326),(.04,.271),
                   (.69,.225),(1.01,b[1]+.113),b)
    g.fill(np.vstack([turn,inner[::-1]]),(72,54,87))
    g.draw(inner,(63,46,78),.021)
    rim=line(l,(.566,.104),(.834,b[1]-.332),b)
    g.fill(np.vstack([rim,turn[36:][::-1]]),(249,233,227))
    g.tip(rim,(117,91,124),.017,.43)
    near=line(l,(-.587,.095),(-.862,.478),a)
    fold=line(l,(-.368,.116),(-.798,.616),a)
    g.fill(np.vstack([near,fold[::-1]]),(238,217,218))
    g.fill(np.vstack([near,turn[:36]]),(185,155,194))
    g.tip(near,(89,67,106),.021)
    return g.pg.read()

def ramp(v):
    return np.uint8(255*np.clip(v,0.,1.))

def cast(g,a,plate):
    # Compact cel shadow at contact, broader penumbra as the tail leaves
    # the cloth. Both are clipped to fabric and respect premultiplied alpha.
    alpha=plate[:,:,3];h,w=alpha.shape
    falloff=np.minimum(np.clip((g.X+1.4)*.91,.0,1.),np.clip((4.55-g.X)/1.3,.0,1.))
    def drift(k,sig):
        amount=1.+np.clip(g.X*.236,-.32,.67)
        y,x=np.mgrid[:h,:w].astype('float32')
        m=cv.remap(alpha,x+np.float32(.056*k*g.ru*amount),y-np.float32(.285*k*g.ru*amount),
                         cv.INTER_LINEAR,borderMode=cv.BORDER_CONSTANT)
        return cv.GaussianBlur(m,(0,0),g.ru*sig)
    weight=ramp((drift(1.48,.101)*.29+drift(1.043,.015)*.39)/255.*falloff)
    shade=a.copy()
    l=cv.cvtColor(a,cv.COLOR_RGBA2GRAY)
    un=np.minimum(1.,l.astype('float32')/226.)
    for i,c in enumerate((135,99,154)):
        shade[:,:,i]=np.uint8(c*un)
    return mix(a,shade,weight)

def change(g,actor0,body0,finish=False):
    j=Joint(g)
    plate=j.paint()
    sub=g.pick
    a=actor0[sub].copy()
    B=body0[sub].copy()
    # Only a partial holdout under F116-128. Do not touch the upper body.
    if g.t>=116:
        B=mix(a,B,ramp(np.minimum((g.Y+.09)*14.,(g.X+1.39)*7)))
    elif g.t<=88 or g.t in (105,108):B=a
    vent=skirt(j)
    b=over(B,vent)
    b=mix(B,b,ramp((2.112-g.Y)*1.80))
    b=cast(g,b,plate)
    b=over(b,plate)
    # Contact falls on the very first plate. Stop as it enters direct light.
    # Arc follows the sash. The darkest part is right underneath its lip.
    z=1.-np.clip((g.Y-.336-g.X*.10+g.X*g.X*.18)/.199,0.,1.)
    z*=np.clip((1.21-np.abs(g.X))/.413,.0,1.)
    ink=b.copy()
    ink[:,:,:3]=np.uint8(np.array((.49,.436,.59))*b[:,:,:3])
    b=mix(b,ink,np.minimum(ramp(.92*z),plate[:,:,3]))
    b=over(b,cuff(j))
    xcut=5.28 if g.cut or g.t in (105,108) else 13.88
    amt=ramp(np.minimum(np.minimum((xcut-g.X)*1.49,(5.91-g.Y)*1.52),
                        np.minimum((g.X+2.97)*2.67,(g.Y+1.53)*2.45)))
    window=hair(g)
    if finish:
        from locks import mask
        window=mask(g,window)
    if not np.isscalar(window):amt=cv.min(amt,window)
    return mix(a,b,amt)

def costume(s,lib,r,a,finish=False):
    if not eligible(r['t']):return a
    g=Gate(r);body=under(s,lib,r)
    f=a.copy()
    f[g.pick]=change(g,a,body,finish)
    return f

def close(a,t,r):
    if t>=86:
        g=Gate(r)
        ox,oy=g.origin
        R=g.ru
    else:ox,oy,R=960,810,62
    w,h=584,378
    p=np.array([[R*9.64/w,0,ox-3.22*R],[0,R*9.64/w,oy-1.606*R]])
    out=cv.warpAffine(flatten(a),p,(w,h),flags=cv.WARP_INVERSE_MAP|cv.INTER_CUBIC)
    return out
def review(tag,choice,views=True):
    prepare()
    rs=timing(LOCK)
    seq=[]
    s=film.studio(HD)
    with Reel({'pleat':HEM}) as lib:
        for t,a in reel(min(choice),max(choice),LOCK):
            if t not in choice:continue
            r=rs[t]
            b=costume(s,lib,r,a)
            q=close(b,t,r)
            if views:still(TMP/(tag+str(t)+'.jpg'),q)
            seq.append((t,q))
    for i in range(0,len(seq),12):
        proof(tag+'_'+str(i),seq[i:i+12],3,444)
if __name__=='__main__':
    choice=[86,87,88,89,93,98,101,102,103,104,105,108,109,110,111,112,113,114,115,116,118,120,125,128]
    review(sys.argv[1],choice)
