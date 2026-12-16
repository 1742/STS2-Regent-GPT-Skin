"""Conform the new take to C. Clean pencil layers in drawing coordinates.
All plates are premultiplied RGBA. One unit is one pixel in the 1024x576 layout.
"""
from clocking import *

DIVE=[
    (0,.812,-.053,.016,2.45),(3,1.003,-.017,.014,1.86),
    (7,1.043,.017,.009,.32),(12,1.063,.001,.008,-.35),
    (17,1.083,-.004,.01,-1.2),(21,1.059,.008,-.009,-1.93),
    (25,1.033,-.002,.005,-.43),(28,1.077,.013,.014,.58),
    (31,1.115,.024,.018,1.96),(34,1.062,.012,.004,1.28),
    (37,1.019,0,0,.06),(41,1.026,.004,-.002,-.3),
    (46,1.099,.025,-.005,1.14)
]
def sheet():
    rows=schedule()
    for r in rows:
        t=r['t']
        if t<45:
            if t in (21,22):r.update(shot='filigree',id=t-21)
            r['camera']=list(sample(DIVE,t))
        if t<=2:r['drawing']='v260/arrival'
        if 3<=t<=6:r['drawing']='v268/float'
        if 7<=t<=18:
            r['drawing']='v268/reach'+{7:'4b',8:'4b',9:'6',10:'6',11:'8b',12:'8b',13:'10',14:'10',15:'12',16:'12',17:'14',18:'14'}[t]
        if t in (21,22):r['drawing']='v260/lucent'
        if t in (32,33):r['drawing']='v260/catch'
        if 34<=t<=37:r['drawing']='v270/'+('closed' if t<36 else 'fill')
        if 38<=t<=45:r.update(drawing='v270/focus',under='current')
        if t in (46,47):r['drawing']='v270/accent'
        if 48<=t<=56:
            r['drawing']='v270/skim'+str(48+(t-48)//3*3)
            r['eyes']=r['drawing'].replace('skim','soft')
        if t in (57,58):r['drawing']='v268/sight'
        if t in (59,60):r['drawing']='v268/cross'
        if t==61:r['drawing']='v266/wake'
        if 71<=t<=72:r['drawing']='v266/rise'
        if 73<=t<=74:r['drawing']='v266/brow'
        if 62<=t<=67:r['under']='hair'
    return rows

def selection(rows):
    return collect([dict(r,drawing=None) for r in rows]) # includes the registered before/after track

def affine(row,size):
    mag,x,y,roll=row['camera']
    m=cv.getRotationMatrix2D((512.,288.),-roll,mag)
    m[:,2]+=np.array([1024*x,576*y])
    return m*(size[0]/1024.)

def project(points,m):
    return (np.asarray(points)@m[:,:2].T+m[:,2]).round().astype(np.int32)

def matte(q,size,m=None,feather=1.):
    a=np.zeros(size[::-1],'uint8')
    pts=project(q,m) if m is not None else np.int32(np.round(np.array(q)*size[0]/1024.))
    cv.fillPoly(a,[pts],255,cv.LINE_AA)
    return cv.GaussianBlur(a,(0,0),feather*size[0]/1024.) if feather else a

def mix(a,b,u):
    return cv.blendLinear(a,b,(255-u).astype(np.float32),u.astype(np.float32))

def over(back,front):
    return cv.add(front,cv.multiply(back,cv.merge([255-front[:,:,3]]*4),scale=1/255))

def body(s,lib,r,sharp=0.):
    fg=actor(s,lib,r,sharp)
    if r.get('under')=='hair':
        # Hold the newly inked front and play the original locks under her sleeve.
        ori=actor(s,lib,r,sharp,True)
        coords=[(509,380),(525,353),(557,325),(593,300),(613,274),(700,220),
                 (757,223),(769,246),(795,250),(814,237),(825,221),
                 (868,210),(900,232),(976,241),(1025,245),(1025,610),(884,610),
                 (826,531),(690,480),(600,458),(506,414)]
        if r.get('trial'):
            coords=[(519,384),(534,355),(577,332),(597,299),(708,250),(731,266),
                    (790,271),(870,280),(1025,270),(1025,610),(883,610),(813,529),
                    (714,486),(652,480),(594,456),(513,409)]
        if r.get('fringe'):
            coords[:4]=[(520,384),(527,357),(562,330),(594,300)]
            coords[-1]=(551,424)
        mask=matte(coords,s.size,affine(r,s.size),1.34)
        fg=mix(fg,ori,mask)
    if r.get('under')=='current':
        # Lock the face/costume on the new drawing. The long rear locks continue
        # to accelerate during the anticipation, playing C's original exposures.
        ori=actor(s,lib,r,sharp,True)
        q=[(646,-10),(657,93),(671,156),(640,184),(662,225),(681,255),
            (705,244),(731,257),(757,274),(782,330),(782,427),
            (985,427),(1060,427),(1060,-10)]
        if r.get('fringe'):
            # Follow the top of the still mantle all the way to its turned end.
            q[6:10]=[(694,265),(709,273),(733,281),(742,286),(753,295),(759,304),
                     (763,317),(768,317),(783,324),(784,427)]
        fg=mix(fg,ori,matte(q,s.size,affine(r,s.size),1.15))
    if r.get('eyes'):
        softer=actor(s,lib,dict(r,drawing=r['eyes']))
        q=[(415,185),(617,184),(624,264),(531,281),(436,275)]
        # Keep the first pass's direct gaze until the blade reaches the nose.
        # The softer forehead and brow are painted on a separate cel.
        if r['t']<51:q=[(414,186),(614,179),(614,215),(589,217),(555,229),
                        (533,237),(505,233),(474,225),(436,222),(417,220)]
        elif r['t']<54:q=[(414,188),(624,181),(624,221),(591,223),(553,237),
                          (524,242),(500,238),(465,232),(414,228)]
        fg=mix(fg,softer,matte(q,s.size,affine(r,s.size),1.55 if r['t']<54 else 3.))
    return fg
