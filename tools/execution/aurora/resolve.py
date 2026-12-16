"""v278. Thin cel ink on the extreme close-up. Work at the 1080 camera.
The facial proportions are from reach14, lucent and catch. The far corner
is shorter as the head turns. This layer never moves an eye or a strand.
"""
from sunlit import *

# Mouth midpoints in camera space, nose to lip distance set by the adjacent keys.
# Maximum coverage for the line, to compensate for what is still on the negative.
CLOSE={
    19:(1103,456,16.9,-.28,.44),20:(1111,454,17.1,-.28,.44),
    23:(1119,479.5,17.8,-.28,.39),24:(1111,486.5,17.8,-.28,.39),
    25:(1107,492,17.7,-.28,.37),26:(1114,495,17.7,-.28,.37),
    27:(1128,498,17.9,-.255,.37),28:(1140,502.5,18.1,-.253,.43),
    29:(1151,505,18.8,-.24,.44),30:(1173,501.5,20.,-.225,.29),
    31:(1178,503.5,20.1,-.225,.31)
}

def breath(art,t):
    if t not in CLOSE and t not in (21,22,32,33):return art
    out=art.copy()
    if t in (25,26):
        # The flicker at the foot of the first two exposures is the hem of a
        # second, spurious guard. Complete the sleeve above the edge of frame.
        cloth=out[1044:,1370:1464,:3]
        alpha=(cloth[:,:,0]>124).astype('uint8')
        alpha=cv.dilate(alpha,np.ones((7,7),'uint8'))
        cloth[:]=np.where(alpha[:,:,None]!=0,out[1010:1046,1336:1430,:3],cloth)
    if t in CLOSE:
        x,y,r,s,k=CLOSE[t]
        ox,oy=round(x)-34,round(y)-21
        skin=out[oy:oy+42,ox:ox+68,:3]
        v,u=np.mgrid[:42,:68].astype(np.float32)
        u=(u+ox-x)/r
        # One interrupted, tapered line. As the hand closes, the lips press
        # slightly closer and the little rise at the outer corner subsides.
        ph=S(27,31,t)
        v-=y-oy+u*r*s+(1.25-ph*.82)*(u*u-.52)-.86*u**3
        thick=(.70+.23*np.exp(-((u+.86)*9)**2))*(1.+.12*ph)
        taper=np.clip(3.5*(1.-np.abs(u)),0.,1.)
        ink=np.exp(-(v/thick)**2*.71)*taper
        ink*=1.-(.39+.33*ph)*np.exp(-((u+.31)*9.)**2)
        ink+=.42*np.exp(-((u+.924)*11.)**2-((v-.88)*.64)**2)
        src=skin.astype(np.float32)
        edge=cv.GaussianBlur(src,(0,0),2.)-src
        line=np.minimum(ink[...,None]*k,np.clip((61.-edge)/91.,0.,.52))
        pigment=np.array([101.,51.,88.])
        skin[:]=np.clip((src+(pigment-src)*line).round(),0,255)
    else:
        x,y,w=[(1131,470,25),(1128,473,25),(1181,492,34),(1168,486,34)][(21,22,32,33).index(t)]
        local=out[y-17:y+17,x-w:x+w,:3]
        detail=cv.GaussianBlur(local,(0,0),2.).astype(np.float32)-local
        local[:]=np.clip(local-.39*detail.clip(0,48),0,255)
    return out

def revised():
    rows=sheet_hd()
    for r in rows:
        t=r['t']
        if 13<=t<=16:
            r['fingers']='v278/contact'+('13' if t<=14 else '15')
        if t in (111,113,115):
            r.update(shot='current',id={111:2,113:10,115:18}[t],reference='bridge',drawing='v278/fly'+str(t))
        if t==111:r['camera']=[1.026,-.024,.044,-.43]
        if t==113:r['camera']=[1.195,-.035,.103,-.45]
    return rows

def inbetween(size,r):
    # Re-project the tail across the change of field from the last close-up
    # to the full-figure drawing, the same exposure as the new hair in-between.
    rows=sheet_hd()
    band=[];widths=[]
    for i in (108,110,112,114,116):
        radius,points,sign=path(i,'planted')
        m=affine(rows[i],size)
        band.append([i,*((points@m[:,:2].T+m[:,2]).ravel())])
        widths.append([i,radius*np.linalg.norm(m[:,0])])
    t=r['t']
    xy=np.asarray(sample(band,t)).reshape(-1,2)
    w=sample(widths,t)[0]
    k=3
    p=np.zeros([k*size[1],k*size[0],4],'uint8')
    Tail(w,xy,-1.).paint(np.eye(2,3)*k,p)
    return cv.resize(p,size,interpolation=cv.INTER_AREA)

def takes(s,lib,r,a):
    if 'fingers' in r:
        alt=actor(s,lib,dict(r,drawing=r['fingers']))
        # Just the near fingers and cuff. Leave her gaze and hair exposure alone.
        m=affine(r,s.size)
        mid=378 if r['t']<15 else 450
        q=[(-180,110),(mid-60,134),(mid,228),(mid,357),(mid-63,465),(-180,500)]
        a=mix(a,alt,matte(q,s.size,m,2.25))
    if r['t'] in (111,113,115):
        a=over(inbetween(s.size,r),actor(s,lib,r))
    return breath(a,r['t'])

def exposures(first=0,last=128,version=4):
    base=sheet_hd() if version<4 else revised()
    s=film.studio(HD)
    with Reel() as lib:
        for t,art in enumerate(read_rgba(first=first,last=last),first):
            r=base[t]
            yield r,art if version<4 else takes(s,lib,r,art)
