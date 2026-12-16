"""The chosen passage across the crown. Short, position-dependent exposures.
Do not smear the negative. Apply the exposure to the color shot only."""
from aperture import *
# Left and right eyes, nose tip and width, in 1080p. Only develop the existing
# thin lines from the pale cel. No relocation, replacement or 'beauty' pass.
FEATURES={61:(907,369,1019,356,995,406,63),68:(884,353,980,342,958,386,56),
          69:(901,373,1003,354,983,397,64),70:(904,375,1008,354,985,400,64),
          71:(919,397,1031,379,1008,430,68),72:(916,389,1035,371,1008,420,68)}

def develop_line(art,t):
    if t not in FEATURES:return art
    out=art.copy()
    lx,ly,rx,ry,cx,cy,w=FEATURES[t]
    x,y=lx-67,min(ly,ry)-58
    img=out[y:cy+84,x:rx+67,:3]
    v,u=np.mgrid[y:cy+84,x:rx+67].astype(np.float32)
    ash=np.maximum.reduce([np.exp(-((u-ex)/43.)**2-((v-ey)/29.)**2) for ex,ey in [(lx,ly),(rx,ry)]])
    mask=np.exp(-((u-cx+.11*w)/(.59*w))**2-((v-cy-.21*w)/(.71*w))**2)
    src=img.astype('float32')
    contrast=cv.GaussianBlur(src,(0,0),3.0)-src
    small=(contrast[:,:,1]*.57+contrast[:,:,0]*.39+contrast[:,:,2]*.04).clip(0,36)
    limit=(src[:,:,1]-100).clip(0,79)
    gain=.41*ash+(2.31 if t in (61,68,69,70) else 1.68)*mask
    correction=np.minimum(small*gain,limit)
    img[:]=np.clip(src-correction[:,:,None]*[.91,1.,.81],0,255).astype(np.uint8)
    return out

def resolve_row(row,more=True):
    t=row['t']
    # Preserve the scale of the head under C's lens. The two new drawings are
    # individually registered in the field; no changes to the lens.
    if more and t in (78,80):
        return dict(row,drawing=f'v279/passing{t}',lineup=.986 if t==78 else .964)
    if t==109:return dict(row,drawing='v279/lift109b')
    return row

def versions(first=0,last=128,more=True):
    s=film.studio(HD)
    with Reel() as lib:
        for r,art in burst(first,last):
            t=r['t']
            row=resolve_row(r,more)
            if row is not r:
                if row.get('lineup'):
                    cam=list(row['camera'])
                    cam[0]*=row['lineup']
                    art=hand(s,lib,dict(row,camera=cam))
                else:art=hand(s,lib,row)
            yield row,develop_line(art,t)
def angle(t):
    if t in (78,79,80):return .684
    if 73<=t<=86:return .53
    if 99<=t<=112:return .61 if 103<=t<=108 else .43
    if t in (57,59,61):return .465
    if 62<t<73 or 113<=t<=116:return .31
    return .37
def bent(s,r,a):
    return shadow(s,r,a,angle(r['t']))
def feel():
    s=film.studio((1280,720))
    dst=SRC/'v280'/'take'
    with ExitStack() as stack:
        act=stack.enter_context(writer(dst/'arc.mp4',s.size))
        both=stack.enter_context(writer(dst/'pair.mp4',(1920,540),24))
        half=stack.enter_context(writer(dst/'slow.mp4',(1920,540),12))
        locked=stack.enter_context(Frames(SRC/'v278/camera/current.mp4'))
        for r,art in versions(45,128):
            t=r['t']
            img=cv.resize(art,s.size,interpolation=cv.INTER_AREA)
            current=bent(s,r,img)
            act(current)
            pair=strip([locked[t],current],['V278  /  HOLD    F%03d'%t,'V280  /  THROUGH   F%03d'%t],1920)
            both(pair);half(pair)
if __name__=='__main__':feel()
