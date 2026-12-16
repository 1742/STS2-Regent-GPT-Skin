"""The skirt vent. Live layout from v285. No flattening of hair or alpha.
Coordinates in projected units of one local tail radius, Y down.
"""
from stage import *
from train import spine,BELT
from pigment import grade
import negative
import plume

# The H3 hem pass at the end is the one already selected on v285.
def prepare():
    negative.BASE=TMP/'develop'
    negative.develop({'pleat':HEM})
def under(s,lib,r):
    if r['t']<116:return actor(s,lib,r)
    return hem(s,lib,r,np.zeros((*HD[::-1],4),'uint8'),.88)
def eligible(t):
    return 86<=t<=128 and t not in [106,107]
# Place at the *lower* seam of the sash. The diamond rides across that seam
# when the hips turn. Do not key the whole animal to a moving buckle.
NOTCH={
    # abscissa, ordinate, slope at centre, flaring pleat
    86:(-.32,-.076,.024,.08),87:(-.22,.018,-.026,.19),
    88:(-.11,.165,-.09,.33),89:(-.08,-.064,-.13,.45),
    90:(.034,-.042,-.076,.56),92:(.119,-.115,-.087,.89),
    94:(.121,-.268,-.12,1),96:(.065,-.127,-.134,.94),
    98:(.006,-.026,-.108,.72),100:(.002,-.122,-.114,.62),
    101:(-.075,-.074,-.097,.53),102:(-.10,-.01,-.13,.28),
    103:(-.18,-.11,-.108,.12),104:(-.16,.001,-.077,-.09),
    105:(-.055,-.09,-.047,-.18),108:(.067,-.08,-.016,-.29),
    109:(.132,-.026,0,-.42),110:(.105,-.025,-.015,-.55),
    111:(-.11,-.045,-.02,-.65),112:(-.02,-.024,-.023,-.78),
    113:(-.10,-.017,-.017,-.9),114:(-.056,-.126,.006,-.93),
    115:(.075,-.187,-.001,-.94),116:(.078,-.15,.002,-1),
    119:(.060,-.117,.002,-.93),122:(.014,-.15,.009,-.79),
    125:(.015,-.152,.001,-.88),128:(.010,-.15,.001,-.94)}
# Lift the centre of mass at the release. In the close-up it is still
# traveling down. By the next wide shot join the exact old path and tip.
SWING={86:.07,87:.77,88:1.63,89:2.26,92:2.17,94:1.84,
       96:1.36,98:.98,99:.84,100:.48,101:.03,102:0.,128:0.}
def along(p,a):
    """One cubic curve at the requested parameters."""
    t=np.asarray(a)[...,None];u=1.-t
    a,b,c,d=p
    return u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d
def line(a,b,c,d,n=36):
    return along(np.array([a,b,c,d],float),np.linspace(0,1,n))
def path4(a,*q):
    return np.vstack([line(x,b,c,d)for x,b,c,d in zip((a,*q[2::3]),q[::3],q[1::3],q[2::3])])
class Gate:
    def __init__(self,r):
        t=self.t=r['t']
        self.tail=spine(t,r);self.ru=self.tail.r
        ax,ay,self.slope,self.flare=table(NOTCH,t)
        self.origin=table(BELT,t)+np.array([ax,ay])*self.ru
        self.lag=float(table(SWING,t))
        self.cut=t>=109 or t<=88
        length=6 if self.cut else 14
        box=np.r_[self.loc([-3.1,-1.69]),self.loc([length,6.04])]
        self.rect=np.rint(np.minimum(np.maximum(box,0),[1920,1080,1920,1080])).astype(int)
        self.pick=np.s_[self.rect[1]:self.rect[3],self.rect[0]:self.rect[2]]
        y,x=np.mgrid[self.pick]
        self.X=(x-self.origin[0])/self.ru
        self.Y=(y-self.origin[1])/self.ru
        self.k=3 if self.ru>52 else 4
    def loc(self,q):
        return np.asarray(q)*self.ru+self.origin
    def abs(self,q):
        return (np.asarray(q)-self.origin)/self.ru
    def arc(self,u,z):
        """Old exposed scales in screen perspective. The early turn is lower."""
        u,z=np.broadcast_arrays(u,z)
        q=self.abs(self.tail.at(u,z))
        if self.lag>0:
            q[...,1]+=self.lag*(.23+3.88*u)
            q[...,0]-=self.lag*.09
        return q
    def begin(self):
        self.pg=Page(self.rect,self.k)
        return self.pg
    def fill(self,q,c):
        self.pg.fill(self.loc(q),c)
    def draw(self,q,c,w=.021):
        self.pg.stroke(self.loc(q),c,w*self.ru)
    def tip(self,q,c,w=.028,peak=.40):
        self.pg.accent(self.loc(q),c,w*self.ru,peak)
    def cloth(self,q):
        q=np.asarray(q).copy()
        h=q[:,1].copy()
        q[:,0]+=self.flare*(.145*h+.032*h*h)
        q[:,1]+=self.slope*q[:,0]*np.clip(1-h*.35,0,1)
        return q
    def cutout(self,window,blur=.55):
        return matte(window,HD,m=np.eye(2,3),feather=blur/1.875)[self.pick]

def evidence(s,lib):
    rs=timing(LOCK)
    for t,a in reel(85,128,LOCK):
        r=rs[t]
        sky=dragon(HD,r) if t not in [111,113,115] else inbetween(HD,r)
        b=under(s,lib,r)
        im=over(sky,b)
        if not eligible(t):continue
        g=Gate(r)
        left,top,right,bottom=g.rect
        # Starting with F116 the separate hem is the only part of the body
        # needed. Verify the whole contact, not just the centre of a scale.
        if t>=116:
            left=round(g.origin[0]-g.ru*1.45)
            top=round(g.origin[1]-.10*g.ru)
            bottom=round(g.origin[1]+4.4*g.ru)
            right=round(g.origin[0]+4.45*g.ru)
        sub=np.s_[top:bottom,left:right]
        assert np.array_equal(im[sub],a[sub]),(t,np.count_nonzero(im[sub]!=a[sub]))
    print('All active vent plates rematch the ungraded v285 stack before redrawing.')
if __name__=='__main__':
    prepare()
    with Reel({'pleat':HEM}) as lib:evidence(film.studio(HD),lib)
